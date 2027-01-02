// Where an AI's own words stand in what it proposes, what a call is told of them, whose they are once a member took one up,
// and their removal for good once something that the AI's run had read is expunged, with the feed of those that went under a
// litigation hold.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeExpunging } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import {
  askedToForget,
  freeWordsOf,
  type LeftWordsTaker,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import { type ActId, actSeen, type WordsBeneath, wordsExpungedBy } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { EXPUNGED, runIn, SweepsState, setReached } from "./state.ts";
import { PROPOSAL, REACHED, UNDER_HOLD } from "./tables.ts";
import { DAY, isSet, json, limitOf, numberOrNull, textOrNull } from "./values.ts";

/** What a request or a sweep says is what is proposed. An address and a path are judged by their form alone, so a machine
 *  may have any from what it read. A document to watch is held to what the team holds. */
// canon:3c03sk — Proposal
export const STANDING_FREE_WORDS: typeof C.STANDING_FREE_WORDS = freeWordsOf<C.StandingProposal>({
  "fields.title": "whole",
  "fields.description": "whole",
  "fields.addresses.*": "whole",
  "fields.scope.*": "whole",
  "fields.pages.*": "whole",
  "fields.terms.*": "whole",
  "fields.paths.*": "whole",
  why: "beside",
  of: null,
  document: null,
  project: null,
  page: null,
  archiveSave: null,
  until: null,
  "fields.weighing.classification": null,
  "fields.weighing.criticality": null,
  "fields.cadence": null,
  "fields.page": null,
  "fields.archiveSave": null,
  "fields.formats.*": null,
});

/** What a proposal says, by its row, and who set it aside, when and why, `null` where nobody did; or the same as a call is
 *  told it. */
export type Said = { readonly proposal: C.StandingProposal; readonly aside: SetAside | null };
const saidIn = (row: Row): Said => ({
  proposal: json<C.StandingProposal>(row.body),
  aside:
    row.aside_by == null
      ? null
      : {
          by: String(row.aside_by) as SetAside["by"],
          at: String(row.aside_at) as Instant,
          reason: textOrNull(row.aside_reason),
        },
});

/** That a member took it up, as a call is told it that may not see the act: no word of it is theirs to that call. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };

/** What tells each proposal of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none; else without why, and without why another member
 *  set it aside, where the call may not see all of that; nor why they did themselves, once that was removed and a hold
 *  alone keeps it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: SweepsState, ctx: CallContext): (row: Row) => Said | null {
  const tells = proposalsTold(state.given.work, ctx, STANDING_FREE_WORDS);
  return (row) => {
    const said = saidIn(row);
    // One whose title a member made theirs, and that went, is there for nobody, whatever a hold keeps beside it.
    if (said.proposal.of !== "watch" && said.proposal.fields.title === "") return null;
    const made = { by: String(row.proposer), machine: isSet(row.machine), at: String(row.made_at) as Instant };
    // Taken up in an edit it may be an act over another document, which the call may not see: it isn't told what a member
    // made theirs by that.
    const isSeen = row.act == null || actSeen(state.given.acts, ctx, String(row.act)) !== null;
    const how = howTaken(said.proposal, row);
    const told = tells(made, said, isSeen || how === null ? how : UNTOLD);
    // Of what is left it reads the rest already as it will once that goes, so their own reason alone tells them of a hold,
    // and of the day it ended.
    const own = told?.aside?.reason ?? null;
    if (told === null || own === null || tells(made, ANY_WORDS) === ANY_WORDS) return told;
    // Their own act takes it whatever a hold keeps (`runsAlone`), so while that is under way they are told it: else it
    // would be left as words that they aren't told.
    const by = leftBy(state, row);
    if (by === null || by === ctx.caller) return told;
    return { ...told, aside: told.aside && { ...told.aside, reason: null } };
  };
}
/** Whether any word stands in a proposal as it is told: what the proposer wrote, or why it was set aside. */
export const isWordTold = ({ aside, proposal }: Said): boolean =>
  withoutFreeWords<JsonValue>(STANDING_FREE_WORDS, proposal) !== proposal || (aside?.reason ?? null) !== null;
/** Who is told any word of a proposal that an act was taken up from, by what the call is told of it, `null` for none. */
export function toldOf(row: Row, told: Said | null): WordsBeneath["told"] {
  if (told === null || !isWordTold(told)) return "to_others";
  const { proposal } = saidIn(row);
  if (!isSet(row.machine)) return "to_all";
  const how = howTaken(proposal, row) as Uptake<C.StandingProposal> | null;
  const left = withoutFreeWords<C.StandingProposal>(STANDING_FREE_WORDS, proposal, how);
  return left !== null && isWordTold({ proposal: left, aside: null }) ? "to_all" : "to_call";
}

// ---- whose the words are, once one was taken up ----

/** Where words may stand, each by the field of a request or a sweep that it is in, but for `why`. */
const FIELDS = ["title", "description", "addresses", "scope", "pages", "terms", "paths", "why"] as const;
type Field = (typeof FIELDS)[number];
const wordsAt = (one: C.StandingProposal, field: Field): JsonValue => {
  if (field === "why") return one.why;
  return one.of === "watch" ? null : (((one.fields as Readonly<Record<string, unknown>>)[field] as JsonValue) ?? null);
};
/** Which of the words proposed whoever took them up was told and left as they were, as the row of that keeps it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function theirsIn(
  held: C.StandingProposal,
  told: C.StandingProposal,
  taken: Uptake<C.StandingProposal>,
): string | null {
  if (taken.uptake === "as_proposed") return null;
  const same = (one: C.StandingProposal, field: Field) =>
    canonicalJson(wordsAt(one, field)) === canonicalJson(wordsAt(held, field));
  return JSON.stringify(FIELDS.filter((field) => same(told, field) && same(taken.content, field)));
}
/** How it was taken up, by what its row keeps, `null` while it wasn't: with nothing in the place of each text that the
 *  member changed. Of one from before that was kept every word counts as changed. */
function howTaken(held: C.StandingProposal, { uptake, theirs }: Row): Uptake<JsonValue> | null {
  if (uptake == null) return null;
  if (uptake === "as_proposed") return { uptake };
  const left = theirs == null ? [] : json<readonly string[]>(theirs);
  const fields = Object.fromEntries(
    FIELDS.filter((field) => field !== "why" && left.includes(field)).map((field) => [field, wordsAt(held, field)]),
  );
  const content = { fields, why: left.includes("why") ? held.why : null };
  return { uptake: uptake === "own_words" ? "own_words" : "edited", content };
}

// ---- what of it rests on what the run had read ----

const ANY_WORDS = { proposal: { why: "any" } };
/** Whether a call may be told whatever words a proposal holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const readsAllOf = (state: SweepsState, ctx: CallContext, row: Row): boolean =>
  proposalsTold(
    state.given.work,
    ctx,
    STANDING_FREE_WORDS,
  )({ by: String(row.proposer), machine: isSet(row.machine), at: String(row.made_at) as Instant }, ANY_WORDS) ===
  ANY_WORDS;
/** What stays of a proposal once an AI's own words went that no member made theirs, and why it was set aside: the very row
 *  where there are none, `null` where nothing does. */
export function withoutRuns(row: Row): Row | null {
  const { aside, proposal } = saidIn(row);
  if (!isSet(row.machine)) return row;
  const how = howTaken(proposal, row) as Uptake<C.StandingProposal> | null;
  const left = withoutFreeWords<C.StandingProposal>(STANDING_FREE_WORDS, proposal, how);
  if (left === proposal && (aside?.reason ?? null) === null) return row;
  return left === null ? null : withSaid(row, left, null);
}
/** Whether an AI's proposal holds no word at all. */
export const isSilent = (row: Row): boolean => isSet(row.machine) && !isWordTold(saidIn(row));
/** Such words alone: without those that a member made theirs, nor why it was set aside where that is `by`'s own. */
export function runsAlone(row: Row, by: Actor): Row {
  const { aside, proposal } = saidIn(row);
  const how = howTaken(proposal, row) as Uptake<C.StandingProposal> | null;
  const at = (beside: readonly string[]) => ({ whole: [], beside });
  const every = [...STANDING_FREE_WORDS.whole, ...STANDING_FREE_WORDS.beside];
  const theirs = how === null ? [] : every.filter((one) => withoutFreeWords(at([one]), proposal, how) === proposal);
  const left = withoutFreeWords(at(theirs), proposal) ?? proposal;
  return withSaid(row, left, aside === null || aside.by === by ? null : aside.reason);
}
const withSaid = (row: Row, proposal: C.StandingProposal, reason: string | null): Row => ({
  ...row,
  body: canonicalJson(proposal as unknown as JsonValue),
  aside_reason: reason,
});

// ---- once something the run had read is expunged ----

/** Puts a proposal back with what is left of it, its place in the lists the same. */
export function putBack(tx: Transaction, row: Row): void {
  const { seq = null, id = null, request = null, proposer = null, machine = null, run = null } = row;
  const { project = null, document = null, made_at = null, uptake = null, taken_by = null, taken_at = null } = row;
  const { act = null, aside_by = null, aside_at = null, aside_reason = null, theirs = null, body = null } = row;
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSAL} (seq, id, request, proposer, machine, run, project, document, body, made_at, uptake, taken_by, taken_at, act, aside_by, aside_at, aside_reason, theirs) VALUES (${seq}, ${id}, ${request}, ${proposer}, ${machine}, ${run}, ${project}, ${document}, ${body}, ${made_at}, ${uptake}, ${taken_by}, ${taken_at}, ${act}, ${aside_by}, ${aside_at}, ${aside_reason}, ${theirs})`,
  );
}
/** Removes for good the words of an AI's of all that one run proposed from an instant on, but for what a member made
 *  theirs, and why each was set aside, by the hold's answer for the whole team, since what they rest on is another thing.
 *  One that was those words goes whole; of any other, that it was proposed and decided, by whom and when stays, and the act
 *  that came of it. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetProposedWords =
  (state: SweepsState): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.commit<boolean, GroundIncomplete | HoldInPlace | HoldUnknown>(null, (tx) => {
        let went = false;
        for (const row of state.rows(
          sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from} ORDER BY seq`,
        )) {
          const left = withoutRuns(row);
          if (left === row) continue;
          const gone = expunge(tx, PROPOSAL, { id: String(row.id) }, ground, member, hold);
          if (!gone.ok) {
            const { code } = gone;
            if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown")
              return refuse(code);
            throw new TypeError(`sweeps: the removal of an AI's words was refused (${code})`);
          }
          if (left !== null) putBack(tx, left);
          went = true;
        }
        if (went) tellHeld(state, tx, { ground, by: member }, hold);
        return accept(went);
      }),
    );
  };
/** Has the feed tell that an AI's words went though a hold stood, or could not be asked. */
function tellHeld(
  state: SweepsState,
  tx: Transaction,
  { ground, by }: { readonly ground: ExpungeGround; readonly by: Actor },
  hold: HoldAnswer,
): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, ground, by, at, hold) SELECT max(ifnull(max(position), 0) + 1, ${state.now()}), ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"} FROM ${UNDER_HOLD}`,
  );
}

export function proposedWordsExpungedUnderHold(
  sweeping: C.Sweeps,
  after: C.ProposedWordsPosition | null,
  limit: number,
): ReturnType<typeof C.proposedWordsExpungedUnderHold> {
  const expunged = SweepsState.of(sweeping)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit)}`)
    .map((row) => ({
      position: Number(row.position) as C.ProposedWordsPosition,
      over: null as Id<string> | null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}

// ---- what a hold alone keeps ----

/** By whose act a proposal is left with an AI's own words, or with why it was set aside, which that act would have taken
 *  but for a hold: a member who isn't told them removed what they are told of the proposal, or the words of the act that
 *  came of it; or the document to watch was expunged. `null` where none did. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function leftBy(state: SweepsState, row: Row): Actor | null {
  if (withoutRuns(row) === row) return null;
  const gone = row.document == null ? null : wholeExpunging(state.given.record, String(row.document) as Id<string>);
  if (gone !== null) return gone.by;
  // An expunging before it was set aside, as of its run's words, left nothing of what stands.
  const since = row.aside_at == null ? 0 : Date.parse(String(row.aside_at));
  let by: Actor | null = null;
  for (let after = 0; ; ) {
    const { tombstones, next } = must(
      tombstonesFor(state.given.store, PROPOSAL, { id: String(row.id) }, after, 200),
      "a proposal's tombstones",
    );
    by = tombstones.findLast(({ ground, at }) => ground.ground === "confidential" && Date.parse(at) >= since)?.by ?? by;
    if (tombstones.length < 200) break;
    after = next;
  }
  if (by !== null || row.act == null) return by;
  return wordsExpungedBy(state.given.acts, String(row.act) as ActId, String(row.taken_at) as Instant);
}
type Left = { readonly row: Row; readonly by: Actor };
/** Takes for good what is left of proposals, each in the name of whoever left it, once no hold stands. */
function takeLeft(tx: Transaction, left: readonly Left[], hold: HoldAnswer): void {
  for (const { row, by } of left) {
    const stays = withoutRuns(row);
    must(expunge(tx, PROPOSAL, { id: String(row.id) }, { ground: "confidential" }, by, hold), "what a hold kept");
    if (stays !== null) putBack(tx, stays);
  }
}
/** Takes for good what is left of each proposal, as `forgetProposedWords` takes an AI's words. Only of one that a member
 *  decided on, or whose document is gone, is anything left: of any other whoever isn't told the words is told nothing that
 *  they could remove. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const takeLeftWords =
  (state: SweepsState): LeftWordsTaker =>
  (hold, most) => {
    const left: Left[] = [];
    for (const row of state.rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND (uptake IS NOT NULL OR aside_by IS NOT NULL OR document IS NOT NULL) ORDER BY seq`,
    )) {
      if (left.length === most) break;
      const by = leftBy(state, row);
      if (by !== null) left.push({ row, by });
    }
    if (left.length === 0) return 0;
    return state.write(null, (tx) => {
      takeLeft(tx, left, hold);
      return left.length;
    });
  };

// ---- once the document that an AI proposed to watch is expunged ----

/** From when the hold on the whole team is next asked for such a document, or `null`. */
export const expungedNext = (state: SweepsState): number | null =>
  numberOrNull(state.row(sql`SELECT MIN(value) AS next FROM ${REACHED} WHERE name LIKE ${`${EXPUNGED}%`}`)?.next);
/** Asks the hold on the whole team of why an AI proposed to watch each document expunged since, and why a member set that
 *  aside, which the forgetter can't ask (`forgetterOf`). What is confidential of it goes the way that the document
 *  went; before locks are registered it stays for `takeLeftWords` while a hold stands; where none can be asked it is asked again a day later. On any other ground it went with the
 *  document, and the feed tells of the hold. Answers whether any was asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function settleExpunged(state: SweepsState): Promise<boolean> {
  const { record, store } = state.given;
  const marks = state.rows(
    sql`SELECT name FROM ${REACHED} WHERE name LIKE ${`${EXPUNGED}%`} AND value <= ${state.now()} ORDER BY value`,
  );
  for (const name of marks.map((row) => String(row.name))) {
    const document = name.slice(EXPUNGED.length) as Id<string>;
    // It goes the way that the document went, once the record tells how.
    const asking = (): HoldAsking => {
      const ground = wholeExpunging(record, document)?.ground.ground;
      return { over: { form: "whole" }, follows: document, ...(ground && { ground }) };
    };
    await askHoldOf(store, asking, (hold) =>
      state.write(null, (tx) => {
        // Another run may have done it meanwhile.
        if (runIn(tx, sql`DELETE FROM ${REACHED} WHERE name = ${name} RETURNING name`).length === 0) return;
        const act = wholeExpunging(record, document);
        const isConfidential = act?.ground.ground === "confidential";
        if (act === null || (isConfidential && hold.stands === null)) setReached(tx, name, state.now() + DAY);
        else if (!isConfidential) tellHeld(state, tx, act, hold);
        else if (hold.stands === false) {
          const rows = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE document = ${document} AND machine = 1`);
          const left = rows.filter((row) => withoutRuns(row) !== row).map((row): Left => ({ row, by: act.by }));
          takeLeft(tx, left, hold);
        }
      }),
    );
  }
  return marks.length > 0;
}
