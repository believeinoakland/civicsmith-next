// Cloudflare's two forms of an answer.
import type { JsonValue } from "@civicsmith/kernel-grammar";

export const gives = (result: JsonValue, info: JsonValue = null): Response =>
  Response.json({ success: true, errors: [], result, result_info: info });
export const refuses = (
  status: number,
  code: number,
  message: string,
  headers: Record<string, string> = {},
): Response => Response.json({ success: false, errors: [{ code, message }], result: null }, { status, headers });
