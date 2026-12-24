// What still holds something removed; and the consumer that hears of it and of conflicts.
import {
  type CaptureFeedPosition,
  documentsGone,
  type HolderTold,
  heldDocuments,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type EntryDay,
  type PublishedPage,
  type PublishedPosition,
  placesCarrying,
  type Stands,
  whereStands,
} from "@civicsmith/slice-publication";
import { conflictsWait, hearConflicts } from "./owed.ts";
import { caseOf, dayOf, entryAt } from "./record.ts";
import { addTo, isSession, keep, owns, PHASE, type State } from "./state.ts";
import { STILL } from "./tables.ts";
import { accept } from "./values.ts";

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
/** Which removal a row of `STILL` is of, sealed under that row's own id, which travels with it. */
const sealed = (id: string, removal: string): string => sha256(`${id}\nremoval\n${removal}`);
/** Keeps what may still hold something that was removed, in the transaction that keeps the removal: once for each
 *  removal, however often it is heard of. A later one is kept though it concerns the same place on the same ground, since
 *  whoever chose to keep that place chose it for something else. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function stillIn(
  state: State,
  tx: Transaction,
  still: { readonly places: readonly Place[]; readonly documents: readonly Id<string>[] },
  { removal, ground, day }: { readonly removal: string; readonly ground: Told; readonly day: EntryDay },
): void {
  const keepOne = (
    about: StillOpen["about"],
    one: { case_id?: string; edition?: number; entry?: number; document?: string },
  ) => {
    const { case_id = null, edition = null, entry = null, document = null } = one;
    const kept = state.rows(
      sql`SELECT id, removal FROM ${STILL} WHERE case_id IS ${case_id} AND edition IS ${edition} AND entry IS ${entry} AND document IS ${document}`,
    );
    if (kept.some((row) => row.removal === sealed(String(row.id), removal))) return;
    const [id, at] = [state.drawn(), state.instant()];
    const its = { id, removal: sealed(id, removal) };
    addTo(tx, STILL, { ...its, about, case_id, edition, entry, document, ground, day, at });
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

// ---- what was published of a document ----

/** Each place in public that carries a file of a document, its original or the copy in its place. */
function* carrying(state: State, document: Id<string>): Generator<Place & { readonly file: Sha256Hex }> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<Stands> = whereStands(state.given.publication, document, after, 200);
    for (const { file, ...where } of page.items)
      if (file !== null) yield { file, ...("at" in where ? where.at : where.docket) };
    after = page.next;
  } while (after !== null);
}
/** Every file that the published record carries of a document, whichever copy of it. */
export const filesPublished = (state: State, document: Id<string>): readonly Sha256Hex[] => [
  ...new Set([...carrying(state, document)].map(({ file }) => file)),
];

// ---- the consumer ----

const BATCH = 20;
const TOLD = "documents gone";
function goneAfter(state: State, limit: number) {
  const held = state.kept(TOLD);
  return documentsGone(state.given.capturing, held === null ? null : (Number(held) as CaptureFeedPosition), limit).gone;
}
/** Takes a bounded batch of capture's feed of documents expunged, and answers whether there was any. What was published of
 *  such a document, or of another that held its bytes as it went and holds them yet, is told of. On the confidential
 *  ground nothing is: what was published is public. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function hearRemovals(state: State): boolean {
  const gone = goneAfter(state, BATCH);
  for (const { position, document, ground: on, at, stillHeld } of gone) {
    state.transact(null, (tx) => {
      const { ground } = on;
      if (ground !== "confidential") {
        const places = [document, ...(stillHeld ?? [])].flatMap((one) =>
          [...carrying(state, one)].map(({ file: _, ...place }): Place => place),
        );
        stillIn(state, tx, { places, documents: [] }, { removal: document, ground, day: dayOf(state, at) });
      }
      keep(tx, TOLD, position);
      return accept(true);
    });
  }
  return gone.length > 0;
}

export const lateConsumer = (state: State): ConsumerSpec => {
  const waits = () => conflictsWait(state) || goneAfter(state, 1).length > 0;
  return {
    name: "docket-late",
    phase: PHASE,
    wake: (now) => (waits() ? now : null),
    due: () => (waits() ? "every_firing" : null),
    holdsItself: false,
    async run() {
      const heard = hearConflicts(state);
      return { endedRows: hearRemovals(state) || heard };
    },
  };
};
