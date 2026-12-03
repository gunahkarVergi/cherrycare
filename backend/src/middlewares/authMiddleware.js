import dotenv from "dotenv";
import redisClient from "../config/redisClient.js";
import { verifyToken } from "../utils/jwt.js";
import { REDIS_BLACKLIST_PREFIX } from "../config/constants.js";
import logger from "../utils/logger.js";

dotenv.config();

/**
 * Express middleware that verifies the Bearer JWT and checks Redis token revocation.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Next middleware callback.
 * @returns {Promise<void>}
 */
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    logger.warn("Authentication failed: missing or malformed Authorization header", { path: req.originalUrl, ip: req.ip });
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token);
    logger.debug("JWT verified successfully", { userId: decoded.id, jti: decoded.jti, path: req.originalUrl });

    const isBlacklisted = await redisClient.get(`${REDIS_BLACKLIST_PREFIX}${decoded.jti}`);
    if (isBlacklisted) {
      logger.warn("Authentication rejected: blacklisted token used", { userId: decoded.id, jti: decoded.jti });
      return res.status(401).json({ error: "Unauthorized: Token blacklisted" });
    }

    req.user = decoded;
    next();
  } catch (err) {
    logger.warn("Authentication failed: invalid or expired JWT", { reason: err.message, path: req.originalUrl });
    return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }
};

/**
 * Express middleware factory enforcing role-based access control (RBAC).
 * @param {...string} allowedRoles - Roles permitted to access the route.
 * @returns {Function} Express middleware handler.
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      logger.warn("Authorization check failed: unauthenticated request", { path: req.originalUrl });
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (allowedRoles.length === 0) return next();

    if (allowedRoles.includes(req.user.role)) {
      logger.debug("Role authorization granted", { userId: req.user.id, role: req.user.role, path: req.originalUrl });
      return next();
    }

    logger.warn("Authorization forbidden: insufficient role permissions", {
      userId: req.user.id,
      userRole: req.user.role,
      requiredRoles: allowedRoles,
      path: req.originalUrl,
    });
    return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
  };
};
