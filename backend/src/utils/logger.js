import winston from "winston";

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Format Winston log entries with timestamp, level, message, and optional metadata.
 * @param {Object} info - Winston log information object.
 * @returns {string} Formatted log line.
 */
const logFormat = printf(({ level, message, timestamp: ts, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `${ts} [${level}]: ${stack || message}${metaStr}`;
});

/**
 * Centralized application logger supporting debug, info, warn, and error levels.
 * Writes structured logs to console and rotating log files under backend/logs/.
 * @type {winston.Logger}
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), logFormat),
    }),
    new winston.transports.File({ filename: "backend/logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "backend/logs/combined.log" }),
  ],
});

export default logger;
