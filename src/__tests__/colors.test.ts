import { colorize } from "../colors";
import { LogLevel } from "../types";

describe("Colors", () => {
  it("colorizes text correctly", () => {
    const text = "[INFO] Test message";

    const debugColored = colorize(text, LogLevel.DEBUG);
    const infoColored = colorize(text, LogLevel.INFO);
    const warnColored = colorize(text, LogLevel.WARN);
    const errorColored = colorize(text, LogLevel.ERROR);

    expect(debugColored).toContain("\x1b[36m"); // cyan
    expect(infoColored).toContain("\x1b[32m"); // green
    expect(warnColored).toContain("\x1b[33m"); // yellow
    expect(errorColored).toContain("\x1b[31m"); // red

    // All should end with reset
    expect(debugColored).toContain("\x1b[0m");
    expect(infoColored).toContain("\x1b[0m");
    expect(warnColored).toContain("\x1b[0m");
    expect(errorColored).toContain("\x1b[0m");
  });
});
