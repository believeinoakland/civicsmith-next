// One picture that stands beside a document's text, made a reading of its own from the OCR worker's one answer.

import type { OcrWorkerRefused, PageProducer, PictureGiven, PictureRead } from "../../contract.ts";
import { pictureChain } from "./chain.ts";
import { ocrText } from "./ocr.ts";
import { isPartlyLegible } from "./provenance.ts";

type NotRead = Extract<PictureRead, { readonly ok: false }>;

/** A refusal of the worker's, by the code a page not read has. */
export const refusedAs: { readonly [R in OcrWorkerRefused["refused"]]: NotRead["unread"] } = {
  "not-legible": "not-legible",
  "nothing-read": "nothing-read",
  "page-refused": "refused",
};

/** The OCR worker as who read a picture or answered for it, by what its answer says of itself. */
export const ocrProducer = ({ build, engine }: Pick<OcrWorkerRefused, "build" | "engine">): PageProducer => ({
  tier: 3,
  program: "ocr-worker",
  build,
  engine: engine?.name || null,
  version: engine?.version || null,
});

const notRead = (
  unread: NotRead["unread"],
  refusal: string | null,
  producer: PageProducer | null = null,
): PictureRead => ({ ok: false, unread, refusal, producer });

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export function readPicture(
  answer: PictureGiven["answer"],
  { engine: first, confidenceFloor, conversion }: Omit<PictureGiven, "answer">,
): PictureRead {
  if (!answer.ok) {
    if ("refused" in answer) return notRead(refusedAs[answer.refused], answer.code, ocrProducer(answer));
    return notRead(answer.unavailable ? "file-unavailable" : "worker-failed", answer.code);
  }
  // An answer from outside may lack what its type promises, and an engine that does not say which it is is not
  // believed, whatever it read.
  // canon:z4kz1j — Product packages are written in strict TypeScript
  // canon:e9kdw0 — A chain, never a token
  const { name, version }: typeof answer.engine = answer.engine ?? { name: "", version: "" };
  const named = pictureChain({ name, version }, null);
  if (!named.ok) return notRead("worker-failed", named.why.code);
  const producer = ocrProducer({ build: answer.build, engine: { name, version } });
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  if (first !== null && (first.name !== name || first.version !== version))
    return notRead("engine-differs", null, producer);
  const { lines, text, unreadWords, empty } = ocrText(answer.lines, confidenceFloor);
  // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
  if (empty) return notRead(unreadWords > 0 ? "below-floor" : "nothing-read", null, producer);
  const headed = pictureChain({ name, version }, conversion);
  // The engine's own steps stand, so what is refused is the conversion, which the document's chain already begins with.
  if (!headed.ok) throw new Error(`a conversion that heads no chain: ${headed.why.code}`);
  return { ok: true, text, lines, chain: headed.chain, producer, partlyLegible: isPartlyLegible(answer.legibility) };
}
