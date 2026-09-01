import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAsAdmin, loginAsSuperAdmin, bearer } from "./helpers/auth.js";
import { uniqueName } from "./helpers/fixtures.js";

describe("auth & role-gated routes", () => {
  it("rejects requests with no token on an authenticated internal route", async () => {
    const res = await request(app).get("/internal/orders");
    expect(res.status).toBe(401);
  });

  it("rejects a normal ADMIN on a SUPER_ADMIN-only route (/internal/users)", async () => {
    const adminToken = await loginAsAdmin();

    const res = await request(app)
      .get("/internal/users")
      .set(bearer(adminToken));

    expect(res.status).toBe(403);
  });

  it("allows SUPER_ADMIN on a SUPER_ADMIN-only route (/internal/users)", async () => {
    const superAdminToken = await loginAsSuperAdmin();

    const res = await request(app)
      .get("/internal/users")
      .set(bearer(superAdminToken));

    expect(res.status).toBe(200);
  });

  it("locks out login after 5 failed attempts for the same email (rate limiter)", async () => {
    // Dedicated email so this doesn't collide with the rate-limit window of
    // other tests hitting /auth/login with the real admin credentials.
    const email = `${uniqueName("ratelimit")}@stu-sweets.local`;

    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post("/auth/login")
        .send({ email, password: "wrong-password" });

      expect(res.status).toBe(401);
    }

    const res = await request(app)
      .post("/auth/login")
      .send({ email, password: "wrong-password" });

    expect(res.status).toBe(429);
  });
});
