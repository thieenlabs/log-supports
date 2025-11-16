/**
 * Common constants used throughout the logger
 * Centralized to improve maintainability
 */

export const LOG_LEVEL_NAMES = {
  [0]: "DEBUG",
  [1]: "INFO",
  [2]: "WARN",
  [3]: "ERROR",
} as const;

export const CONSOLE_METHODS = {
  DEBUG: "log",
  INFO: "log",
  WARN: "warn",
  ERROR: "error",
} as const;

export const DEFAULT_CONFIG = {
  LEVEL: 1, // INFO
  TIMESTAMP: true,
  COLORS: true,
  CONSOLE: true,
} as const;
