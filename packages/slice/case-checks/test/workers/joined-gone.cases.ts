// What a case makes of an event's id that a draft keeps, once every paper of the project's own on that event is removed or
// withdrawn of it, and a member who sees another paper on it joins it to an event that the case tells of.
import { expungeDocument } from "@civicsmith/intake-withholding";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { leftOutThenJoined } from "./gone-then-joined.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "an event left out whose papers are gone takes no other event out with it that it was joined to since, nor is a sentence on it shown by that one":
    (state, env) =>
      leftOutThenJoined(state, env, (w, { note: document }) =>
        w.done("ann", expungeDocument, {
          ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
        }),
      ),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor does one that a member withdrew, who sees no other paper of it": (state, env) =>
    leftOutThenJoined(state, env, (w, { gone: event }) =>
      w.done("bo", withdrawEvent, { event, reason: "It was never held." }),
    ),
});
