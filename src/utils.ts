import { LogArg } from "./types";

/**
 * Utility functions for common logging operations
 * Extracted to improve code reusability and testability
 */

/**
 * Safely converts any value to a string for logging
 * Handles objects, errors, and other complex types gracefully
 * @param value - Value to convert to string
 * @returns String representation of the value
 */
export function safeStringify(value: LogArg): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";

  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value instanceof Error) {
    return `${value.name}: ${value.message}${
      value.stack ? "\n" + value.stack : ""
    }`;
  }

  try {
    return JSON.stringify(value);
  } catch {
    // Fallback for circular references or other JSON errors
    return String(value);
  }
}

/**
 * Checks if a value is a plain object (not array, null, or other types)
 * @param value - Value to check
 * @returns True if value is a plain object
 */
export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    value.constructor === Object
  );
}

/**
 * Creates a safe copy of metadata, handling potential issues
 * @param meta - Metadata object to copy
 * @returns Safe copy of metadata
 */
export function safeCopyMeta(
  meta?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!meta || Object.keys(meta).length === 0) return undefined;

  try {
    // Create a shallow copy to avoid mutation issues
    return { ...meta };
  } catch {
    // Fallback if copying fails
    return undefined;
  }
}

/**
 * Formats a timestamp in ISO format
 * @param date - Date to format (defaults to now)
 * @returns ISO formatted timestamp string
 */
export function formatTimestamp(date = new Date()): string {
  return date.toISOString();
}
