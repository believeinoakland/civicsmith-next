// Removing for good what a draft or its copy may not hold: a comment's words, an acknowledgment's and a reader's name,
// which stand here, and what the draft itself holds, which `slice/case-drafts` takes out in the same commit. Each leaves
// a tombstone, and that it was done where it stood.

import type { InboxId, Removed } from "@civicsmith/intake-inbox";
import { inboxItem } from "@civicsmith/intake-inbox";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { call } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import {
  type CaseDraftId,
  type ChangedFirst,
  copyJoined,
  DRAFTS_PAGE_MAX,
  type DraftFeedPosition,
  type NothingThere,
  runWordsAt,
  takeOutWords,
  type WordsPlace,
} from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { draw, takeAway } from "./drawing.ts";
import { grantRow } from "./grants.ts";
import { accept, refuse } from "./outcome.ts";
import { EDITS, type Reached, reach } from "./reach.ts";
import type { RunOf } from "./runs.ts";
import { CopiesState, runIn, type Shelf } from "./state.ts";
import { COMMENT, EXPUNGING, GRANT, READING, SAID } from "./tables.ts";
import { kept, passedOn, placeTold, type Told, tells } from "./told.ts";
import { idOf, json, keyOf, limitOf } from "./values.ts";

/** One thing said that is to go: the row that holds its words, what then says that they went, and the inbox item that may
 *  still hold the same. */
type Going = {
  readonly key: Row;
  readonly item: string | null;
  readonly mark: (tx: Transaction, removed: Removed) => void;
};

/** Whether a place is one of the draft's own words. */
const isWords = (place: C.ExpungedPlace): place is WordsPlace =>
  place.at === "proposal" || place.at === "proposals_of_gone" || place.at === "part" || place.at === "kept_version";

/** What a place names of what was said of a draft, or nothing where none stands there. */
function goingAt(shelf: Shelf, draft: string, place: Exclude<C.ExpungedPlace, WordsPlace>): readonly Going[] {
  const { project } = shelf;
  const said = (row: Row | null, id: string, mark: Going["mark"]): readonly Going[] =>
    row === null || row.removed !== null
      ? []
      : [
          {
            key: { project, said: id },
            item: row.item === undefined ? null : (row.item as string | null),
            mark,
          },
        ];
  switch (place.at) {
    case "comment": {
      const id = place.comment;
      const row = shelf.row(
        sql`SELECT * FROM ${COMMENT} WHERE project = ${project} AND draft = ${draft} AND comment = ${id}`,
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
        sql`SELECT * FROM ${READING} WHERE project = ${project} AND draft = ${draft} AND at = ${place.when} AND (member = ${member} OR grant_id = ${grant})`,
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
      return said(row !== null && row.draft === draft ? row : null, id, (tx, removed) => {
        runIn(tx, sql`UPDATE ${GRANT} SET removed = ${keyOf(removed)} WHERE project = ${project} AND grant_id = ${id}`);
      });
    }
  }
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: CopiesState, ground: ExpungeGround): "ground_incomplete" | C.DemandKindUnlisted | null {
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
  const reason = kept(state, args.reason, "words");
  if (!reason.ok) return reason;
  const removing = (hold: HoldAnswer) =>
    shelf.transact(ctx.caller, (tx) => {
      const now = reach(state, ctx, args.project, args.draft, EDITS);
      if (!now.ok) return now;
      return expungeIn(tx, ctx, now.value, places, { ground, reason: reason.value, hold });
    });
  // An AI's own words may rest on anything in the team, so the whole of it is asked where any would go, which covers the
  // project too. Where a hold keeps them as confidential, a member who is told them is refused, and for any other the rest
  // goes by the project's own hold, and nothing says that they stay.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const runWords = () => runWordsAt(state.given.drafts, ctx, shelf.project, draft.draft, places.filter(isWords));
  const all =
    runWords() === null
      ? null
      : await askHoldOf(shelf.store, { over: { form: "whole" }, ground: ground.ground }, (hold) => {
          if (ground.ground !== "confidential" || hold.stands === false) return removing(hold);
          if (runWords() !== "told") return null;
          return refuse(hold.stands === null ? ("hold_unknown" as const) : ("hold_in_place" as const));
        });
  const over = { form: "bundle", bundle: shelf.project } as const;
  const done = all ?? (await askHoldOf(shelf.store, { over, ground: ground.ground }, removing));
  if (!done.ok) return done;
  await draw(shelf, ctx, draft.draft, done.value.count);
  const stillInInbox: InboxId[] = [];
  for (const item of new Set(done.value.items)) {
    const read = await call(state.given.ops, ctx, inboxItem, { item });
    if (read.ok && read.value.words !== null) stillInInbox.push(read.value.item);
  }
  return accept({ draft: draft.draft, stillInInbox });
};

type Why = { readonly ground: ExpungeGround; readonly reason: string; readonly hold: HoldAnswer };

/** Clears what stands at each place, here and in the draft's own words, and answers the inbox items that may still hold
 *  the same, with the count of what was taken away as this commit leaves it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function expungeIn(
  tx: Transaction,
  ctx: CallContext,
  { shelf, draft }: Reached,
  places: readonly C.ExpungedPlace[],
  { ground, reason, hold }: Why,
): Outcome<
  { readonly items: readonly string[]; readonly count: number },
  NothingThere | ChangedFirst | "ground_incomplete" | "hold_in_place" | "hold_unknown",
  Told
> {
  const { drafts } = shelf.state.given;
  const going = new Map<string, Going>();
  const words: { readonly place: WordsPlace; readonly at: number }[] = [];
  for (const [at, place] of places.entries()) {
    if (isWords(place)) {
      words.push({ place, at });
      continue;
    }
    const found = goingAt(shelf, draft.draft, place);
    if (found.length === 0) return refuse("nothing_there", tells(placeTold(at)));
    for (const one of found) going.set(keyOf(one.key), one);
  }
  const { project } = shelf;
  // First of all that is written, since it asks the composer what the member may see.
  if (words.length > 0) {
    const asked = words.map(({ place }) => place);
    const out = takeOutWords(drafts, tx, ctx, project, draft.draft, asked, { ground, hold });
    if (!out.ok)
      return refuse(
        out.code,
        passedOn(
          out,
          words.map((one) => one.at),
        ),
      );
  }
  const at = shelf.state.instant();
  for (const { key, mark } of going.values()) {
    const gone = expunge(tx, SAID, key, ground, ctx.caller, hold);
    if (!gone.ok) {
      if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
        return refuse(gone.code);
      throw new TypeError(`review-copies: an expunging was refused (${gone.code})`);
    }
    mark(tx, { ground, by: ctx.caller, at });
  }
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${EXPUNGING} WHERE project = ${project}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, shelf.state.now());
  const found = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGING} (project, position, draft, places, ground, reason, by_actor, at, hold, whole) VALUES (${project}, ${position}, ${draft.draft}, ${keyOf(places.map((one) => one.at))}, ${keyOf(ground)}, ${reason}, ${ctx.caller}, ${at}, ${found}, ${hold.over.form === "whole" ? 1 : 0})`,
  );
  // Where a part went, the copy is dated by that.
  if (!places.some((one) => one.at === "part"))
    copyJoined(drafts, tx, project, draft.draft, { what: "evidence", by: ctx.caller, over: null });
  const count = takeAway(tx, shelf, draft.draft);
  return accept({ items: [...going.values()].flatMap(({ item }) => (item === null ? [] : [item])), count });
}

export const draftsExpungedUnderHold: typeof C.draftsExpungedUnderHold = (copies, project, after, limit) => {
  const shelf = CopiesState.of(copies).shelf(project);
  const rows = shelf.rows(
    sql`SELECT * FROM ${EXPUNGING} WHERE project = ${project} AND hold <> 'none' AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, DRAFTS_PAGE_MAX)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as DraftFeedPosition,
    draft: idOf(row.draft) as CaseDraftId,
    over: row.whole === 1 ? null : project,
    ground: json<ExpungeGround>(row.ground).ground,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const saidExpunged: typeof C.saidExpunged = (copies, project, { comments, grants }) => {
  const shelf = CopiesState.of(copies).shelf(project);
  const stands = (row: Row | null): boolean => row !== null && row.removed === null;
  return !(
    comments.every((id) =>
      stands(shelf.row(sql`SELECT removed FROM ${COMMENT} WHERE project = ${project} AND comment = ${id}`)),
    ) && grants.every((id) => stands(grantRow(shelf, id)))
  );
};
