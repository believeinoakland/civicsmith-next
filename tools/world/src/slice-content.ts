import type { JsonValue } from "@civicsmith/kernel-grammar";
import { registerPassageReader } from "@civicsmith/kernel-passages";
import { CONTENT_PACKAGE, markCitable, OBSERVATION, passageReader, startContent } from "@civicsmith/slice-content";
import { acquiringOf } from "./intake-acquisition.ts";
import { capturingOf, reviewingOf, withholdingOf } from "./intake-capture.ts";
import { safetyOf } from "./intake-file-safety.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { tiesOf } from "./substrate-ties.ts";
import { starter, value, type Who, type World } from "./world.ts";

export const contentsOf = starter("slice-content", (w) => {
  const own = w.holds(CONTENT_PACKAGE);
  const contents = value(
    startContent({
      store: own.store,
      derived: w.files("derived", CONTENT_PACKAGE.name),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      safety: safetyOf(w),
      acquiring: acquiringOf(w),
      provenance: provenanceOf(w),
      ops: own.ops,
      record: own.record([OBSERVATION]),
      scheduler: own.scheduler,
      contribute: w.authority.contribute,
      position: w.authority.position,
      activeMember: w.authority.activeMember,
      owners: w.authority.owners,
      ties: tiesOf(w),
      jurisdiction: w.jurisdiction,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerPassageReader(w.recordKernel, passageReader(contents)));
  return contents;
});

/** A paragraph of a plain text, the first 0, as a place. */
export const paragraph = (para: number): JsonValue => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
/** Marks a paragraph of a document that was read, or the whole of it, so that it can be cited, and answers the passage. */
export async function passage(w: World, document: string, para: number | null = null, who: Who = "ann") {
  const place = para === null ? null : paragraph(para);
  const { address } = await w.done(who, markCitable, { document, place, quote: null });
  return { document, address: String(address) } as const;
}
