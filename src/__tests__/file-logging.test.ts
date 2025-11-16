import { Logger, LogLevel, FileWriter } from "../index";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

describe("File Logging", () => {
  let tempDir: string;
  let testLogFile: string;

  beforeAll(() => {
    // Tạo temporary directory thay vì dùng test-logs
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "logger-test-"));
  });

  beforeEach(() => {
    testLogFile = path.join(tempDir, `test-${Date.now()}.log`);
  });

  afterAll(() => {
    // Cleanup hoàn toàn
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors in tests
    }
  });

  describe("Logger with file output", () => {
    it("creates logger with file output", () => {
      const logger = new Logger({
        file: testLogFile,
        timestamp: false,
      });

      logger.info("Test message");

      expect(fs.existsSync(testLogFile)).toBe(true);
      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).toContain("[INFO] Test message");
    });

    it("logs to both console and file by default", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const logger = new Logger({
        file: testLogFile,
        timestamp: false,
      });

      logger.info("Both console and file");

      expect(consoleSpy).toHaveBeenCalled();
      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).toContain("[INFO] Both console and file");

      consoleSpy.mockRestore();
    });

    it("logs only to file when console disabled", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const logger = new Logger({
        file: testLogFile,
        console: false,
        timestamp: false,
      });

      logger.info("File only");

      expect(consoleSpy).not.toHaveBeenCalled();
      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).toContain("[INFO] File only");

      consoleSpy.mockRestore();
    });

    it("appends multiple log entries", () => {
      const logger = new Logger({
        file: testLogFile,
        timestamp: false,
      });

      logger.info("First message");
      logger.warn("Second message");
      logger.error("Third message");

      const content = fs.readFileSync(testLogFile, "utf8");
      const lines = content.trim().split("\n");

      expect(lines).toHaveLength(3);
      expect(lines[0]).toContain("[INFO] First message");
      expect(lines[1]).toContain("[WARN] Second message");
      expect(lines[2]).toContain("[ERROR] Third message");
    });

    it("handles file path with metadata", () => {
      const logger = new Logger({
        file: testLogFile,
        timestamp: false,
        meta: { service: "test", env: "dev" },
      });

      logger.info("Message with metadata");

      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).toContain("[service:test, env:dev]");
      expect(content).toContain("Message with metadata");
    });

    it("clears log file correctly", () => {
      const logger = new Logger({
        file: testLogFile,
        timestamp: false,
      });

      logger.info("First message");
      expect(fs.readFileSync(testLogFile, "utf8")).toContain("First message");

      logger.clearLogFile();
      expect(fs.readFileSync(testLogFile, "utf8")).toBe("");

      logger.info("After clear");
      expect(fs.readFileSync(testLogFile, "utf8")).toContain("After clear");
    });

    it("respects log level filtering for file output", () => {
      const logger = new Logger({
        file: testLogFile,
        level: LogLevel.WARN,
        timestamp: false,
      });

      logger.debug("Debug message");
      logger.info("Info message");
      logger.warn("Warn message");
      logger.error("Error message");

      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).not.toContain("Debug message");
      expect(content).not.toContain("Info message");
      expect(content).toContain("Warn message");
      expect(content).toContain("Error message");
    });
  });

  describe("FileWriter class", () => {
    it("creates directory if not exists", () => {
      const nestedPath = path.join(tempDir, "nested", "deep", "file.log");
      const writer = new FileWriter(nestedPath);

      writer.write("Test message");

      expect(fs.existsSync(nestedPath)).toBe(true);
      const content = fs.readFileSync(nestedPath, "utf8");
      expect(content).toBe("Test message\n");
    });

    it("handles write errors gracefully", () => {
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      // Tạo path không hợp lệ (null characters không được phép)
      const invalidPath = path.join(tempDir, "invalid\0path.log");
      const writer = new FileWriter(invalidPath);

      // Không throw error, chỉ log
      expect(() => writer.write("test")).not.toThrow();

      // Check rằng console.error được call và có error message
      expect(consoleSpy).toHaveBeenCalled();
      const errorMessage = consoleSpy.mock.calls[0][0];
      expect(errorMessage).toContain("Failed to write to log file");

      consoleSpy.mockRestore();
    });

    it("handles clear errors gracefully", () => {
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const validPath = path.join(tempDir, "valid.log");
      const writer = new FileWriter(validPath);

      // Tạo file thành công trước
      writer.write("test");
      expect(fs.existsSync(validPath)).toBe(true);

      // Test error bằng cách clear readonly file (thay vì mock)
      // Tạo directory với readonly permission để gây error
      const readonlyPath = path.join(tempDir, "readonly.log");
      fs.writeFileSync(readonlyPath, "test");
      fs.chmodSync(readonlyPath, 0o444); // Read-only

      const readonlyWriter = new FileWriter(readonlyPath);
      expect(() => readonlyWriter.clear()).not.toThrow();

      // Restore permission
      fs.chmodSync(readonlyPath, 0o666);
      consoleSpy.mockRestore();
    });

    it("returns correct file path", () => {
      const writer = new FileWriter(testLogFile);
      expect(writer.getFilePath()).toBe(path.resolve(testLogFile));
    });

    it("checks file existence correctly", () => {
      const writer = new FileWriter(testLogFile);

      expect(writer.exists()).toBe(false);

      writer.write("Create file");
      expect(writer.exists()).toBe(true);
    });

    it("creates nested directories successfully", () => {
      const deepPath = path.join(tempDir, "very", "deep", "nested", "file.log");

      // Không throw error khi tạo FileWriter với deep path
      expect(() => new FileWriter(deepPath)).not.toThrow();

      const writer = new FileWriter(deepPath);
      writer.write("Deep nested test");

      expect(fs.existsSync(deepPath)).toBe(true);
      const content = fs.readFileSync(deepPath, "utf8");
      expect(content).toBe("Deep nested test\n");
    });
  });

  describe("Child logger file inheritance", () => {
    it("child logger inherits file path", () => {
      const parentLogger = new Logger({
        file: testLogFile,
        timestamp: false,
        meta: { service: "parent" },
      });

      const childLogger = parentLogger.child({ module: "child" });

      childLogger.info("Child message");

      const content = fs.readFileSync(testLogFile, "utf8");
      expect(content).toContain("[service:parent, module:child]");
      expect(content).toContain("Child message");
    });
  });
});
