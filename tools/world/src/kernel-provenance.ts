import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import { starter, value } from "./world.ts";

export const provenanceOf = starter("kernel-provenance", (w) => {
  const own = w.holds(PROVENANCE_PACKAGE);
  return value(startProvenance(own.store, own.record(), own.ops, w.clock));
});
