import request from "supertest";
import app from "../../src/app.js";

// Login is rate-limited (5 attempts / 15 min per ip:email, see
// rateLimit.middleware.ts) and shared across every test file in this run
// (fileParallelism is disabled), so we cache successful logins instead of
// re-authenticating in every test — otherwise the suite itself would trip
// the very rate limiter it's supposed to be testing.
const tokenCache = new Map<string, string>();

export async function loginAs(email: string, password: string) {
  const cached = tokenCache.get(email);
  if (cached) return cached;

  const res = await request(app)
    .post("/auth/login")
    .send({ email, password });

  if (res.status !== 200) {
    throw new Error(
      `Login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`
    );
  }

  const token = res.body.token as string;
  tokenCache.set(email, token);
  return token;
}

export async function loginAsAdmin() {
  return loginAs(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
}

export async function loginAsSuperAdmin() {
  return loginAs(process.env.SUPER_ADMIN_EMAIL!, process.env.SUPER_ADMIN_PASSWORD!);
}

export function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}
