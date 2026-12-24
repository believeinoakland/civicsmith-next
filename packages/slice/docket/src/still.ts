// What still holds something removed; and the consumer that hears of it and of conflicts.
import {
  type CaptureFeedPosition,
  documentsGone,
  type HolderTold,
  heldDocuments,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type EntryDay,
  editionAsSigned,
  editionsNaming,
  type Naming,
  type PublishedPage,
  type PublishedPosition,
  placesCarrying,
} from "@civicsmith/slice-publication";
import { conflictsHeard } from "./owed.ts";
import { caseOf, dayOf, entryAt } from "./record.ts";
import { addTo, isSession, keep, owns, PHASE, type State } from "./state.ts";
import { PLACED, STILL } from "./tables.ts";
import { accept, must } from "./values.ts";

/** What still holds something removed, told by the ground and the day alone: an edition or an entry of a case, or a
 *  document of the record with whom it is told to. `id` tells nothing. */
export type StillOpen = {
  readonly id: string;
  readonly ground: Exclude<ExpungeGround["ground"], "confidential">;
  readonly day: EntryDay;
  readonly at: Instant;
} & (
  | {
      readonly about: "published";
      readonly case: Id<"CASE">;
      readonly project: Id<string>;
      readonly of: { readonly edition: number } | { readonly entry: number };
    }
  | { readonly about: "document"; readonly document: InformationId; readonly tell: HolderTold }
);
type Told = StillOpen["ground"];
type Place = { readonly case: Id<"CASE"> } & ({ readonly edition: number } | { readonly entry: number });

/** Each edition, and each entry by its copy, that carries one of these files in public, once. */
export function placesHolding(state: State, files: readonly Sha256Hex[]): readonly Place[] {
  return placesCarrying(state.given.publication, files).flatMap(({ at }) =>
    at.flatMap((place): Place | readonly [] => {
      if ("at" in place) return { ...place.at };
      return place.as === "captured_copy" ? { ...place.docket } : [];
    }),
  );
}
/** Keeps what may still hold something that was removed, in the transaction that keeps the removal. What waits already on
 *  the same ground isn't kept twice, so that nobody is told twice to look at one thing. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function stillIn(
  state: State,
  tx: Transaction,
  still: { readonly places: readonly Place[]; readonly documents: readonly Id<string>[] },
  ground: Told,
  day: EntryDay,
): void {
  const keepOne = (
    about: StillOpen["about"],
    one: { case_id?: string; edition?: number; entry?: number; document?: string },
  ) => {
    const { case_id = null, edition = null, entry = null, document = null } = one;
    const waits = state.rows(
      sql`SELECT 1 FROM ${STILL} WHERE ground = ${ground} AND case_id IS ${case_id} AND edition IS ${edition} AND entry IS ${entry} AND document IS ${document}`,
    );
    if (waits.length > 0) return;
    const at = state.instant();
    addTo(tx, STILL, { id: state.drawn(), about, case_id, edition, entry, document, digest: null, ground, day, at });
  };
  for (const { case: case_id, ...of } of still.places) keepOne("published", { case_id, ...of });
  for (const document of still.documents) keepOne("document", { document });
}

/** What stands of these now that the call may be told of, in an order that stays: what is published to the owners of its
 *  project alone, and a document to whoever sees it. */
export function stillOpen(state: State, ctx: CallContext): readonly StillOpen[] {
  const { capturing } = state.given;
  return state.rows(sql`SELECT * FROM ${STILL} ORDER BY write_order`).flatMap((row): StillOpen | readonly [] => {
    const told = { id: String(row.id), ground: row.ground as Told, day: String(row.day), at: row.at as Instant };
    if (row.about === "document") {
      const [held] = heldDocuments(capturing, ctx, [String(row.document) as Id<string>]);
      if (held === undefined || held === null || held.capture === null) return [];
      // Who is told changes, as they leave or hand it over.
      const its = holdersOf(capturing, held.capture).find(({ document }) => document === held.document);
      return its === undefined ? [] : { ...told, about: "document", ...its };
    }
    const of = caseOf(state, String(row.case_id));
    if (of === null || !isSession(ctx) || !owns(state, ctx.caller, of.project)) return [];
    const published = { ...told, about: "published", case: of.case, project: of.project } as const;
    if (row.edition === null) {
      const entry = Number(row.entry);
      return entryAt(state, of.case, entry)?.copyDeleted === null ? { ...published, of: { entry } } : [];
    }
    const edition = Number(row.edition);
    const isThere = of.editions.some((one) => one.edition === edition && one.standing.deletedBy === null);
    return isThere ? { ...published, of: { edition } } : [];
  });
}

/** One feed read by the consumer: whether something of it waits, and the taking of a bounded batch, which answers
 *  whether it ended any. */
export type Feed = { readonly waits: (state: State) => boolean; readonly take: (state: State) => Promise<boolean> };

const GONE = "documents gone";
const BATCH = 20;
const goneAfter = (state: State, limit: number) => {
  const held = state.kept(GONE);
  const after = held === null ? null : (Number(held) as CaptureFeedPosition);
  return documentsGone(state.given.capturing, after, limit).gone;
};
/** What of the published record still carries a document that is held no more. */
function carrying(state: State, document: InformationId, waits: Sha256Hex | null): readonly Place[] {
  const { publication } = state.given;
  const files: Sha256Hex[] = waits === null ? [] : [waits];
  let after: PublishedPosition | null = null;
  do {
    // One that travels as a copy is named by its id alone, never by a digest the record would know.
    const page: PublishedPage<Naming> = editionsNaming(publication, { id: document }, after, 200);
    for (const { at } of page.items) {
      const signed = must(editionAsSigned(publication, at), "an edition that names a document").document;
      for (const { document: its, sha256, travels } of signed.materials) {
        if (its !== document) continue;
        if (travels.as === "whole") files.push(sha256);
        else if ("copy" in travels) files.push(travels.copy);
      }
    }
    after = page.next;
  } while (after !== null);
  for (const row of state.rows(sql`SELECT carried FROM ${PLACED} WHERE document = ${document} AND carried IS NOT NULL`))
    files.push(String(row.carried) as Sha256Hex);
  return placesHolding(state, [...new Set(files)]);
}
/** Capture's feed of documents expunged. On the confidential ground nothing is told: what was published is public. What
 *  members wrote here on such a document is theirs to expunge (`expungeFromDocket`): that is a named member's act. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const removalsHeard: Feed = {
  waits: (state) => goneAfter(state, 1).length > 0,
  async take(state) {
    const gone = goneAfter(state, BATCH);
    for (const { position, document, ground: on, at, remains } of gone)
      state.transact(null, (tx) => {
        const { ground } = on;
        if (ground !== "confidential") {
          const places = carrying(state, document, remains?.waits ?? null);
          stillIn(state, tx, { places, documents: [] }, ground, dayOf(state, at));
        }
        keep(tx, GONE, position);
        return accept(true);
      });
    return gone.length > 0;
  },
};

const FEEDS: readonly Feed[] = [conflictsHeard, removalsHeard];
export const lateConsumer = (state: State): ConsumerSpec => {
  const waits = () => FEEDS.some((feed) => feed.waits(state));
  return {
    name: "docket-late",
    phase: PHASE,
    wake: (now) => (waits() ? now : null),
    due: () => (waits() ? "every_firing" : null),
    holdsItself: false,
    async run() {
      let endedRows = false;
      for (const feed of FEEDS) if (feed.waits(state)) endedRows = (await feed.take(state)) || endedRows;
      return { endedRows };
    },
  };
};
