// What the handle offers the packages above and the composition root: the feeds of what happened and of what went under
// a hold, what moved an edition, and the slots of the packages above that act on what is held here or
// copy it.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type MoveNumber, moveNumbered, movesInHand } from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { editionOf } from "./held.ts";
import { FEED_MOST } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { ImportState, withinOf } from "./state.ts";
import { CHANGE, DONE, UNDER_HOLD } from "./tables.ts";
import { jsonOrNull, limitOf, numberOrNull } from "./values.ts";

export const registerWrittenOn: typeof C.registerWrittenOn = (hold, removes) => {
  const state = withinOf(hold);
  if (state.writtenOn !== null) return refuse("import_slot_filled");
  state.writtenOn = removes;
  return accept(true);
};

export const registerArrivals: typeof C.registerArrivals = (hold, above) => {
  const state = withinOf(hold);
  if (state.arrivals !== null) return refuse("import_slot_filled");
  state.arrivals = above;
  return accept(true);
};

export const registerPublisherWordsCopied: typeof C.registerPublisherWordsCopied = (importing, name, empty) => {
  const { copied } = ImportState.of(importing);
  if (copied.has(name)) return refuse("import_slot_filled");
  copied.set(name, empty);
  return accept(true);
};

type Told = Extract<C.ImportChange, { readonly happened: "publisher_moved" }>["move"];
type Expunged = Extract<C.ImportChange, { readonly happened: "expunged" }>["act"];
/** By which act an edition went, as its history says it, which each expunging of one writes in the commit that tells of it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function expungedBy(state: ImportState, edition: string): Expunged {
  const row = state.row(
    sql`SELECT by_actor, json_extract(said, '$.ground') AS ground FROM ${DONE} WHERE edition = ${edition} AND did = 'expunged' AND json_extract(said, '$.what') = 'edition' ORDER BY n DESC LIMIT 1`,
  );
  const ground = row?.ground;
  if (row == null || row.by_actor === null || (ground !== "confidential" && ground !== "unlawful_to_hold")) return null;
  return { ground: { ground }, by: String(row.by_actor) as Actor };
}
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const importChangesAfter: typeof C.importChangesAfter = (importing, after, limit) => {
  const state = ImportState.of(importing);
  const items = state
    .rows(
      sql`SELECT * FROM ${CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row): C.ImportChange => {
      const base = {
        position: Number(row.position) as C.ImportFeedPosition,
        at: { imported: String(row.imported) as C.ImportId, edition: Number(row.number) },
        edition: String(row.edition) as C.ImportedEditionId,
        when: String(row.at) as Instant,
        findings: jsonOrNull<readonly C.ImportedFindingId[]>(row.findings),
      };
      const happened = String(row.happened) as C.ImportChange["happened"];
      if (happened === "publisher_moved")
        return { ...base, happened, move: moveNumbered(state.given.held, Number(row.move) as MoveNumber) as Told };
      if (happened === "expunged") return { ...base, happened, act: expungedBy(state, base.edition) };
      return { ...base, happened };
    });
  return { items, next: items.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const importsExpungedUnderHold: typeof C.importsExpungedUnderHold = (importing, after, limit) => {
  const expunged = ImportState.of(importing)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.ImportFeedPosition,
      at: { imported: String(row.imported) as C.ImportId, edition: numberOrNull(row.number) },
      ground: String(row.ground) as "confidential",
      by: String(row.by_actor) as Actor,
      when: String(row.at) as Instant,
      over: null,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const movesOf: typeof C.movesOf = (importing, edition) => {
  const state = ImportState.of(importing);
  return editionOf(state, edition) === null ? [] : movesInHand(state.given.held, edition).map(({ move }) => move);
};
