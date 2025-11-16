import { LogLevel } from "./types";

/**
 * ANSI color codes for terminal output
 * Using standard colors for wide compatibility
 */
const ANSI_COLORS = {
  RESET: "\x1b[0m",
  CYAN: "\x1b[36m",
  GREEN: "\x1b[32m",
  YELLOW: "\x1b[33m",
  RED: "\x1b[31m",
} as const;

/**
 * Color mapping for each log level
 * Follows common conventions: DEBUG=cyan, INFO=green, WARN=yellow, ERROR=red
 */
const LEVEL_COLORS: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: ANSI_COLORS.CYAN,
  [LogLevel.INFO]: ANSI_COLORS.GREEN,
  [LogLevel.WARN]: ANSI_COLORS.YELLOW,
  [LogLevel.ERROR]: ANSI_COLORS.RED,
};

/**
 * Applies color formatting to text based on log level
 * @param text - The text to colorize
 * @param level - The log level determining the color
 * @returns Colorized text with ANSI escape codes
 */
export function colorize(text: string, level: LogLevel): string {
  const color = LEVEL_COLORS[level];
  return `${color}${text}${ANSI_COLORS.RESET}`;
}
