import * as fs from "fs";
import * as path from "path";

// Cleanup test artifacts
afterAll(() => {
  const testLogsDir = path.join(__dirname, "../test-logs");
  try {
    if (fs.existsSync(testLogsDir)) {
      fs.rmSync(testLogsDir, { recursive: true, force: true });
    }
  } catch (error) {
    // Ignore cleanup errors
  }
});
