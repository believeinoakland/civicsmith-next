// What members make of a reply: how it bears on each claim of a request for comment, whether it may be quoted, and what
// arose from it.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { openFor, type QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { ActionActId, EntryShown } from "../contract.ts";
import { type ActRefused, act, actedOn, type Barred, hasMoved } from "./acting.ts";
import type { Action } from "./action.ts";
import { basisHeld } from "./basis.ts";
import { type Entry, entrySeen, quotedOf } from "./entry.ts";
import { pressureId } from "./ids.ts";
import { ACTION_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { REQUEST_FOR_COMMENT } from "./profile.ts";
import { actOnEntry } from "./recording.ts";
import type { Eyes } from "./sight.ts";
import { type ActionState, positionRefused, runIn } from "./state.ts";
import { ARISEN, ENTRY, PRESSURE, QUOTED } from "./tables.ts";
import { plain, textOf } from "./values.ts";
import { judged, judgedOrNone, keepText } from "./words.ts";
import { keepAct, moveOn, newAct } from "./write.ts";

const isReplyToComment = (action: Action, entry: Entry): boolean =>
  action.kind === REQUEST_FOR_COMMENT && entry.is === "received";

/** Lays a reply out within a transaction, in the place of any layout before. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export function layOutIn(
  eyes: Eyes,
  tx: Transaction,
  entry: Entry,
  action: Action,
  asked: readonly C.ClaimAsked[],
): Judged<ActionActId, C.NotAReplyToComment | C.ClaimUnknown | C.TooMany | C.TextMalformed> {
  const { state, ctx } = eyes;
  if (!isReplyToComment(action, entry)) return refuse("not_a_reply_to_comment");
  if (asked.length > ACTION_MAX.claims) return refuseOf("too_many", ["claims"]);
  const questions = basisHeld(state, action.id).filter(({ kind }) => kind === "question");
  const kept = newAct(state);
  const claims: NonNullable<Entry["claims"]>[number][] = [];
  for (const [place, { claim, bearing, note }] of asked.entries()) {
    if (!questions.some(({ target }) => target === claim) || !eyes.question(claim))
      return refuseOf("claim_unknown", [claim]);
    if (claims.some((one) => one.claim === claim)) return refuseOf("too_many", [claim]);
    const read = judgedOrNone(note, ACTION_TEXT_MAX.note);
    if (!read.ok) return read;
    const part = `claim${place}`;
    if (read.value !== null) keepText(tx, action.id, kept, part, read.value);
    claims.push({ claim: claim as QuestionId, bearing, note: read.value === null ? null : kept, part });
  }
  runIn(tx, sql`UPDATE ${ENTRY} SET claims = ${canonicalJson(plain(claims))} WHERE entry = ${entry.id}`);
  moveOn(tx, action.id);
  keepAct(state, tx, action, {
    did: "reply_laid_out",
    act: kept,
    by: ctx.caller,
    on: entry.id,
    entry: entry.id,
    was: { claims: entry.claims },
  });
  return accept(kept);
}
export const layOutRun = (
  state: ActionState,
  ctx: CallContext,
  args: { readonly entry: string; readonly seen: string; readonly claims: readonly C.ClaimAsked[] },
): Answer<
  { readonly entry: EntryShown },
  ActRefused | C.ActionMoved | C.EntryUnknown | C.NotAReplyToComment | C.ClaimUnknown | C.TooMany
> =>
  actOnEntry(state, ctx, args.entry, (tx, entry, action, eyes) => {
    const moved = hasMoved(state, action, args.seen);
    return moved === null ? layOutIn(eyes, tx, entry, action, args.claims) : refuse(moved);
  });

// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
export const notQuotableRun = (
  state: ActionState,
  ctx: CallContext,
  args: { readonly entry: string; readonly says: string | null },
): Answer<{ readonly entry: EntryShown }, ActRefused | C.EntryUnknown | C.NotAReplyToComment> =>
  actOnEntry(state, ctx, args.entry, (tx, entry, action) => {
    if (!isReplyToComment(action, entry)) return refuse("not_a_reply_to_comment");
    const says = args.says === null ? null : textOf(args.says, ACTION_TEXT_MAX.note);
    if (args.says !== null && says === null) return refuse("text_malformed");
    const words = canonicalJson(plain({ ...quotedOf(state, entry.id), notQuotable: says }));
    runIn(
      tx,
      sql`INSERT INTO ${QUOTED} (entry, action, words) VALUES (${entry.id}, ${action.id}, ${words}) ON CONFLICT (entry) DO UPDATE SET words = excluded.words`,
    );
    keepAct(state, tx, action, { did: "changed", by: ctx.caller, on: entry.id, entry: entry.id });
    return accept(true);
  });

// ---- what arose ----

const keepArisen = (
  tx: Transaction,
  came: string,
  bundle: string | null,
  kind: "project" | "question" | "matter",
  target: string,
): boolean =>
  runIn(
    tx,
    sql`INSERT INTO ${ARISEN} (came, bundle, kind, target) VALUES (${came}, ${bundle}, ${kind}, ${target}) ON CONFLICT (came, target) DO NOTHING RETURNING n`,
  ).length > 0;

// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const linkRun = (
  state: ActionState,
  ctx: CallContext,
  args: { readonly entry: string; readonly arisen: C.ArisenAsked },
): Answer<{ readonly entry: EntryShown }, ActRefused | C.EntryUnknown | "question_unknown"> =>
  actOnEntry(
    state,
    ctx,
    args.entry,
    (tx, entry, action, eyes): Judged<true, C.EntryUnknown | "question_unknown" | "project_absent"> => {
      if (entry.is !== "received") return refuseOf("entry_unknown", [entry.id]);
      const { arisen } = args;
      if ("project" in arisen ? !eyes.project(arisen.project) : !eyes.question(arisen.question))
        return refuse("project" in arisen ? "project_absent" : "question_unknown");
      const [kind, target] =
        "project" in arisen ? (["project", arisen.project] as const) : (["question", arisen.question] as const);
      if (keepArisen(tx, entry.id, action.id, kind, target))
        keepAct(state, tx, action, { did: "linked", by: ctx.caller, on: entry.id, entry: entry.id });
      return accept(true);
    },
  );

/** Links a matter of a plan to the reply it arose from, within the plan's own transaction. */
export function linkMatterIn(
  eyes: Eyes,
  tx: Transaction,
  id: Id<string>,
  matter: Id<string>,
): Judged<true, Barred | C.EntryUnknown> {
  const { state, ctx } = eyes;
  const barred = actedOn(eyes, null);
  if (!barred.ok && barred.code !== "action_unknown") return barred;
  const seen = entrySeen(eyes, id);
  if (seen === null || seen.entry.is !== "received" || seen.entry.taken !== null)
    return refuseOf("entry_unknown", [id]);
  const acted = actedOn(eyes, seen.action.id);
  if (!acted.ok) return acted;
  if (keepArisen(tx, id, seen.action.id, "matter", matter))
    keepAct(state, tx, seen.action, { did: "linked", by: ctx.caller, on: seen.entry.id, entry: seen.entry.id });
  return accept(true);
}

const POSITIONS = ["project_absent", "not_a_participant", "not_joined", "not_an_owner"] as const;
type AskRefused = Barred | C.TextMalformed | C.EntryUnknown | C.PressureUnknown | "person_unacknowledged";

// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export async function askFromRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly from: { readonly action: string; readonly entry: string | null } | { readonly pressure: string };
    readonly asks: C.Wording;
    readonly acknowledged: readonly string[];
  },
): Answer<{ readonly question: QuestionId }, AskRefused> {
  return act(state, ctx, (tx, eyes): Judged<{ readonly question: QuestionId }, AskRefused> => {
    const { from } = args;
    const barred = actedOn(eyes, "action" in from ? from.action : null);
    if (!barred.ok && ("action" in from || barred.code !== "action_unknown")) return barred;
    let came: string;
    let project: Id<string> | null;
    let action: Action | null = null;
    if ("pressure" in from) {
      const id = pressureId(from.pressure);
      const row =
        id === null || !eyes.pressure(id)
          ? null
          : state.row(sql`SELECT bundle FROM ${PRESSURE} WHERE pressure = ${id}`);
      if (id === null || row === null) return refuse("pressure_unknown");
      came = id;
      project = row.bundle === null ? null : (String(row.bundle) as Id<string>);
      const position = positionRefused(state, ctx, project);
      if (position !== null) return refuse(position);
    } else {
      if (!barred.ok) return barred;
      action = barred.value;
      const seen = from.entry === null ? null : entrySeen(eyes, from.entry);
      if (from.entry !== null && (seen === null || seen.action.id !== action.id || seen.entry.taken !== null))
        return refuseOf("entry_unknown", [from.entry]);
      came = seen?.entry.id ?? action.id;
      project = action.project;
    }
    const asks = judged(args.asks, ACTION_TEXT_MAX.long, true);
    if (!asks.ok) return asks;
    const opened = openFor(state.given.opener, tx, ctx, {
      words: asks.value.words,
      drafted: asks.value.drafted,
      project,
      about: [],
      acknowledged: args.acknowledged,
      // Each asking is a question of its own: a member may ask several of one reply.
      of: newAct(state),
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (!opened.ok) {
      const { code, items = [] } = opened;
      if (code === "person_unacknowledged") return refuseOf(code, items);
      if (code === "text_malformed" || code === "not_a_session" || code === "capability_missing") return refuse(code);
      const position = POSITIONS.find((one) => one === code);
      if (position !== undefined) return refuse(position);
      throw new TypeError(`action: a question was refused (${code})`);
    }
    const { question } = opened.value;
    keepArisen(tx, came, action?.id ?? project, "question", question);
    const entry = action === null || came === action.id ? null : (came as C.EntryId);
    if (action !== null) keepAct(state, tx, action, { did: "linked", by: ctx.caller, on: entry, entry });
    return accept({ question });
  });
}
