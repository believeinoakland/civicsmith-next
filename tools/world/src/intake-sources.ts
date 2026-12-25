import { knock } from "@civicsmith/intake-inbox";
import { recordGiver } from "@civicsmith/intake-sources";
import { startSourcesFamily } from "@civicsmith/world-sources";
import { arrivedAt, captureFamilyOf } from "./intake-capture.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { STRANGER, starter, type Who, type World } from "./world.ts";

const started = starter("intake-sources", (w) =>
  startSourcesFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: captureFamilyOf(w),
    forgetWaiting: () => undefined,
    provenance: provenanceOf(w),
    secretKey: "a key for knockers' secrets, of these cases alone",
    contribute: w.authority.contribute,
    activeMember: w.authority.activeMember,
    owners: w.authority.owners,
    demandKnown: w.demandKnown,
    clock: w.clock,
    randomness: w.randomness,
  }),
);
/** Who a source is, what they consent to, and what may be told of them. */
export const sourcesOf = (w: World) => started(w).sources;
/** What waits until a member acts on it: the doorbell, and each item. */
export const inboxOf = (w: World) => started(w).inbox;

/** Records that somebody new gave the first arrival of a document, and answers the source. */
export const givenBySomeone = async (w: World, document: string, who: Who = "ann") =>
  (
    await w.done(who, recordGiver, {
      document,
      arrived: arrivedAt(w, document),
      giver: "someone_new",
      reason: "I was there.",
    })
  ).source;

/** Has somebody with no account hand words over at the doorbell, and answers their receipt. */
export const knocks = (w: World, words: string) =>
  w.done(STRANGER, knock, { material: { text: words }, note: null, contact: null, secret: null } as never);
