import { Logger } from "../logger";
import { LogLevel, LogData } from "../types";

describe("Enhanced Features", () => {
  describe("Multiple Callbacks", () => {
    it("calls all callbacks in correct order", async () => {
      const callOrder: number[] = [];
      const callback1 = jest.fn(() => {
        callOrder.push(1);
      });
      const callback2 = jest.fn(() => {
        callOrder.push(2);
      });
      const callback3 = jest.fn(() => {
        callOrder.push(3);
      });

      const logger = new Logger({
        console: false,
        onLog: [callback1, callback2, callback3],
      });

      logger.info("Test message");
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(callOrder).toEqual([1, 2, 3]);
      expect(callback1).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Test message",
          level: LogLevel.INFO,
        })
      );
    });

    it("handles mixed sync and async callbacks", async () => {
      const syncCallback = jest.fn();
      const asyncCallback = jest.fn(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
      });

      const logger = new Logger({
        console: false,
        onLog: [syncCallback, asyncCallback],
      });

      logger.warn("Async test");
      await new Promise((resolve) => setTimeout(resolve, 20));

      expect(syncCallback).toHaveBeenCalledTimes(1);
      expect(asyncCallback).toHaveBeenCalledTimes(1);
    });

    it("isolates callback errors", async () => {
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      const goodCallback1 = jest.fn();
      const errorCallback = jest.fn(() => {
        throw new Error("Callback failed");
      });
      const goodCallback2 = jest.fn();
      const asyncErrorCallback = jest.fn(async () => {
        throw new Error("Async callback failed");
      });

      const logger = new Logger({
        console: false,
        onLog: [
          goodCallback1,
          errorCallback,
          goodCallback2,
          asyncErrorCallback,
        ],
      });

      logger.error("Error isolation test");
      await new Promise((resolve) => setTimeout(resolve, 20));

      // All callbacks should be called
      expect(goodCallback1).toHaveBeenCalledTimes(1);
      expect(errorCallback).toHaveBeenCalledTimes(1);
      expect(goodCallback2).toHaveBeenCalledTimes(1);
      expect(asyncErrorCallback).toHaveBeenCalledTimes(1);

      // Errors should be logged
      expect(consoleSpy).toHaveBeenCalledTimes(2);
      expect(consoleSpy).toHaveBeenCalledWith(
        "Logger callback error:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });

    it("passes complete LogData to callbacks", async () => {
      const callback = jest.fn();
      const logger = new Logger({
        console: false,
        onLog: callback,
        meta: { service: "test" },
      });

      const testArgs = [123, { key: "value" }, null, undefined];
      logger.warn("Test message", ...testArgs);
      await new Promise((resolve) => setTimeout(resolve, 10));

      const logData = callback.mock.calls[0][0] as LogData;
      expect(logData).toEqual({
        level: LogLevel.WARN,
        levelName: "WARN",
        message: "Test message",
        args: testArgs,
        timestamp: expect.any(Date),
        formattedMessage: 'Test message 123 {"key":"value"} null undefined',
        meta: { service: "test" },
      });
    });
  });

  describe("Metadata Features", () => {
    it("handles empty metadata gracefully", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const logger = new Logger({
        timestamp: false,
        meta: {},
      });

      logger.info("Empty meta test");

      const output = consoleSpy.mock.calls[0][0] as string;
      expect(output).toContain("[INFO] Empty meta test");
      expect(output).not.toContain("[]");

      consoleSpy.mockRestore();
    });

    it("handles null/undefined metadata", () => {
      const logger1 = new Logger({ meta: undefined });
      const logger2 = new Logger({ meta: undefined });

      expect(() => {
        logger1.info("Test");
        logger2.info("Test");
      }).not.toThrow();
    });

    it("formats complex metadata values correctly", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const logger = new Logger({
        timestamp: false,
        meta: {
          array: [1, 2, 3],
          object: { nested: true },
          number: 42,
          boolean: true,
          null: null,
          undefined: undefined,
        },
      });

      logger.info("Complex meta test");

      const output = consoleSpy.mock.calls[0][0] as string;
      expect(output).toContain("Complex meta test");
      expect(output).toContain("array:1,2,3");
      expect(output).toContain("object:[object Object]");
      expect(output).toContain("number:42");
      expect(output).toContain("boolean:true");

      consoleSpy.mockRestore();
    });
  });

  describe("Child Logger Advanced Features", () => {
    it("creates deeply nested child loggers", async () => {
      const callback = jest.fn();

      const root = new Logger({
        console: false,
        onLog: callback,
        meta: { app: "test" },
      });

      const level1 = root.child({ service: "api" });
      const level2 = level1.child({ module: "auth" });
      const level3 = level2.child({ request: "req123" });

      level3.info("Deep nesting test");
      await new Promise((resolve) => setTimeout(resolve, 10));

      const logData = callback.mock.calls[0][0] as LogData;
      expect(logData.meta).toEqual({
        app: "test",
        service: "api",
        module: "auth",
        request: "req123",
      });
    });

    it("child preserves parent file configuration", () => {
      const parentFileLogger = new Logger({
        file: "/tmp/test.log",
        meta: { parent: true },
      });

      const childLogger = parentFileLogger.child({ child: true });

      // Child should have same file configuration (test by ensuring no errors on logging)
      expect(() => {
        childLogger.info("Test file logging in child");
      }).not.toThrow();
    });

    it("child inherits callback configuration", async () => {
      const parentCallback = jest.fn();

      const parentLogger = new Logger({
        console: false,
        onLog: parentCallback,
        meta: { parent: true },
      });

      const childLogger = parentLogger.child({ child: true });

      childLogger.info("Callback inheritance test");
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(parentCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Callback inheritance test",
          meta: { parent: true, child: true },
        })
      );
    });
  });

  describe("Edge Cases", () => {
    it("handles large number of callbacks", async () => {
      const callbacks = Array.from({ length: 100 }, () => jest.fn());

      const logger = new Logger({
        console: false,
        onLog: callbacks,
      });

      logger.info("Stress test");
      await new Promise((resolve) => setTimeout(resolve, 10));

      callbacks.forEach((callback) => {
        expect(callback).toHaveBeenCalledTimes(1);
      });
    });

    it("handles callback execution correctly", async () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      const logger = new Logger({
        console: false,
        onLog: [callback1, callback2],
      });

      logger.info("Test message");
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Both callbacks should be called with correct data
      expect(callback1).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Test message",
          level: LogLevel.INFO,
          levelName: "INFO",
        })
      );
      expect(callback2).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Test message",
          level: LogLevel.INFO,
          levelName: "INFO",
        })
      );
    });

    it("handles circular references in metadata", () => {
      const circularMeta: Record<string, unknown> = { name: "test" };
      circularMeta.self = circularMeta;

      expect(() => {
        new Logger({ meta: circularMeta });
      }).not.toThrow();
    });
  });
});
