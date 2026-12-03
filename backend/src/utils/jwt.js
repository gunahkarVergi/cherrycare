import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

/**
 * Create a signed JWT token with a unique JTI identifier.
 * @param {Object} payload - User claims to embed in the token.
 * @param {string} secret - Secret key used to sign the JWT.
 * @param {string|number} [expiresIn="1h"] - Token expiration duration.
 * @returns {string} Signed JSON Web Token.
 */
export const createToken = (payload, secret, expiresIn = "1h") => {
  return jwt.sign(
    { ...payload, jti: uuidv4() },
    secret,
    { expiresIn }
  );
};

/**
 * Verify a JWT token against the configured application secret.
 * @param {string} token - Raw JWT string.
 * @returns {Object} Decoded token payload.
 * @throws {JsonWebTokenError|TokenExpiredError} If the token is invalid or expired.
 */
export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Calculate remaining Time-To-Live (TTL) in seconds until a JWT expires.
 * @param {string} token - Raw JWT string.
 * @returns {number} Remaining lifetime in seconds.
 */
export const getTokenTTL = (token) => {
  const decoded = jwt.decode(token);
  const now = Math.floor(Date.now() / 1000);
  return decoded.exp - now;
};
