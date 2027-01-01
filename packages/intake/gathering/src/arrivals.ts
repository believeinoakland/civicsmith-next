// What a member states of a file they bring, as the filing it becomes.
import type { DocumentFiling, WordsMalformed } from "@civicsmith/intake-capture";
import { type HandOverAbsent, takeHandOver } from "@civicsmith/intake-member-sign-ins";
import { compareInstants, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CopyStated,
  isCopyStated,
  isOfficeName,
  type Locator,
  type Observation,
  type ObservationMalformed,
} from "@civicsmith/kernel-provenance";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressOf } from "./address.ts";
import { PLAIN } from "./filing.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const LEFT_OUT: readonly string[] = [
  "scripts",
  "field_entries",
  "hidden",
  "other_origins_frames",
  "media",
  "parts_unread",
] satisfies readonly CopyStated["left"][number]["what"][];
/** Whether a browser's statement is in words that are known, and could be so. */
const isKnown = (copy: CopyStated): boolean =>
  (copy.copy === "as_sent" || copy.copy === "as_shown") &&
  copy.left.every(({ what }) => LEFT_OUT.includes(what)) &&
  parseInstant(copy.takenAt).ok &&
  isCopyStated(copy);

type Observed = { readonly observed: Observation; readonly asked: Instant | null };

/** What the arrival a member states comes to. A hand-over's ticket is spent in the transaction given, and goes unspent
 *  with it. */
// canon:170x29 — An upload requires the member's statement of where the file came from
function observedOf(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  arrival: C.Arrival,
): Outcome<Observed, C.ArrivalMalformed | WordsMalformed | HandOverAbsent> {
  const now = state.instant();
  switch (arrival.came) {
    case "given": {
      const { from, gave } = arrival;
      if (gave === "office" && !isOfficeName(from)) return refuse("words_malformed");
      const source = { source: "stated", giver: from, ...(gave !== undefined && { gave }) } as const;
      const at = (locator: Locator, asked: Instant | null) =>
        accept({ observed: { route: "upload", locator, source }, asked } as const);
      const { where } = arrival;
      // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
      if (where === null) return at({ locator: "in_hand", custody: arrival.from }, null);
      if ("custody" in where) return at({ locator: "in_hand", custody: where.custody }, null);
      const address = addressOf(where.address);
      return address.ok
        ? at({ locator: "address", address: address.value }, now)
        : refuse<ObservationMalformed>("observation_malformed");
    }
    // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
    case "own_browser": {
      const copy = arrival.copy ?? null;
      if (copy !== null && !isKnown(copy)) return refuse<ObservationMalformed>("observation_malformed");
      const { ticket, means, signedInAs } = arrival;
      const taken = takeHandOver(state.given.signIns, tx, ctx, ticket, means, signedInAs, copy);
      if (!taken.ok) return taken;
      const { address, began, unprotected } = taken.value;
      const source = { source: "own_browser", began, means, signedInAs, unprotected, copy } as const;
      const locator = { locator: "address", address } as const;
      return accept({ observed: { route: "own_browser", locator, source }, asked: now });
    }
    // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
    case "in_person": {
      const madeAt = parseInstant(arrival.madeAt);
      if (!madeAt.ok || compareInstants(madeAt.value, now) > 0)
        return refuse<ObservationMalformed>("observation_malformed");
      const { custody, deviceOrSetting, attestation } = arrival;
      const locator = { locator: "in_hand", custody } as const;
      const observed = { route: "in_person", locator, madeAt: madeAt.value, deviceOrSetting, attestation } as const;
      return accept({ observed, asked: null });
    }
  }
}

/** The filing that what a member states of a file comes to. */
export function filingOf(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  stated: C.FileStated,
): Outcome<DocumentFiling, C.ArrivalMalformed | WordsMalformed | HandOverAbsent> {
  const seen = observedOf(state, tx, ctx, stated.arrival);
  if (!seen.ok) return seen;
  return accept({ ...PLAIN, ...statedBy(ctx, stated), ...seen.value });
}
/** What a member says of a file of their own bringing, whichever way they bring it. */
export const statedBy = (
  ctx: CallContext,
  {
    name,
    mediaType,
    evidence,
    letter,
    weighing,
    purpose,
    limitedTo,
  }: Omit<C.FileStated, "sha256" | "bytes" | "arrival" | "reason">,
) => ({
  // canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
  name,
  mediaType,
  evidence,
  letter,
  weighing: { ...weighing, by: ctx.caller },
  purpose,
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  limitedTo,
});
