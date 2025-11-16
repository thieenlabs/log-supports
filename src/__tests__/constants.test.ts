import { LOG_LEVEL_NAMES, CONSOLE_METHODS, DEFAULT_CONFIG } from "../constants";
import { LogLevel } from "../types";

describe("Constants", () => {
  describe("LOG_LEVEL_NAMES", () => {
    it("maps all log levels correctly", () => {
      expect(LOG_LEVEL_NAMES[0]).toBe("DEBUG");
      expect(LOG_LEVEL_NAMES[1]).toBe("INFO");
      expect(LOG_LEVEL_NAMES[2]).toBe("WARN");
      expect(LOG_LEVEL_NAMES[3]).toBe("ERROR");
    });

    it("covers all LogLevel enum values", () => {
      const enumValues = Object.values(LogLevel).filter(
        (v) => typeof v === "number"
      ) as number[];
      enumValues.forEach((level) => {
        expect(
          LOG_LEVEL_NAMES[level as keyof typeof LOG_LEVEL_NAMES]
        ).toBeDefined();
      });
    });
  });

  describe("CONSOLE_METHODS", () => {
    it("maps console methods correctly", () => {
      expect(CONSOLE_METHODS.DEBUG).toBe("log");
      expect(CONSOLE_METHODS.INFO).toBe("log");
      expect(CONSOLE_METHODS.WARN).toBe("warn");
      expect(CONSOLE_METHODS.ERROR).toBe("error");
    });
  });

  describe("DEFAULT_CONFIG", () => {
    it("has correct default values", () => {
      expect(DEFAULT_CONFIG.LEVEL).toBe(1); // INFO
      expect(DEFAULT_CONFIG.TIMESTAMP).toBe(true);
      expect(DEFAULT_CONFIG.COLORS).toBe(true);
      expect(DEFAULT_CONFIG.CONSOLE).toBe(true);
    });
  });
});
