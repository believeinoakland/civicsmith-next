// What follows here of a change to what is held, in the commit that makes it: the case's history and the feed say so; an
// act that judges an edition reached has it read again; an acceptance a check no longer supports is suspended; and
// `slice/import-arrivals` is told that a check ended.

import { joinTransaction, type Transaction } from "@civicsmith/kernel-store";
import {
  findingsInHand,
  type ImportedEditionId,
  type ImportsHeldChange,
  type ImportsHeldTold,
  moveNumbered,
} from "@civicsmith/slice-import-keeping";
import { settleAcceptances } from "./acceptances.ts";
import { type Edition, editionOf } from "./held.ts";
import type { ImportState } from "./state.ts";
import { keepDone, keepUnderHold, moved, ofEdition, tell } from "./telling.ts";

/** An edition that a change just made is told of. */
function reached(state: ImportState, id: ImportedEditionId): Edition {
  const edition = editionOf(state, id);
  if (edition === null) throw new TypeError("import: a change was told of an edition that is not held");
  return edition;
}

export const told =
  (state: ImportState): ImportsHeldTold =>
  (its, change) => {
    const tx = joinTransaction(its, state.given.store);
    switch (change.happened) {
      case "publisher_moved":
        return publisherMoved(state, tx, change);
      case "publisher_read":
        for (const id of change.reached) moved(tx, id);
        return;
      case "publisher_said":
        for (const id of change.reached) {
          tell(state, tx, ofEdition(reached(state, id)), "publisher_said", null);
          moved(tx, id);
        }
        return;
      default:
        return happened(state, tx, change, reached(state, change.edition));
    }
  };

type Of<H extends ImportsHeldChange["happened"]> = ImportsHeldChange & { readonly happened: H };
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
function publisherMoved(
  state: ImportState,
  tx: Transaction,
  { imported, reached: ids, move, takenBack }: Of<"publisher_moved">,
): void {
  const case_ = { imported, edition: null, number: null };
  if (!takenBack) keepDone(tx, case_, { did: "publisher_moved", by: null, at: state.instant(), move });
  // A document gone from an edition that stands reaches nobody's work.
  const isTold = moveNumbered(state.given.held, move).happened !== "document_deleted";
  for (const id of ids) {
    if (isTold) tell(state, tx, ofEdition(reached(state, id)), "publisher_moved", null, move);
    moved(tx, id);
  }
}

function happened(
  state: ImportState,
  tx: Transaction,
  change: Exclude<ImportsHeldChange, Of<"publisher_moved" | "publisher_read" | "publisher_said">>,
  edition: Edition,
): void {
  const of = ofEdition(edition);
  const at = state.instant();
  switch (change.happened) {
    case "checked": {
      const { marks, otherwise } = change;
      keepDone(tx, of, { did: "checked", by: null, at, said: marks });
      if (otherwise === null || otherwise.length > 0) tell(state, tx, of, "result_moved", otherwise);
      settleAcceptances(state, tx, edition, findingsInHand(state.given.held, edition.id));
      state.arrivals?.checked(tx, edition.id);
      break;
    }
    case "document_gone": {
      const { here, by, ground, answer } = change;
      const said = { what: "document", ground };
      keepDone(tx, of, { did: "expunged", by: here ? by : null, at, said });
      if (by === null) throw new TypeError("import: a document was expunged by nobody");
      keepUnderHold(state, tx, answer, { ground, by }, of);
      break;
    }
    default:
      keepDone(tx, of, { did: change.happened, by: change.by, at });
  }
  moved(tx, edition.id);
}
