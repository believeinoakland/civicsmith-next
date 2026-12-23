// Removing for good what a draft may not hold: a comment's words, an acknowledgment's, a reader's name, a proposal, or a
// part of a draft a case was published from. Each leaves a tombstone, and that it was done where it stood.

import type { InboxId, Removed } from "@civicsmith/intake-sources";
import { inboxItem } from "@civicsmith/intake-sources";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { call } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { EDITS, type Reached, reach, touch } from "./drafts.ts";
import { beginDrawing, draw } from "./drawing.ts";
import { grantRow } from "./grants.ts";
import { citesIn, heldProposal } from "./held-proposals.ts";
import { dropKept, keptOfPart, keptVersion } from "./keeping.ts";
import { DRAFT_LIMITS, DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { newStamp, partsOf, putPart, wordsKeyed } from "./parts.ts";
import type { RunOf } from "./runs.ts";
import { Eyes } from "./sight.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import {
  COMMENT,
  DECIDED,
  DECIDED_WORDS,
  EXPUNGING,
  GRANT,
  KEPT_WORDS,
  PART_WORDS,
  PROPOSAL,
  PROPOSAL_WORDS,
  READING,
  SAID,
} from "./tables.ts";
import { idOf, json, keyOf, limitOf, wordsOf } from "./values.ts";

/** One thing to go: the row that holds its words, what then says that they went, and the inbox item that may still
 *  hold the same. */
type Going = {
  readonly table: TableDeclaration;
  readonly key: Row;
  readonly item: string | null;
  readonly mark: (tx: Transaction, removed: Removed) => void;
};

/** What a place names in the draft, or `null` where it holds nothing there that the call may see. */
function goingAt(ctx: CallContext, { shelf, draft }: Reached, place: C.ExpungedPlace): readonly Going[] {
  const { project } = shelf;
  const said = (row: Row | null, id: string, mark: Going["mark"]): readonly Going[] =>
    row === null || row.removed !== null
      ? []
      : [
          {
            table: SAID,
            key: { project, said: id },
            item: row.item === undefined ? null : (row.item as string | null),
            mark,
          },
        ];
  switch (place.at) {
    case "comment": {
      const id = place.comment;
      const row = shelf.row(
        sql`SELECT * FROM ${COMMENT} WHERE project = ${project} AND draft = ${draft.id} AND comment = ${id}`,
      );
      return said(row, id, (tx, removed) => {
        runIn(
          tx,
          sql`UPDATE ${COMMENT} SET removed = ${keyOf(removed)} WHERE project = ${project} AND comment = ${id}`,
        );
      });
    }
    case "acknowledgment": {
      const [member, grant] = "member" in place.by ? [place.by.member, null] : [null, place.by.grant];
      const rows = shelf.rows(
        sql`SELECT * FROM ${READING} WHERE project = ${project} AND draft = ${draft.id} AND at = ${place.when} AND (member = ${member} OR grant_id = ${grant})`,
      );
      return rows.flatMap((row) => {
        const id = String(row.reading);
        return said(row, id, (tx, removed) => {
          runIn(
            tx,
            sql`UPDATE ${READING} SET removed = ${keyOf(removed)} WHERE project = ${project} AND reading = ${id}`,
          );
        });
      });
    }
    case "recipient": {
      const id = place.grant;
      const row = grantRow(shelf, id);
      return said(row !== null && row.draft === draft.id ? row : null, id, (tx, removed) => {
        runIn(tx, sql`UPDATE ${GRANT} SET removed = ${keyOf(removed)} WHERE project = ${project} AND grant_id = ${id}`);
      });
    }
    case "proposal":
      return proposalAt(ctx, shelf, draft.id, place.proposal);
    case "part": {
      const { part } = place;
      const held = partsOf(shelf, draft.id)[part];
      const kept = keptOfPart(shelf, draft.id, part).map((version) => keptGoing(shelf, version));
      if (held.words === null) return kept;
      const mark = (tx: Transaction, removed: Removed) =>
        putPart(tx, shelf, draft.id, part, { ...held, words: null, removed, stamp: newStamp(shelf), began: null });
      const words = { table: PART_WORDS, key: wordsKeyed(shelf, draft.id, part), item: null, mark };
      return part === "account" ? [words, ...kept, ...flagsOf(ctx, shelf, draft.id)] : [words, ...kept];
    }
    case "kept_version":
      return keptVersion(shelf, draft.id, place.version) === null ? [] : [keptGoing(shelf, place.version)];
  }
}

/** A version kept under a hold, which goes whole. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const keptGoing = (shelf: Shelf, version: string): Going => ({
  table: KEPT_WORDS,
  key: { project: shelf.project, owner: version },
  item: null,
  mark: (tx) => dropKept(tx, shelf, version),
});

/** Every proposal that flags sentences of the account, open or decided: with the account gone each names a sentence that
 *  is not there, and says why in words that may repeat it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function flagsOf(ctx: CallContext, shelf: Shelf, draft: string): readonly Going[] {
  const { project } = shelf;
  return shelf
    .rows(
      sql`SELECT proposal FROM ${PROPOSAL} WHERE project = ${project} AND draft = ${draft} AND proposes = 'flags' UNION ALL SELECT proposal FROM ${DECIDED} WHERE project = ${project} AND draft = ${draft} AND proposes = 'flags'`,
    )
    .flatMap(({ proposal }) => proposalAt(ctx, shelf, draft, String(proposal)));
}

/** A proposal, open or decided, which goes whole. */
function proposalAt(ctx: CallContext, shelf: Shelf, draft: string, id: string): readonly Going[] {
  const { project } = shelf;
  const held = heldProposal(shelf, id);
  if (held !== null) {
    if (held.draft !== draft || new Eyes(shelf, ctx).sees(citesIn(held.proposal)).includes(false)) return [];
    const mark = (tx: Transaction) => {
      runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`);
    };
    return [{ table: PROPOSAL_WORDS, key: { project, owner: id }, item: null, mark }];
  }
  const row = shelf.row(
    sql`SELECT d.proposal FROM ${DECIDED} AS d JOIN ${DECIDED_WORDS} AS w ON w.project = d.project AND w.owner = d.proposal WHERE d.project = ${project} AND d.draft = ${draft} AND d.proposal = ${id} LIMIT 1`,
  );
  // Why it was set aside may quote it, and goes with it.
  const mark = (tx: Transaction) => {
    runIn(tx, sql`UPDATE ${DECIDED} SET reason = NULL WHERE project = ${project} AND proposal = ${id}`);
  };
  return row === null ? [] : [{ table: DECIDED_WORDS, key: { project, owner: id }, item: null, mark }];
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: DraftsState, ground: ExpungeGround): "ground_incomplete" | C.DemandKindUnlisted | null {
  if (ground.ground === "court_order" && ground.order.trim() === "") return "ground_incomplete";
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeRun: RunOf<typeof C.expungeFromDraft> = async (state, ctx, args) => {
  const first = reach(state, ctx, args.project, args.draft, EDITS);
  if (!first.ok) return first;
  const { shelf, draft } = first.value;
  const places = args.places as readonly C.ExpungedPlace[];
  if (places.length === 0) return refuse("arguments_malformed");
  const ground = args.ground as ExpungeGround;
  const wrong = groundRefused(state, ground);
  if (wrong !== null) return refuse(wrong);
  const reason = wordsOf(args.reason, DRAFT_LIMITS.comment);
  if (reason === null) return refuse("text_malformed");
  const done = await askHold(shelf.store, { form: "bundle", bundle: shelf.project }, (hold) =>
    shelf.transact(ctx.caller, (tx) => {
      const now = reach(state, ctx, args.project, args.draft, EDITS);
      if (!now.ok) return now;
      return expungeIn(tx, ctx, now.value, places, { ground, reason, hold });
    }),
  );
  if (!done.ok) return done;
  await draw(shelf, ctx, draft.id);
  const stillInInbox: InboxId[] = [];
  for (const item of new Set(done.value)) {
    const read = await call(state.given.ops, ctx, inboxItem, { item });
    if (read.ok && read.value.words !== null) stillInInbox.push(read.value.item);
  }
  return accept({ draft: draft.id, stillInInbox });
};

type Why = { readonly ground: ExpungeGround; readonly reason: string; readonly hold: HoldAnswer };

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function expungeIn(
  tx: Transaction,
  ctx: CallContext,
  reached: Reached,
  places: readonly C.ExpungedPlace[],
  { ground, reason, hold }: Why,
): Outcome<
  readonly string[],
  C.NothingThere | C.ChangedFirst | "ground_incomplete" | "hold_in_place" | "hold_unknown"
> {
  const { shelf, draft } = reached;
  const isPart = places.some(({ at }) => at === "part");
  if (isPart && draft.stands.as !== "published") return refuse("changed_first");
  const going = new Map<string, Going>();
  for (const place of places) {
    const found = goingAt(ctx, reached, place);
    if (found.length === 0) return refuse("nothing_there");
    for (const one of found) going.set(keyOf(one.key), one);
  }
  const at = shelf.state.instant();
  for (const { table, key, mark } of going.values()) {
    const gone = expunge(tx, table, key, ground, ctx.caller, hold);
    if (!gone.ok) {
      if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
        return refuse(gone.code);
      throw new TypeError(`case-drafts: an expunging was refused (${gone.code})`);
    }
    mark(tx, { ground, by: ctx.caller, at });
  }
  const { project } = shelf;
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${EXPUNGING} WHERE project = ${project}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, shelf.state.now());
  const found = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGING} (project, position, draft, places, ground, reason, by_actor, at, hold) VALUES (${project}, ${position}, ${draft.id}, ${keyOf(places.map((one) => one.at))}, ${keyOf(ground)}, ${reason}, ${ctx.caller}, ${at}, ${found})`,
  );
  touch(tx, shelf, draft.id, isPart ? "words" : "evidence", ctx.caller);
  beginDrawing(tx, shelf, draft.id);
  return accept([...going.values()].flatMap(({ item }) => (item === null ? [] : [item])));
}

export const draftsExpungedUnderHold: typeof C.draftsExpungedUnderHold = (drafts, project, after, limit) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const rows = shelf.rows(
    sql`SELECT * FROM ${EXPUNGING} WHERE project = ${project} AND hold <> 'none' AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, DRAFTS_PAGE_MAX)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.DraftFeedPosition,
    draft: idOf(row.draft) as C.CaseDraftId,
    ground: json<ExpungeGround>(row.ground).ground,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
