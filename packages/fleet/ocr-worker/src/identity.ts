// The engine this Worker carries, by the exact bytes its fidelity was measured on, and what that measurement supports.

import type { Sha256Hex } from "@civicsmith/found-images";
import type { CapLetter } from "@civicsmith/found-text-chain";
import type { EngineIdentity } from "../contract.ts";

/** The engine as every answer names it. The digests are those of `assets/`. */
// canon:e9kdw0 — A chain, never a token
export const ENGINE: EngineIdentity = Object.freeze({
  name: "tesseract-wasm",
  version: "0.11.0",
  model: "tessdata_fast/eng",
  coreSha256: "3822dc6ee83d507f2bd2f83b97a3dd5dabf3ea71a9836d951602c9054615137e" as Sha256Hex,
  modelSha256: "7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2" as Sha256Hex,
});

/** The strongest letter a reading by this engine supports: the lowest of the scale, since a machine transcribed a
 *  picture and nobody looked. */
// canon:qdr5q5 — OCR never raises a capture grade
export const CAP: CapLetter = "C";

/** The measurement the letter rests on, named as a chain's step names one: the engine and data above, on the deployed
 *  runtime, over the one page a person transcribed: 99.89% of its characters, 89 of its 90 digits, none invented,
 *  and nothing at all read from a blank page or noise. */
// canon:mfxznz — Human ground truth exists for one page, and buying more is not funded
export const MEASURED_BY = "ocr/tesseract-wasm-0.11.0/tessdata_fast-eng/2026-09-10";
