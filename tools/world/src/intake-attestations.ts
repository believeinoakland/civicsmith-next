import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { fetchingOf } from "./intake-fetch.ts";
import { signInsOf } from "./intake-member-sign-ins.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { starter, value } from "./world.ts";

/** Timestamps, archive saves and the team's signature, of a team that has set no key to sign with. */
export const attestingOf = starter("intake-attestations", (w) => {
  const own = w.holds(ATTESTATIONS_PACKAGE);
  return value(
    startAttestations({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      provenance: provenanceOf(w),
      fetching: fetchingOf(w),
      signIns: signInsOf(w),
      activeMember: w.authority.activeMember,
      signingKey: undefined,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
