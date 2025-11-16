import {
  safeStringify,
  isPlainObject,
  safeCopyMeta,
  formatTimestamp,
} from "../utils";

describe("Utils", () => {
  describe("safeStringify", () => {
    it("should handle strings", () => {
      expect(safeStringify("hello")).toBe("hello");
    });

    it("should handle numbers", () => {
      expect(safeStringify(42)).toBe("42");
      expect(safeStringify(3.14)).toBe("3.14");
    });

    it("should handle booleans", () => {
      expect(safeStringify(true)).toBe("true");
      expect(safeStringify(false)).toBe("false");
    });

    it("should handle null and undefined", () => {
      expect(safeStringify(null)).toBe("null");
      expect(safeStringify(undefined)).toBe("undefined");
    });

    it("should handle objects", () => {
      const obj = { name: "John", age: 30 };
      const result = safeStringify(obj);
      expect(result).toContain("John");
      expect(result).toContain("30");
    });

    it("should handle errors", () => {
      const error = new Error("Test error");
      const result = safeStringify(error);
      expect(result).toContain("Error: Test error");
    });

    it("should handle circular references gracefully", () => {
      const obj: Record<string, unknown> = { name: "test" };
      obj.self = obj; // Circular reference

      const result = safeStringify(obj);
      expect(typeof result).toBe("string");
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe("isPlainObject", () => {
    it("should return true for plain objects", () => {
      expect(isPlainObject({})).toBe(true);
      expect(isPlainObject({ key: "value" })).toBe(true);
    });

    it("should return false for non-objects", () => {
      expect(isPlainObject(null)).toBe(false);
      expect(isPlainObject(undefined)).toBe(false);
      expect(isPlainObject("string")).toBe(false);
      expect(isPlainObject(42)).toBe(false);
      expect(isPlainObject(true)).toBe(false);
    });

    it("should return false for arrays", () => {
      expect(isPlainObject([])).toBe(false);
      expect(isPlainObject([1, 2, 3])).toBe(false);
    });

    it("should return false for class instances", () => {
      class TestClass {}
      expect(isPlainObject(new TestClass())).toBe(false);
      expect(isPlainObject(new Date())).toBe(false);
      expect(isPlainObject(new Error())).toBe(false);
    });
  });

  describe("safeCopyMeta", () => {
    it("should return undefined for empty or null meta", () => {
      expect(safeCopyMeta()).toBe(undefined);
      expect(safeCopyMeta(undefined)).toBe(undefined);
      expect(safeCopyMeta({})).toBe(undefined);
    });

    it("should create a shallow copy of meta object", () => {
      const original = { service: "api", version: "1.0" };
      const copy = safeCopyMeta(original);

      expect(copy).toEqual(original);
      expect(copy).not.toBe(original); // Different object reference
    });

    it("should handle nested objects", () => {
      const original = {
        service: "api",
        config: { port: 3000, debug: true },
      };
      const copy = safeCopyMeta(original);

      expect(copy).toEqual(original);
      expect(copy?.config).toBe(original.config); // Shallow copy
    });
  });

  describe("formatTimestamp", () => {
    it("should format current date by default", () => {
      const result = formatTimestamp();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it("should format provided date", () => {
      const date = new Date("2023-01-01T12:00:00.000Z");
      const result = formatTimestamp(date);
      expect(result).toBe("2023-01-01T12:00:00.000Z");
    });

    it("should handle different timezones", () => {
      const date = new Date("2023-06-15T08:30:45.123Z");
      const result = formatTimestamp(date);
      expect(result).toBe("2023-06-15T08:30:45.123Z");
    });
  });
});
