// One picture that stands beside a document's text, read by the OCR worker at a member's request: its words, with a
// chain of their own, or why it gave none.

import { convertedChain, readChain } from "@civicsmith/found-text-chain";
import type { PictureGiven, PictureRead } from "../../contract.ts";
import { ocrText } from "./ocr.ts";
import { LEGIBLE_SHARE } from "./provenance.ts";

const refusedAs = {
  "not-legible": "not-legible",
  "nothing-read": "nothing-read",
  "page-refused": "refused",
} as const;

export function readPicture(answer: PictureGiven["answer"], given: Omit<PictureGiven, "answer">): PictureRead {
  const nothing = (unread: Extract<PictureRead, { ok: false }>["unread"], refusal: string | null = null) =>
    ({ ok: false, unread, refusal, producer: null }) as const;
  if (!answer.ok) {
    if ("refused" in answer) return nothing(refusedAs[answer.refused], answer.code);
    return nothing("worker-failed", answer.code);
  }
  // An answer from outside may lack what its type promises.
  // canon:z4kz1j — Product packages are written in strict TypeScript
  const { name, version }: { name: string; version: string } = answer.engine ?? { name: "", version: "" };
  // The chain is the picture's alone: its pixels, then the engine, which nobody measured on pictures.
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
  const read = readChain([
    { step: "pixels", cap: null },
    { step: "ocr", engine: name, version, cap: null },
  ]);
  const made = read.ok && given.conversion !== null ? convertedChain(given.conversion, read.chain) : read;
  // canon:e9kdw0 — A chain, never a token
  if (!made.ok) return nothing("worker-failed", made.code);
  const producer = { tier: 3, program: "ocr-worker", build: answer.build, engine: name, version } as const;
  const { engine } = given;
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  if (engine !== null && (engine.name !== name || engine.version !== version))
    return { ...nothing("engine-differs"), producer };
  const { lines, text, unreadWords, empty } = ocrText(answer.lines, given.confidenceFloor);
  // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
  if (empty) return { ...nothing(unreadWords > 0 ? "below-floor" : "nothing-read"), producer };
  const { legibility: rated } = answer;
  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  const partlyLegible = rated !== null && rated.words > 0 && rated.read / rated.words < LEGIBLE_SHARE;
  return { ok: true, text, lines, chain: made.chain, producer, partlyLegible };
}
