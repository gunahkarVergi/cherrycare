import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { authenticate, authorize } from "../src/middlewares/authMiddleware.js";
import redisClient from "../src/config/redisClient.js";

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe("Auth Middleware Unit Tests", () => {
  after(async () => {
    if (redisClient.isOpen) {
      await redisClient.quit();
    }
  });

  it("authenticate should return 401 when Authorization header is missing", async () => {
    const req = { headers: {}, originalUrl: "/api/users/me", ip: "127.0.0.1" };
    const res = createMockRes();
    let nextCalled = false;

    await authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { error: "Unauthorized: No token provided" });
  });

  it("authorize should return 403 when user lacks required role", () => {
    const req = { user: { id: 10, role: "user" }, originalUrl: "/api/admin/all-users" };
    const res = createMockRes();
    let nextCalled = false;

    const middleware = authorize("admin");
    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.deepEqual(res.body, { error: "Forbidden: Insufficient permissions" });
  });

  it("authorize should call next() when user has an allowed role", () => {
    const req = { user: { id: 1, role: "admin" }, originalUrl: "/api/admin/all-users" };
    const res = createMockRes();
    let nextCalled = false;

    const middleware = authorize("admin");
    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(res.statusCode, 200);
  });
});
