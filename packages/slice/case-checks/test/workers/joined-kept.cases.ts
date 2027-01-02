// The same as `joined-gone`, where the event that the case tells of is joined into the one that the project had lost, whose
// id is the other's from then on, and where the project knew the lost one by a member's bare word.
import { expungeDocument } from "@civicsmith/intake-withholding";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { leftOutThenJoined } from "./gone-then-joined.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "an event left out whose papers are gone takes no other out with it that was joined into it since, nor is a sentence on it shown by that one":
    (state, env) =>
      leftOutThenJoined(
        state,
        env,
        (w, { note: document }) =>
          w.done("ann", expungeDocument, {
            ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
          }),
        { isKept: true },
      ),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor does one known by a bare word that a member withdrew": (state, env) =>
    leftOutThenJoined(
      state,
      env,
      (w, { gone: event }) => w.done("bo", withdrawEvent, { event, reason: "It was never held." }),
      { isKept: true, byWord: true },
    ),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor one so known that is joined into the other": (state, env) =>
    leftOutThenJoined(
      state,
      env,
      (w, { gone: event }) => w.done("bo", withdrawEvent, { event, reason: "It was never held." }),
      { byWord: true },
    ),
});
