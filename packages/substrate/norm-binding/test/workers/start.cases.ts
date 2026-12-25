// Starting the core: what it registers with the kernel, the layers' registration and its refusals, the one
// dimension `openNorms` registers, and the commitments slot closing at the first call served.
import assert from "node:assert/strict";
import { dimensions, registerDimension } from "@civicsmith/kernel-dimension";
import { composeId, parseId } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  FACT_ID,
  NORM_BUNDLE,
  NORM_ID,
  NORMS_PACKAGE,
  NORMS_WORK_KIND,
  type Norms,
  openNorms,
  PASSAGES_MAX,
  RELATION_ROLES,
  readNorm,
  registerCommitmentsReader,
  registerLayer,
  roleKinds,
  startNorms,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  JUDGMENTS,
  LAW,
  norm,
  POLICIES,
  PROJECT_A,
  pkg,
  refusedWith,
  STANDARDS,
  value,
  whole,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "the commitments slot takes one reader, and closes at the first call served": async (s) => {
    const first = await world(s);
    value(registerCommitmentsReader(first.norms, () => ({ ok: true, value: [] })));
    refusedWith(
      registerCommitmentsReader(first.norms, () => ({ ok: true, value: [] })),
      "slot_closed",
    );
  },

  "a call served closes the commitments slot": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    value(await act(w, readNorm, { norm: n.id }));
    refusedWith(
      registerCommitmentsReader(w.norms, () => ({ ok: true, value: [] })),
      "slot_closed",
    );
  },
});
