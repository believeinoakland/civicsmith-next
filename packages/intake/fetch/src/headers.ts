// A header of an answer, by its name.
import type { Header } from "../contract.ts";

export const headerOf = (headers: readonly Header[], name: string): string | null =>
  headers.find((header) => header.name.toLowerCase() === name)?.value ?? null;
