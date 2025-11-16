import { LogLevel, LogArg, LoggerConfig, LogCallback, LogData } from "./types";
import { colorize } from "./colors";
import { FileWriter } from "./file-writer";
import { safeStringify } from "./utils";

/**
 * A flexible logging utility with multiple output destinations
 * Supports console, file, and custom callback outputs
 */
export class Logger {
  // Default configuration values
  private static readonly DEFAULT_CONFIG = {
    level: LogLevel.INFO,
    timestamp: true,
    colors: true,
    console: true,
  } as const;

  // Instance configuration
  private level: LogLevel;
  private readonly useTimestamp: boolean;
  private readonly useColors: boolean;
  private readonly useConsole: boolean;
  private readonly fileWriter?: FileWriter;
  private readonly callbacks: LogCallback[];
  private readonly defaultMeta?: Record<string, unknown>;

  constructor(config: LoggerConfig = {}) {
    // Apply configuration with defaults
    this.level = config.level ?? Logger.DEFAULT_CONFIG.level;
    this.useTimestamp = config.timestamp ?? Logger.DEFAULT_CONFIG.timestamp;
    this.useColors = config.colors ?? Logger.DEFAULT_CONFIG.colors;
    this.useConsole = config.console ?? Logger.DEFAULT_CONFIG.console;

    // Setup callbacks (normalize single callback to array)
    this.callbacks = this.normalizeCallbacks(config.onLog);

    // Store default metadata
    this.defaultMeta = config.meta;

    // Initialize file writer if specified
    this.fileWriter = config.file ? new FileWriter(config.file) : undefined;
  }

  /**
   * Normalizes callback configuration to always be an array
   * @param onLog - Single callback or array of callbacks
   * @returns Array of callbacks (empty if none provided)
   */
  private normalizeCallbacks(
    onLog?: LogCallback | LogCallback[]
  ): LogCallback[] {
    if (!onLog) return [];
    return Array.isArray(onLog) ? onLog : [onLog];
  }

  /**
   * Executes all configured callbacks with proper error handling
   * @param logData - The log data to pass to callbacks
   */
  private executeCallbacks(logData: LogData): void {
    for (const callback of this.callbacks) {
      try {
        const result = callback(logData);

        // Handle async callbacks
        if (result instanceof Promise) {
          result.catch((error) => {
            console.error("Logger callback error:", error);
          });
        }
      } catch (error) {
        console.error("Logger callback error:", error);
      }
    }
  }

  /**
   * Formats a log message with timestamp, level, metadata, and arguments
   * @param level - Log level for formatting
   * @param message - Main log message
   * @param useColors - Whether to apply color formatting
   * @param args - Additional arguments to include
   * @returns Formatted log string
   */
  private format(
    level: LogLevel,
    message: string,
    useColors: boolean,
    ...args: LogArg[]
  ): string {
    const parts = [message, ...this.formatArguments(args)];
    const components = [
      this.formatTimestamp(),
      this.formatLevel(level),
      this.formatMetadata(),
      parts.join(" "),
    ].filter(Boolean); // Remove empty strings

    const formatted = components.join(" ");
    return useColors && this.useColors ? colorize(formatted, level) : formatted;
  }

  /**
   * Formats arguments for display in log messages
   * Uses safe stringify to handle circular references and other edge cases
   * @param args - Arguments to format
   * @returns Array of formatted argument strings
   */
  private formatArguments(args: LogArg[]): string[] {
    return args.map((arg) => safeStringify(arg));
  }

  /**
   * Formats timestamp component if enabled
   * @returns Formatted timestamp string or empty string
   */
  private formatTimestamp(): string {
    return this.useTimestamp ? `[${new Date().toISOString()}]` : "";
  }

  /**
   * Formats log level component
   * @param level - Log level to format
   * @returns Formatted level string
   */
  private formatLevel(level: LogLevel): string {
    return `[${LogLevel[level]}]`;
  }

  /**
   * Formats metadata component if available
   * @returns Formatted metadata string or empty string
   */
  private formatMetadata(): string {
    if (!this.defaultMeta || Object.keys(this.defaultMeta).length === 0) {
      return "";
    }

    const metaPairs = Object.entries(this.defaultMeta)
      .map(([key, value]) => `${key}:${value}`)
      .join(", ");

    return `[${metaPairs}]`;
  }

  /**
   * Main logging method that handles all output destinations
   * @param level - Log level
   * @param message - Main message
   * @param args - Additional arguments
   */
  private write(level: LogLevel, message: string, ...args: LogArg[]): void {
    // Check if this log level should be processed
    if (!this.shouldLog(level)) return;

    const timestamp = new Date();
    const formattedMessage = this.createFormattedMessage(message, args);

    // Process callbacks first (they get the most complete data)
    this.processCallbacks(level, message, args, timestamp, formattedMessage);

    // Output to console if enabled
    this.outputToConsole(level, message, ...args);

    // Output to file if configured
    this.outputToFile(level, message, ...args);
  }

  /**
   * Determines if a log should be processed based on level filtering
   * @param level - Log level to check
   * @returns True if log should be processed
   */
  private shouldLog(level: LogLevel): boolean {
    return level >= this.level;
  }

  /**
   * Creates formatted message for callbacks
   * @param message - Main message
   * @param args - Arguments to include
   * @returns Combined formatted message
   */
  private createFormattedMessage(message: string, args: LogArg[]): string {
    if (args.length === 0) return message;

    const formattedArgs = this.formatArguments(args);
    return `${message} ${formattedArgs.join(" ")}`;
  }

  /**
   * Processes all configured callbacks
   * @param level - Log level
   * @param message - Original message
   * @param args - Arguments array
   * @param timestamp - When log occurred
   * @param formattedMessage - Formatted message string
   */
  private processCallbacks(
    level: LogLevel,
    message: string,
    args: LogArg[],
    timestamp: Date,
    formattedMessage: string
  ): void {
    if (this.callbacks.length === 0) return;

    const logData: LogData = {
      level,
      levelName: LogLevel[level],
      message,
      args,
      timestamp,
      formattedMessage,
      meta: this.defaultMeta,
    };

    this.executeCallbacks(logData);
  }

  /**
   * Outputs log to console using appropriate console method
   * @param level - Log level
   * @param message - Message to log
   * @param args - Additional arguments
   */
  private outputToConsole(
    level: LogLevel,
    message: string,
    ...args: LogArg[]
  ): void {
    if (!this.useConsole) return;

    const formatted = this.format(level, message, true, ...args);

    // Use appropriate console method based on level
    switch (level) {
      case LogLevel.ERROR:
        console.error(formatted);
        break;
      case LogLevel.WARN:
        console.warn(formatted);
        break;
      default:
        console.log(formatted);
    }
  }

  /**
   * Outputs log to file if file writer is configured
   * @param level - Log level
   * @param message - Message to log
   * @param args - Additional arguments
   */
  private outputToFile(
    level: LogLevel,
    message: string,
    ...args: LogArg[]
  ): void {
    if (!this.fileWriter) return;

    const formatted = this.format(level, message, false, ...args);
    this.fileWriter.write(formatted);
  }

  // Public logging methods

  /**
   * Logs a debug message
   * @param message - Debug message
   * @param args - Additional arguments to log
   */
  debug(message: string, ...args: LogArg[]): void {
    this.write(LogLevel.DEBUG, message, ...args);
  }

  /**
   * Logs an info message
   * @param message - Info message
   * @param args - Additional arguments to log
   */
  info(message: string, ...args: LogArg[]): void {
    this.write(LogLevel.INFO, message, ...args);
  }

  /**
   * Logs a warning message
   * @param message - Warning message
   * @param args - Additional arguments to log
   */
  warn(message: string, ...args: LogArg[]): void {
    this.write(LogLevel.WARN, message, ...args);
  }

  /**
   * Logs an error message
   * @param message - Error message
   * @param args - Additional arguments to log
   */
  error(message: string, ...args: LogArg[]): void {
    this.write(LogLevel.ERROR, message, ...args);
  }

  // Configuration methods

  /**
   * Sets the minimum log level
   * @param level - New minimum log level
   */
  setLevel(level: LogLevel): void {
    this.level = level;
  }

  /**
   * Gets the current minimum log level
   * @returns Current log level
   */
  getLevel(): LogLevel {
    return this.level;
  }

  // Utility methods

  /**
   * Clears the log file if file logging is enabled
   * No-op if no file writer is configured
   */
  clearLogFile(): void {
    this.fileWriter?.clear();
  }

  /**
   * Creates a child logger with additional metadata
   * Child inherits all parent configuration and adds new metadata
   * @param meta - Additional metadata to add to all logs from this child
   * @returns New logger instance with combined metadata
   */
  child(meta: Record<string, unknown>): Logger {
    return new Logger({
      level: this.level,
      timestamp: this.useTimestamp,
      colors: this.useColors,
      console: this.useConsole,
      file: this.fileWriter?.getFilePath(),
      onLog: this.callbacks,
      meta: { ...this.defaultMeta, ...meta },
    });
  }
}
