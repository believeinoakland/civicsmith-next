// The slot for commitments made under contracts: filled once, and closed by the first call served.
import { casesObject } from "@civicsmith/workers-test/cases";
import { readNorm, registerCommitmentsReader } from "../../contract.ts";
import { act, norm, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "the commitments slot takes one reader, and closes at the first call served": async (s) => {
    const first = await world(s);
    value(registerCommitmentsReader(first.bindings, () => ({ ok: true, value: { commitments: [], removed: [] } })));
    refusedWith(
      registerCommitmentsReader(first.bindings, () => ({ ok: true, value: { commitments: [], removed: [] } })),
      "slot_closed",
    );
  },

  "a call served closes the commitments slot": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    value(await act(w, readNorm, { norm: n.id }));
    refusedWith(
      registerCommitmentsReader(w.bindings, () => ({ ok: true, value: { commitments: [], removed: [] } })),
      "slot_closed",
    );
  },
});
