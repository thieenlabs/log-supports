import { Logger, LogLevel, LogData } from "../index";

describe("Callback Logging", () => {
  let callbackData: LogData | null = null;
  let callbackCallCount = 0;

  const testCallback = (logData: LogData) => {
    callbackData = logData;
    callbackCallCount++;
  };

  beforeEach(() => {
    callbackData = null;
    callbackCallCount = 0;
  });

  it("calls callback with correct log data", () => {
    const logger = new Logger({
      onLog: testCallback,
      timestamp: false,
    });

    logger.info("Test message", 123, { key: "value" });

    expect(callbackCallCount).toBe(1);
    expect(callbackData).not.toBeNull();
    expect(callbackData!.level).toBe(LogLevel.INFO);
    expect(callbackData!.levelName).toBe("INFO");
    expect(callbackData!.message).toBe("Test message");
    expect(callbackData!.args).toEqual([123, { key: "value" }]);
    expect(callbackData!.formattedMessage).toBe(
      'Test message 123 {"key":"value"}'
    );
    expect(callbackData!.timestamp).toBeInstanceOf(Date);
  });

  it("handles async callback", async () => {
    let asyncCallbackExecuted = false;

    const asyncCallback = async (logData: LogData) => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      asyncCallbackExecuted = true;
      callbackData = logData;
    };

    const logger = new Logger({
      onLog: asyncCallback,
    });

    logger.info("Async test");

    // Wait a bit for async callback
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(asyncCallbackExecuted).toBe(true);
    expect(callbackData?.message).toBe("Async test");
  });

  it("handles callback errors gracefully", () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();

    const errorCallback = () => {
      throw new Error("Callback error");
    };

    const logger = new Logger({
      onLog: errorCallback,
    });

    // Should not throw, should log error
    expect(() => {
      logger.info("Test with error callback");
    }).not.toThrow();

    expect(consoleSpy).toHaveBeenCalledWith(
      "Logger callback error:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it("handles async callback errors gracefully", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();

    const asyncErrorCallback = async () => {
      throw new Error("Async callback error");
    };

    const logger = new Logger({
      onLog: asyncErrorCallback,
    });

    logger.info("Test with async error callback");

    // Wait for async error handling
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(consoleSpy).toHaveBeenCalledWith(
      "Logger callback error:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it("respects log level filtering for callbacks", () => {
    const logger = new Logger({
      level: LogLevel.WARN,
      onLog: testCallback,
    });

    logger.debug("Debug message");
    logger.info("Info message");
    logger.warn("Warn message");

    // Only warn should trigger callback
    expect(callbackCallCount).toBe(1);
    expect(callbackData?.levelName).toBe("WARN");
  });

  it("works with file and console logging", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();

    const logger = new Logger({
      onLog: testCallback,
      console: true,
    });

    logger.info("Multi-output test");

    // Callback should be called
    expect(callbackCallCount).toBe(1);

    // Console should be called
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("works when console is disabled", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();

    const logger = new Logger({
      onLog: testCallback,
      console: false,
    });

    logger.info("Callback only test");

    // Callback should be called
    expect(callbackCallCount).toBe(1);

    // Console should NOT be called
    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
