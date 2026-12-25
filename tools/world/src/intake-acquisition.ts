import { ACQUISITION_ITEMS, ACQUISITION_PACKAGE, startAcquisition } from "@civicsmith/intake-acquisition";
import { READING_WORK } from "@civicsmith/intake-interpretation";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { registerTextReader } from "@civicsmith/substrate-ties";
import { capturingOf, reviewingOf, withholdingOf } from "./intake-capture.ts";
import { safetyOf } from "./intake-file-safety.ts";
import { looksOf } from "./slice-looks.ts";
import { tiesOf } from "./substrate-ties.ts";
import { starter, value } from "./world.ts";

/** Acquisition: it reads texts, and no scan or PDF, for which it has no worker here. */
export const acquiringOf = starter("intake-acquisition", (w) => {
  const own = w.holds(ACQUISITION_PACKAGE);
  const acquiring = value(
    startAcquisition({
      store: own.store,
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      safety: safetyOf(w),
      looks: looksOf(w),
      pdf: null,
      ocr: null,
      build: "build-1",
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work([READING_WORK]),
      items: own.items(ACQUISITION_ITEMS),
      view: () => w.jurisdiction().view,
      contribute: w.authority.contribute,
      position: w.authority.position,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerTextReader(tiesOf(w), textReader(acquiring)));
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without one.
  const nothing = (): void => undefined;
  value(registerTextIndex(acquiring, { take: nothing, drop: nothing, current: nothing }));
  return acquiring;
});
