import pool from "../config/db.js";
import bcrypt from "bcrypt";
import redisClient from "../config/redisClient.js";
import { createUser, updateUserById, getUserByEmail } from "../models/userModel.js";
import { createToken, getTokenTTL, verifyToken } from "../utils/jwt.js";
import { REDIS_BLACKLIST_PREFIX } from "../config/constants.js";
import logger from "../utils/logger.js";

export const signup = async (req, res) => {
  try {
    const { first_name, last_name, email, password, role } = req.body;
    logger.debug("Signup attempt received", { email, role: role || "user" });

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      logger.warn("Signup rejected: email already registered", { email });
      return res.status(400).json({ error: "Email already registered" });
    }

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const newUser = await createUser({
      first_name,
      last_name,
      email,
      password_hash,
      role: role || "user",
    });

    const token = createToken(
      { id: newUser.id, first_name: newUser.first_name, last_name: newUser.last_name, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      "1h"
    );

    logger.info("New user registered successfully", { userId: newUser.id, email: newUser.email, role: newUser.role });
    res.status(201).json({ message: "User created", user: newUser, token });
  } catch (err) {
    logger.error("Signup failed due to unexpected error", { error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    logger.debug("Login attempt received", { email });

    const user = await getUserByEmail(email);
    if (!user) {
      logger.warn("Login failed: unknown email address", { email });
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      logger.warn("Login failed: invalid password", { userId: user.id, email });
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = createToken(
      { id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      "1h"
    );

    logger.info("User logged in successfully", { userId: user.id, role: user.role });
    res.json({ message: "Login successful", token });
  } catch (err) {
    logger.error("Login failed due to unexpected error", { error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    logger.warn("Logout failed: no Bearer token provided");
    return res.status(400).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token);
    const ttl = getTokenTTL(token);

    await redisClient.set(`${REDIS_BLACKLIST_PREFIX}${decoded.jti}`, "true", { EX: ttl });
    logger.info("User logged out and token blacklisted in Redis", { userId: decoded.id, ttlSeconds: ttl });

    res.json({ message: "Successfully logged out" });
  } catch (err) {
    logger.warn("Logout failed: invalid token", { error: err.message });
    res.status(400).json({ error: "Invalid token" });
  }
};

export const updateMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const { first_name, last_name, password } = req.body;

    const fieldsToUpdate = {};
    if (first_name) fieldsToUpdate.first_name = first_name;
    if (last_name) fieldsToUpdate.last_name = last_name;

    if (password) {
      const saltRounds = 10;
      fieldsToUpdate.password_hash = await bcrypt.hash(password, saltRounds);
    }

    if (Object.keys(fieldsToUpdate).length === 0) {
      logger.warn("Profile update rejected: no valid fields provided", { userId });
      return res.status(400).json({ error: "No valid fields to update" });
    }

    const updatedUser = await updateUserById(userId, fieldsToUpdate);
    logger.info("User profile updated", { userId, updatedFields: Object.keys(fieldsToUpdate) });

    res.json({ message: "Profile updated", user: updatedUser });
  } catch (err) {
    logger.error("Profile update failed", { userId: req.user?.id, error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteMe = async (req, res) => {
  try {
    const userId = req.user.id;
    await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    logger.info("User account deleted", { userId });
    res.json({ message: "Your account has been deleted" });
  } catch (err) {
    logger.error("Account deletion failed", { userId: req.user?.id, error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};
