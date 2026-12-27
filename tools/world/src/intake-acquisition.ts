import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { registerTextReader } from "@civicsmith/substrate-ties";
import { startAcquisitionFamily } from "@civicsmith/world-acquisition";
import { captureFamilyOf } from "./intake-capture.ts";
import { safetyOf } from "./intake-file-safety.ts";
import { looksOf } from "./slice-looks.ts";
import { tiesOf } from "./substrate-ties.ts";
import { keptOf, starter, value, type World } from "./world.ts";

/** Acquisition and the packages that share its work: they read texts, small PDFs, and a scan where the test gives a
 *  worker that reads one (`Given.ocr`). */
const started = starter("intake-acquisition", (w) => {
  const kept = keptOf(w);
  const family = startAcquisitionFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: captureFamilyOf(w),
    safety: safetyOf(w),
    looks: looksOf(w),
    pdf: null,
    ocr: w.ocr as Parameters<typeof startAcquisitionFamily>[0]["ocr"],
    build: "build-1",
    view: () => w.jurisdiction().view,
    contribute: w.authority.contribute,
    position: w.authority.position,
    kept: () => kept.texts(),
    clock: w.clock,
    randomness: w.randomness,
  });
  value(registerTextReader(tiesOf(w), textReader(family.text)));
  // Where the test doesn't start `slice/find`, its index stands in here as one that keeps nothing, since nothing is read
  // without one.
  const nothing = (): void => undefined;
  if (!w.finds) value(registerTextIndex(family.text, { take: nothing, drop: nothing, current: nothing }));
  return family;
});
/** What was read of a document. It isn't named `textOf`, which is an op of acquisition. */
export const textKeepingOf = (w: World) => started(w).text;
/** What a document's text means. */
export const interpretingOf = (w: World) => started(w).interpreting;
/** The work of reading: how far a document's reading has got, and reading it again. */
export const acquiringOf = (w: World) => started(w).acquiring;
