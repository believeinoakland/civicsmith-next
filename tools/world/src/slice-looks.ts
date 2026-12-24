import { LOOKS_PACKAGE, registerAuthority, startLooks } from "@civicsmith/slice-looks";
import { provenanceOf } from "./kernel-provenance.ts";
import { starter, value } from "./world.ts";

export const looksOf = starter("slice-looks", (w) => {
  const own = w.holds(LOOKS_PACKAGE);
  const looks = value(
    startLooks({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      provenance: provenanceOf(w),
      joined: w.authority.sees,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // The runs a test names are no package's here, so every one is seen.
  value(registerAuthority(looks, "run", () => true));
  return looks;
});
