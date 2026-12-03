import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createToken, verifyToken, getTokenTTL } from "../src/utils/jwt.js";

describe("JWT Utility Unit Tests", () => {
  const secret = "test_secret_key_for_unit_tests";
  process.env.JWT_SECRET = secret;

  it("should create and verify a valid JWT with unique jti", () => {
    const payload = { id: 42, email: "patient@cherrycare.io", role: "user" };
    const token = createToken(payload, secret, "1h");

    assert.equal(typeof token, "string");
    const decoded = verifyToken(token);
    assert.equal(decoded.id, 42);
    assert.equal(decoded.email, "patient@cherrycare.io");
    assert.equal(decoded.role, "user");
    assert.ok(decoded.jti, "Expected unique jti claim in token payload");
  });

  it("should throw an error when verifying a tampered or invalid token", () => {
    const token = createToken({ id: 1 }, secret, "1h");
    const tampered = `${token}corrupted`;

    assert.throws(() => verifyToken(tampered));
  });

  it("should calculate remaining TTL in seconds accurately", () => {
    const token = createToken({ id: 7 }, secret, "2h");
    const ttl = getTokenTTL(token);

    assert.ok(ttl > 7190 && ttl <= 7200, `Expected TTL near 7200s, got ${ttl}`);
  });
});
