import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { WebSocket } from "ws";
import request from "supertest";
import app from "../src/app.js";
import { initWebSocket } from "../src/ws/wsServer.js";
import { loginAsAdmin } from "./helpers/auth.js";
import { createCategory, createProduct, uniqueName } from "./helpers/fixtures.js";

function connect(port: number, token: string): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${port}/ws/admin?token=${encodeURIComponent(token)}`);
    ws.once("open", () => resolve(ws));
    ws.once("error", reject);
  });
}

function waitForMessage(ws: WebSocket, timeoutMs = 2000): Promise<any | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs);
    ws.once("message", (data) => {
      clearTimeout(timer);
      resolve(JSON.parse(data.toString()));
    });
  });
}

describe("live order updates over the admin websocket", () => {
  let server: http.Server;
  let port: number;
  let token: string;

  beforeAll(async () => {
    server = http.createServer(app);
    initWebSocket(server);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    port = (server.address() as AddressInfo).port;
    token = await loginAsAdmin();
  });

  afterAll(() => {
    server.close();
  });

  it("broadcasts order.created to connected admins when a new order is placed", async () => {
    const ws = await connect(port, token);
    const category = await createCategory();
    const product = await createProduct(category.id, 15);

    const messagePromise = waitForMessage(ws);

    const created = await request(app)
      .post("/orders")
      .send({
        customerName: "WS Create Test",
        customerEmail: `${uniqueName("ws-create")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
      });
    expect(created.status).toBe(201);

    const message = await messagePromise;
    expect(message).toEqual(
      expect.objectContaining({ event: "order.created" })
    );

    ws.close();
  });

  it(
    "broadcasts order.updated to connected admins when an order's status changes",
    async () => {
      const category = await createCategory();
      const product = await createProduct(category.id, 15);

      const created = await request(app)
        .post("/orders")
        .send({
          customerName: "WS Update Test",
          customerEmail: `${uniqueName("ws-update")}@example.com`,
          items: [{ productId: product.id, quantity: 1 }],
        });
      expect(created.status).toBe(201);

      const ws = await connect(port, token);
      const messagePromise = waitForMessage(ws);

      await request(app)
        .put(`/internal/orders/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "CONFIRMED" });

      const message = await messagePromise;
      expect(message).toEqual(
        expect.objectContaining({
          event: "order.updated",
          payload: expect.objectContaining({ status: "CONFIRMED" }),
        })
      );

      ws.close();
    }
  );

  it(
    "broadcasts order.deleted to connected admins when an order is deleted",
    async () => {
      const category = await createCategory();
      const product = await createProduct(category.id, 15);

      const created = await request(app)
        .post("/orders")
        .send({
          customerName: "WS Delete Test",
          customerEmail: `${uniqueName("ws-delete")}@example.com`,
          items: [{ productId: product.id, quantity: 1 }],
        });
      expect(created.status).toBe(201);

      const ws = await connect(port, token);
      const messagePromise = waitForMessage(ws);

      await request(app)
        .delete(`/internal/orders/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`);

      const message = await messagePromise;
      expect(message).toEqual(
        expect.objectContaining({
          event: "order.deleted",
          payload: expect.objectContaining({ orderId: created.body.id }),
        })
      );

      ws.close();
    }
  );
});
