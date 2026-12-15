import { ConvexError } from "convex/values";

// Pull the readable message out of a ConvexError, falling back to a generic one
export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ConvexError && typeof error.data?.message === "string") {
    return error.data.message;
  }
  return fallback;
}
