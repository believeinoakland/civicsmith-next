import { knock, SOURCES_ITEMS } from "@civicsmith/intake-inbox";
import { recordGiver, SOURCES_PACKAGE, startSources } from "@civicsmith/intake-sources";
import { arrivedAt, captureFamilyOf, capturingOf, gatheringOf, withholdingOf } from "./intake-capture.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { STRANGER, starter, value, type Who, type World } from "./world.ts";

export const sourcesOf = starter("intake-sources", (w) => {
  const own = w.holds(SOURCES_PACKAGE);
  return value(
    startSources({
      store: own.store,
      waiting: captureFamilyOf(w).waitingFiles,
      forgetWaiting: () => undefined,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      items: own.items(SOURCES_ITEMS),
      provenance: provenanceOf(w),
      capturing: capturingOf(w),
      gathering: gatheringOf(w),
      withholding: withholdingOf(w),
      secretKey: "a key for knockers' secrets, of these cases alone",
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      owners: w.authority.owners,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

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
