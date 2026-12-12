/** A throttling rule: at most `max` hits per `windowSeconds` for a key. */
export interface Rule {
  key: string;
  max: number;
  windowSeconds: number;
}

/** App rules mirrored from bootstrap/app.php (RateLimiter::for). */
export const limiters = {
  /** 5 attempts a minute per IP */
  login: (ip: string): Rule[] => [{ key: `login:${ip}`, max: 5, windowSeconds: 60 }],
  /** Sending codes: 3 a minute per address and 20 an hour per IP, so nobody can mail-bomb an inbox */
  loginCode: (email: string, ip: string): Rule[] => [
    { key: `login-code:email:${email.trim().toLowerCase()}`, max: 3, windowSeconds: 60 },
    { key: `login-code:ip:${ip}`, max: 20, windowSeconds: 3600 },
  ],
  contactSubmit: (ip: string): Rule[] => [{ key: `contact:${ip}`, max: 5, windowSeconds: 60 }],
  assessmentSubmit: (ip: string): Rule[] => [{ key: `assessment:${ip}`, max: 10, windowSeconds: 60 }],
};

export type Throttle = { allowed: true } | { allowed: false; retryAfterSeconds: number };
