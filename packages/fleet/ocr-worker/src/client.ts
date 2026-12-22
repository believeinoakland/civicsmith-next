import type { OcrBinding, OcrClient } from "../contract.ts";

export function ocrClient(_binding: OcrBinding): OcrClient {
  throw new Error("the client is written with the Worker, after this contract");
}
