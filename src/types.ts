/**
 * Log severity levels (ordered by priority)
 * Higher numbers = more severe
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

/**
 * Supported argument types for log messages
 * Covers most common use cases for logging
 */
export type LogArg = string | number | boolean | object | Error | null | undefined;

/**
 * Complete log data structure passed to callbacks
 * Contains all information about a log entry
 */
export interface LogData {
  /** The numeric log level */
  level: LogLevel;
  
  /** Human-readable level name (e.g., "INFO", "ERROR") */
  levelName: string;
  
  /** Original log message */
  message: string;
  
  /** Additional arguments passed to the log method */
  args: LogArg[];
  
  /** When this log was created */
  timestamp: Date;
  
  /** Final formatted message (message + args combined) */
  formattedMessage: string;
  
  /** Optional metadata from logger context */
  meta?: Record<string, unknown>;
}

/**
 * Callback function for custom log handling
 * Can be synchronous or asynchronous
 */
export type LogCallback = (logData: LogData) => void | Promise<void>;

/**
 * Logger configuration options
 * All options are optional with sensible defaults
 */
export interface LoggerConfig {
  /** Minimum log level to output (default: INFO) */
  level?: LogLevel;
  
  /** Include timestamps in output (default: true) */
  timestamp?: boolean;
  
  /** Use colors in console output (default: true) */
  colors?: boolean;
  
  /** File path for log output (optional) */
  file?: string;
  
  /** Enable console output (default: true) */
  console?: boolean;
  
  /** Custom callback(s) for log processing */
  onLog?: LogCallback | LogCallback[];
  
  /** Default metadata added to all logs */
  meta?: Record<string, unknown>;
}