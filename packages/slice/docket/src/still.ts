// What still holds something removed; and the consumer that hears of it and of conflicts.
import {
  type CaptureFeedPosition,
  documentsGone,
  type HolderTold,
  heldDocuments,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { askHold, type ExpungeGround, expunge, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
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
import { underHoldIn } from "./removing.ts";
import { addTo, isSession, keep, owns, PHASE, type State } from "./state.ts";
import { DECIDED_WORDS, PLACED, STILL, SUGGESTED } from "./tables.ts";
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
/** Which removal it was, sealed. It is asked before a transaction is opened, since the secret may have to be drawn. */
export const removalOf = (state: State, what: string): string => sha256(`${state.secret()}\nremoval\n${what}`);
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
      sql`SELECT 1 FROM ${STILL} WHERE removal = ${removal} AND case_id IS ${case_id} AND edition IS ${edition} AND entry IS ${entry} AND document IS ${document}`,
    );
    if (kept.length > 0) return;
    const at = state.instant();
    addTo(tx, STILL, { id: state.drawn(), about, case_id, edition, entry, document, removal, ground, day, at });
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
export type Feed = {
  readonly waits: (state: State) => boolean;
  readonly take: (state: State) => Promise<boolean>;
  /** When what could not be done is to be tried again, `null` for nothing. */
  readonly again?: (state: State) => Instant | null;
};

const BATCH = 20;
const goneAfter = (state: State, position: string, limit: number) => {
  const held = state.kept(position);
  const after = held === null ? null : (Number(held) as CaptureFeedPosition);
  return documentsGone(state.given.capturing, after, limit).gone;
};
/** Every file that the published record carries of a document, whichever copy of it. */
export function filesPublished(state: State, document: Id<string>): readonly Sha256Hex[] {
  const { publication } = state.given;
  const files: Sha256Hex[] = [];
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
  return [...new Set(files)];
}
/** Capture's feed of documents expunged. On the confidential ground nothing is told: what was published is public. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
const TOLD = "documents gone";
const removalsHeard: Feed = {
  waits: (state) => goneAfter(state, TOLD, 1).length > 0,
  async take(state) {
    const gone = goneAfter(state, TOLD, BATCH);
    for (const { position, document, ground: on, at, remains } of gone) {
      const removal = removalOf(state, document);
      state.transact(null, (tx) => {
        const { ground } = on;
        if (ground !== "confidential") {
          // Its own file is known only while that is still to be destroyed.
          const its = remains === null || remains.waits === null ? [] : [remains.waits];
          const places = placesHolding(state, [...new Set([...its, ...filesPublished(state, document)])]);
          stillIn(state, tx, { places, documents: [] }, { removal, ground, day: dayOf(state, at) });
        }
        keep(tx, TOLD, position);
        return accept(true);
      });
    }
    return gone.length > 0;
  },
};

/** The same feed once more, by which what was suggested of a document goes with it, on its ground and by whoever expunged
 *  it: nobody sees such a suggestion any more, to expunge it themselves. What a filing states is the members' to expunge.
 *  One that a hold stops is kept apart and tried again each day, so that it holds back no other. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const TAKEN = "suggestions gone";
const HELD_BACK = "suggestions held back";
const DAY = 86_400_000;
type Gone = Pick<ReturnType<typeof documentsGone>["gone"][number], "document" | "ground" | "by">;
type HeldBack = { readonly again: Instant; readonly gone: readonly Gone[] };
const heldBack = (state: State): HeldBack | null => JSON.parse(state.kept(HELD_BACK) ?? "null");
function takeSuggested(
  state: State,
  { document, ground, by }: Gone,
  done: (tx: Transaction) => void,
): Promise<unknown> {
  return askHold(state.given.store, { form: "bundle", bundle: document }, (hold) =>
    state.transact(null, (tx) => {
      const rows = state.rows(
        sql`SELECT proposal FROM ${SUGGESTED} WHERE document = ${document} UNION SELECT proposal FROM ${DECIDED_WORDS} WHERE document = ${document}`,
      );
      let isStopped = false;
      for (const row of rows) {
        const proposal = String(row.proposal) as WorkProposalId;
        const left = [SUGGESTED, DECIDED_WORDS].map((table) => expunge(tx, table, { proposal }, ground, by, hold));
        const code = left.flatMap((one) => (one.ok || one.code === "nothing_to_expunge" ? [] : one.code))[0];
        if (code === undefined) {
          underHoldIn(state, tx, { suggestion: proposal }, ground.ground, by, hold);
        } else if (code === "hold_in_place" || code === "hold_unknown") isStopped = true;
        else throw new TypeError(`docket: an expunging was refused (${code})`);
      }
      const others = (heldBack(state)?.gone ?? []).filter((one) => one.document !== document);
      const gone = isStopped ? [...others, { document, ground, by }] : others;
      const again = instantAt(Date.parse(state.instant()) + DAY, "millisecond");
      keep(tx, HELD_BACK, JSON.stringify(gone.length === 0 ? null : { again, gone }));
      done(tx);
      return accept(true);
    }),
  );
}
const suggestionsGone: Feed = {
  waits: (state) => goneAfter(state, TAKEN, 1).length > 0,
  again: (state) => heldBack(state)?.again ?? null,
  async take(state) {
    const held = heldBack(state);
    if (held !== null && held.again <= state.instant())
      for (const one of held.gone) await takeSuggested(state, one, () => {});
    const gone = goneAfter(state, TAKEN, BATCH);
    for (const one of gone) await takeSuggested(state, one, (tx) => keep(tx, TAKEN, one.position));
    return gone.length > 0;
  },
};

const FEEDS: readonly Feed[] = [conflictsHeard, removalsHeard, suggestionsGone];
export const lateConsumer = (state: State): ConsumerSpec => {
  const waits = () => FEEDS.some((feed) => feed.waits(state));
  const again = () => FEEDS.flatMap((feed) => feed.again?.(state) ?? []).sort()[0] ?? null;
  return {
    name: "docket-late",
    phase: PHASE,
    wake: (now) => (waits() ? now : again()),
    due: () => (waits() ? "every_firing" : again()),
    holdsItself: false,
    async run() {
      let endedRows = false;
      const isDue = (at: Instant | null | undefined) => typeof at === "string" && at <= state.instant();
      for (const feed of FEEDS)
        if (feed.waits(state) || isDue(feed.again?.(state))) endedRows = (await feed.take(state)) || endedRows;
      return { endedRows };
    },
  };
};
