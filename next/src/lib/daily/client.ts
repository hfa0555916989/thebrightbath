import { joinClosesAt, joinOpensAt, type BookingSchedule } from "@/lib/booking/domain";
import { randomBytes } from "node:crypto";

export interface DailyConfig {
  apiKey?: string | null;
  apiUrl?: string | null;
}

export const DEFAULT_DAILY_API_URL = "https://api.daily.co/v1";
export const dailyConfigFromEnv = (): DailyConfig => ({ apiKey: process.env.DAILY_API_KEY, apiUrl: process.env.DAILY_API_URL });

const unix = (date: Date) => Math.floor(date.getTime() / 1000);
const lowerRandom = (length: number) => randomBytes(length).toString("base64url").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().padEnd(length, "0").slice(0, length);

/**
 * Daily.co REST API (DailyService.php): one private room per booking, entered only with
 * a meeting token our server issues, valid only inside the booking's join window.
 */
export class DailyClient {
  constructor(
    private readonly config: DailyConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  get isConfigured(): boolean {
    return !!this.config.apiKey;
  }

  async createRoom(bookingId: number, schedule: BookingSchedule): Promise<{ name: string; url: string }> {
    const room = (await this.call("POST", "rooms", {
      name: `bp-${bookingId}-${lowerRandom(10)}`,
      privacy: "private",
      properties: {
        nbf: unix(joinOpensAt(schedule)),
        exp: unix(joinClosesAt(schedule)),
        eject_at_room_exp: true,
        max_participants: 4,
        enable_chat: true,
        enable_screenshare: true,
        enable_prejoin_ui: true,
      },
    })) as { name: string; url: string };

    return { name: room.name, url: room.url };
  }

  async createToken(roomName: string, schedule: BookingSchedule, user: { id: number; name: string }, isOwner: boolean): Promise<string> {
    const result = (await this.call("POST", "meeting-tokens", {
      properties: {
        room_name: roomName,
        user_name: user.name,
        user_id: String(user.id),
        is_owner: isOwner,
        nbf: unix(joinOpensAt(schedule)),
        exp: unix(joinClosesAt(schedule)),
        eject_at_token_exp: true,
      },
    })) as { token?: string };

    if (!result.token) throw new Error("Daily returned no token");
    return result.token;
  }

  /** Best effort: rooms also expire on their own at the end of the join window. */
  async deleteRoom(roomName: string | null, log: Pick<Console, "error"> = console): Promise<void> {
    if (!roomName || !this.isConfigured) return;

    try {
      const response = await this.request("DELETE", `rooms/${roomName}`);
      if (!response.ok && response.status !== 404) log.error("Daily: room deletion failed", { room: roomName, status: response.status });
    } catch (error) {
      log.error("Daily: room deletion failed", { room: roomName, error: String(error) });
    }
  }

  private request(method: string, path: string, body?: unknown): Promise<Response> {
    const base = (this.config.apiUrl || DEFAULT_DAILY_API_URL).replace(/\/+$/, "");
    return this.fetchImpl(`${base}/${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.config.apiKey}`, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });
  }

  private async call(method: string, path: string, body: unknown): Promise<unknown> {
    const response = await this.request(method, path, body);
    if (!response.ok) throw new Error(`Daily ${method} ${path} failed: ${response.status}`);
    return response.json();
  }
}
