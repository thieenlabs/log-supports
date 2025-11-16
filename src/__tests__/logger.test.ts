import { Logger, LogLevel } from "../index";

describe("Logger", () => {
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(console, "log").mockImplementation();
    warnSpy = jest.spyOn(console, "warn").mockImplementation();
    errorSpy = jest.spyOn(console, "error").mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("creates logger with defaults", () => {
    const logger = new Logger();
    expect(logger.getLevel()).toBe(LogLevel.INFO);
  });

  it("creates logger with config", () => {
    const logger = new Logger({ level: LogLevel.DEBUG });
    expect(logger.getLevel()).toBe(LogLevel.DEBUG);
  });

  it("logs messages at correct levels", () => {
    const logger = new Logger({ level: LogLevel.DEBUG });

    logger.debug("Debug");
    logger.info("Info");
    logger.warn("Warn");
    logger.error("Error");

    expect(logSpy).toHaveBeenCalledTimes(2); // debug + info
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("filters by log level", () => {
    const logger = new Logger({ level: LogLevel.WARN });

    logger.debug("Debug");
    logger.info("Info");
    logger.warn("Warn");

    expect(logSpy).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it("formats with args", () => {
    const logger = new Logger();
    logger.info("Test", 123, { key: "value" });

    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('[INFO] Test 123 {"key":"value"}')
    );
  });

  it("changes log level", () => {
    const logger = new Logger();
    logger.setLevel(LogLevel.ERROR);
    expect(logger.getLevel()).toBe(LogLevel.ERROR);
  });
});
