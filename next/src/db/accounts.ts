import { randomBytes } from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { Claims } from "@/lib/auth/jwt";
import { appleEmailVerified } from "@/lib/auth/apple";
import type { GoogleProfile } from "@/lib/auth/google";
import { normalizeEmail } from "@/lib/auth/login-code";
import { DUMMY_HASH, hashPassword, isLegacyHash, isStrongEnough, verifyPassword } from "@/lib/auth/password";
import { newToken, sha256 } from "@/lib/auth/token";
import { addMinutes } from "@/lib/time";
import type { Db } from "./index";
import { destroyUserSessions, type UserRow } from "./sessions";
import { users } from "./schema";

const VERIFICATION_TTL_MINUTES = 24 * 60;
const RESET_TTL_MINUTES = 60;

/** "sara.ali_x@example.com" → "Sara Ali X" (AccountLogin::nameFromEmail). */
export function nameFromEmail(email: string): string {
  const name = email
    .split("@")[0]!
    .replace(/[._+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\p{L}/gu, (c) => c.toUpperCase());
  return name || "عميل";
}

/**
 * The account for a verified email, created as a client if it doesn't exist
 * (sign-in by emailed code, Google, Apple). Also marks an unverified account verified:
 * proving control of the inbox is what verification means.
 */
export async function findOrCreateAccount(db: Db, email: string, name: string | null = null, now: Date = new Date()): Promise<UserRow> {
  const address = normalizeEmail(email);

  const [existing] = await db.select().from(users).where(sql`lower(${users.email}) = ${address}`).limit(1);
  if (existing) {
    if (existing.emailVerifiedAt) return existing;
    const [verified] = await db
      .update(users)
      .set({ emailVerifiedAt: now, verificationToken: null, verificationTokenExpiresAt: null })
      .where(eq(users.id, existing.id))
      .returning();
    return verified!;
  }

  // The random password can't be guessed or used: these accounts sign in without one.
  const [created] = await db
    .insert(users)
    .values({
      name: name?.trim() ? name.trim().slice(0, 255) : nameFromEmail(address),
      email: address,
      password: await hashPassword(randomBytes(48).toString("base64url")),
      role: "client",
      emailVerifiedAt: now,
    })
    .onConflictDoNothing()
    .returning();

  if (created) return created;

  // Lost a race with a concurrent sign-in for the same address.
  const [raced] = await db.select().from(users).where(sql`lower(${users.email}) = ${address}`).limit(1);
  return raced!;
}

// ── Google / Apple ─────────────────────────────────────────────────────

/** Google profile → account: by Google id first (survives an email change), else by verified email. */
export async function resolveGoogleUser(db: Db, profile: GoogleProfile, now: Date = new Date()): Promise<UserRow> {
  const [byId] = await db.select().from(users).where(eq(users.googleId, profile.id)).limit(1);
  const user = byId ?? (await findOrCreateAccount(db, profile.email, profile.name, now));

  if (user.googleId === profile.id) return user;
  const [linked] = await db.update(users).set({ googleId: profile.id }).where(eq(users.id, user.id)).returning();
  return linked!;
}

/**
 * Apple claims → account. A linked Apple id signs in even when Apple hides the email;
 * a new link needs a verified email. Null when neither holds.
 */
export async function resolveAppleUser(db: Db, claims: Claims, name: string | null, now: Date = new Date()): Promise<UserRow | null> {
  const appleId = String(claims.sub);

  const [linked] = await db.select().from(users).where(eq(users.appleId, appleId)).limit(1);
  if (linked) return linked;
  if (!appleEmailVerified(claims)) return null;

  const user = await findOrCreateAccount(db, String(claims.email), name, now);
  const [updated] = await db.update(users).set({ appleId }).where(eq(users.id, user.id)).returning();
  return updated!;
}

// ── Email + password ───────────────────────────────────────────────────

export type AuthResult =
  | { ok: true; user: UserRow }
  | { ok: false; reason: "invalid" }
  /** A client whose email is still unconfirmed: offer to resend the activation link. */
  | { ok: false; reason: "unverified"; email: string };

/** Same message for unknown email and wrong password, and a hash check either way, so neither leaks. */
export async function authenticate(db: Db, email: string, password: string): Promise<AuthResult> {
  const address = normalizeEmail(email);
  const [user] = await db.select().from(users).where(sql`lower(${users.email}) = ${address}`).limit(1);

  if (!user) {
    await verifyPassword(password, DUMMY_HASH);
    return { ok: false, reason: "invalid" };
  }
  if (!user.emailVerifiedAt && user.role === "client") {
    return { ok: false, reason: "unverified", email: address };
  }
  if (!(await verifyPassword(password, user.password))) return { ok: false, reason: "invalid" };

  // a password hashed by the old Laravel site: keep it working, and move it to our own hash
  if (isLegacyHash(user.password)) await db.update(users).set({ password: await hashPassword(password) }).where(eq(users.id, user.id));
  return { ok: true, user };
}

export interface Registration {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export class EmailTakenError extends Error {
  constructor() {
    super("البريد الإلكتروني مسجل مسبقاً");
  }
}

/** Create a client account awaiting email confirmation. Returns the link token to email. */
export async function registerUser(db: Db, input: Registration, now: Date = new Date()): Promise<{ user: UserRow; verificationToken: string }> {
  if (!isStrongEnough(input.password)) throw new Error("كلمة المرور قصيرة جدًا");

  const token = newToken(48);
  const [user] = await db
    .insert(users)
    .values({
      name: input.name.trim(),
      email: normalizeEmail(input.email),
      phone: input.phone.trim(),
      password: await hashPassword(input.password),
      role: "client",
      verificationToken: sha256(token),
      verificationTokenExpiresAt: addMinutes(now, VERIFICATION_TTL_MINUTES),
    })
    .onConflictDoNothing()
    .returning();

  if (!user) throw new EmailTakenError();
  return { user, verificationToken: token };
}

export async function verifyEmail(db: Db, token: string, now: Date = new Date()): Promise<boolean> {
  const updated = await db
    .update(users)
    .set({ emailVerifiedAt: now, verificationToken: null, verificationTokenExpiresAt: null })
    .where(and(eq(users.verificationToken, sha256(token)), gt(users.verificationTokenExpiresAt, now)))
    .returning({ id: users.id });

  return updated.length === 1;
}

/** A fresh activation link for an unverified account; null if the address is unknown or already active. */
export async function resendVerification(db: Db, email: string, now: Date = new Date()): Promise<{ user: UserRow; verificationToken: string } | null> {
  const token = newToken(48);
  const [user] = await db
    .update(users)
    .set({ verificationToken: sha256(token), verificationTokenExpiresAt: addMinutes(now, VERIFICATION_TTL_MINUTES) })
    .where(and(sql`lower(${users.email}) = ${normalizeEmail(email)}`, isNull(users.emailVerifiedAt)))
    .returning();

  return user ? { user, verificationToken: token } : null;
}

// ── Password reset ─────────────────────────────────────────────────────

/** Token for the reset email, or null for an unknown address (the caller answers identically either way). */
export async function requestPasswordReset(db: Db, email: string, now: Date = new Date()): Promise<{ user: UserRow; token: string } | null> {
  const token = newToken(48);
  const [user] = await db
    .update(users)
    .set({ passwordResetToken: sha256(token), passwordResetExpiresAt: addMinutes(now, RESET_TTL_MINUTES) })
    .where(sql`lower(${users.email}) = ${normalizeEmail(email)}`)
    .returning();

  return user ? { user, token } : null;
}

export async function findUserByResetToken(db: Db, token: string, now: Date = new Date()): Promise<UserRow | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.passwordResetToken, sha256(token)), gt(users.passwordResetExpiresAt, now)))
    .limit(1);
  return user ?? null;
}

/** Set a new password with a valid reset link, and sign the account out everywhere. */
export async function resetPassword(db: Db, email: string, token: string, password: string, now: Date = new Date()): Promise<boolean> {
  if (!isStrongEnough(password)) return false;

  const [user] = await db
    .update(users)
    .set({ password: await hashPassword(password), passwordResetToken: null, passwordResetExpiresAt: null, passwordChangedAt: now })
    .where(
      and(
        sql`lower(${users.email}) = ${normalizeEmail(email)}`,
        eq(users.passwordResetToken, sha256(token)),
        gt(users.passwordResetExpiresAt, now),
      ),
    )
    .returning({ id: users.id });

  if (!user) return false;
  await destroyUserSessions(db, user.id);
  return true;
}

/** Change password while signed in; other devices are signed out, this one stays. */
export async function changePassword(db: Db, userId: number, password: string, currentToken: string, now: Date = new Date()): Promise<void> {
  if (!isStrongEnough(password)) throw new Error("كلمة المرور قصيرة جدًا");
  await db.update(users).set({ password: await hashPassword(password), passwordChangedAt: now }).where(eq(users.id, userId));
  await destroyUserSessions(db, userId, currentToken);
}

/**
 * First-admin bootstrap. The new site starts with no admin and no way to make one from the
 * pages, so the address named in ADMIN_EMAIL becomes the admin the first time its owner
 * proves control of the inbox (sign-in by emailed code). It only works while no admin exists.
 */
export async function claimFirstAdmin(db: Db, user: UserRow, adminEmail: string | undefined): Promise<UserRow> {
  if (!adminEmail || user.role === "admin" || normalizeEmail(user.email) !== normalizeEmail(adminEmail)) return user;
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin")).limit(1);
  if (existing) return user;
  const [promoted] = await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id)).returning();
  return promoted ?? user;
}
