import * as fs from "fs";
import * as path from "path";

/**
 * Handles file operations for logging
 * Automatically creates directories and handles errors gracefully
 */
export class FileWriter {
  private readonly filePath: string;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath); // Normalize path
    this.ensureDirectoryExists();
  }

  /**
   * Creates the directory structure if it doesn't exist
   * Called automatically during initialization
   */
  private ensureDirectoryExists(): void {
    const directory = path.dirname(this.filePath);

    if (!fs.existsSync(directory)) {
      try {
        fs.mkdirSync(directory, { recursive: true });
      } catch (error) {
        console.warn(`Failed to create log directory ${directory}:`, error);
      }
    }
  }

  /**
   * Appends a message to the log file
   * Automatically adds newline and handles encoding
   * @param message - The message to write
   */
  write(message: string): void {
    try {
      fs.appendFileSync(this.filePath, `${message}\n`, "utf8");
    } catch (error) {
      // Graceful degradation: log to console if file write fails
      console.error(`Failed to write to log file ${this.filePath}:`, error);
    }
  }

  /**
   * Clears the entire log file
   * Useful for log rotation or cleanup
   */
  clear(): void {
    try {
      fs.writeFileSync(this.filePath, "", "utf8");
    } catch (error) {
      console.error(`Failed to clear log file ${this.filePath}:`, error);
    }
  }

  /**
   * Gets the absolute file path
   * @returns The resolved file path
   */
  getFilePath(): string {
    return this.filePath;
  }

  /**
   * Checks if the log file exists
   * @returns True if file exists, false otherwise
   */
  exists(): boolean {
    return fs.existsSync(this.filePath);
  }
}
