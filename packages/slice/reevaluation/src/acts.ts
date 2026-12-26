// The acts: recording that a member looked again, and removing notes for good. Each judges, waits for whatever only
// waiting answers, and sees again inside its transaction, which awaits nothing, what may have changed meanwhile.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import { append, askHold, type ExpungeGround, type Transaction } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import { settleFlag } from "@civicsmith/slice-question-reading";
import type { Wording } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { basesOf, legsOf } from "./bases.ts";
import { actRead, closingsOf, keepAct, keepClosed, noteHeld, notesOnPurged, questionOfAct, seenNow } from "./closed.ts";
import { type Between, between } from "./conflicts.ts";
import { isTold } from "./found.ts";
import { EVERYTHING, removeNotes } from "./leaving.ts";
import { owe } from "./met.ts";
import { type Look, lookAt, Reading } from "./reading.ts";
import { questionsAbove } from "./rests.ts";
import { actRefused } from "./sight.ts";
import type { State } from "./state.ts";
import { meetStrength } from "./strengths.ts";
import { REMOVAL } from "./tables.ts";
import { tell } from "./telling.ts";
import { accept, lineOf, must, refuse, TEXT_MAX, written } from "./values.ts";

type Refusal<K extends string> = { readonly ok: false; readonly code: K } & OffendingItems;
const malformed = (field: string, words: string): Refusal<"text_malformed"> => {
  const size = [...words.trim()].length;
  const facts: RefusalFact[] = [{ name: "field", value: field }];
  if (size > TEXT_MAX.reason) facts.push({ name: "size", value: size }, { name: "bound", value: TEXT_MAX.reason });
  return refuse("text_malformed", { facts });
};
const naming = <K extends string>(code: K, name: string, all: readonly string[]): Refusal<K> =>
  refuse(code, { facts: all.map((value) => ({ name, value })) });
/** An id that is opaque, and drawn at random. */
const drawn = (state: State): string => {
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  return sha256(bytes);
};

// ---- a member looked again ----

/** Clears the record's flag, where every event under it is answered by a cause that was closed; one that moved since it
 *  was looked at stands, and the closing with it. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function settle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { flag, question }: Look,
  isClosed: (by: C.CauseId) => boolean,
  act: string,
): void {
  if (flag === null || !flag.events.every(({ by }) => by === null || isClosed(by))) return;
  const done = settleFlag(state.given.reading, tx, ctx, question.id, flag.stamp, act);
  if (!done.ok && done.code !== "flag_moved")
    throw new TypeError(`reevaluation: clearing a question's flag was refused (${done.code})`);
}

export async function recordRun(
  state: State,
  ctx: CallContext,
  args: { readonly question: string; readonly causes: readonly string[]; readonly note: Wording },
): Promise<
  Outcome<
    { readonly closed: readonly C.CauseId[] },
    | "not_a_session"
    | "capability_missing"
    | "question_unknown"
    | "question_divided"
    | "cause_unknown"
    | "text_malformed",
    OffendingItems
  >
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const asked = new Set(args.causes);
  const looked = await lookAt(new Reading(state, ctx), args.question);
  if (!looked.ok) return looked;
  const look = looked.value;
  const causes = look.causes.filter((one) => asked.has(one.cause) && isTold(one));
  const standing = new Set<string>(causes.map(({ cause }) => cause));
  const unknown: string[] = [...asked].filter((one) => !standing.has(one));
  const sides = new Map<C.CauseId, Between>();
  for (const { cause, code, says } of causes) {
    if (code !== "found_wrong" && code !== "conflict_found") continue;
    const its = await between(state, ctx, String(says.candidate));
    if (its === null) unknown.push(cause);
    else sides.set(cause, its);
  }
  if (unknown.length > 0) return naming("cause_unknown", "cause", unknown);
  const words = lineOf(args.note.words, TEXT_MAX.reason);
  if (words === null) return malformed("note", args.note.words);
  const question = look.question.id;
  const done = state.transact(ctx, (tx) => {
    const again = actRefused(state, ctx);
    if (again !== null) return refuse(again);
    const now = questionOf(state.given.inquiries, ctx, question);
    if (!now.ok) return refuse("question_unknown");
    if (now.value.state === "divided") return refuse("question_divided");
    const closings = closingsOf(state, question);
    const gone = causes.filter(({ cause }) => closings.has(cause)).map(({ cause }) => cause);
    if (gone.length > 0) return naming("cause_unknown", "cause", gone);
    const act = drawn(state);
    const at = state.instant();
    keepAct(tx, { act, question, by: ctx.caller, at }, { words, drafted: args.note.drafted });
    const isClosed = (by: C.CauseId) => standing.has(by) || closings.has(by);
    const answered = (look.flag?.events ?? []).flatMap(({ key, by }) =>
      by !== null && isClosed(by) ? [{ key, by }] : [],
    );
    keepClosed(state, tx, act, question, causes, answered, sides);
    for (const { code, thing } of causes) {
      if (code !== "rests_on_weaker" && code !== "weakened") continue;
      const read = look.strengths.find(({ strength }) => strength === thing);
      if (read !== undefined) meetStrength(state, tx, question, read.strength, read.now, read.then);
    }
    settle(state, tx, ctx, look, isClosed, act);
    tell(state, tx, "reevaluated", question, ctx.caller);
    // What rests on it may have waited for this to be told that it reads weaker.
    owe(state, tx, new Set([question, ...questionsAbove(state, [question])]), at);
    return accept({ closed: causes.map(({ cause }) => cause) });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// ---- removing a note for good ----

export type What = { readonly acts: readonly string[] } | { readonly purged: string };

/** Those of the acts that wrote no words still held that the call may see. */
async function notThere(state: State, ctx: CallContext, acts: readonly string[]): Promise<readonly string[]> {
  const missing: string[] = [];
  for (const act of acts) {
    const question = questionOfAct(state, act);
    const bases = question === null ? null : basesOf(state, ctx, question);
    const read = bases === null || !bases.ok ? null : await actRead(state, ctx, act, seenNow(legsOf(bases.value)));
    if (read === null || read.note.words === null) missing.push(act);
  }
  return missing;
}
const isIncomplete = (ground: ExpungeGround): boolean =>
  (ground.ground === "court_order" && ground.order.trim() === "") ||
  (ground.ground === "lawful_demand" && (ground.demandKind.trim() === "" || ground.demand.trim() === ""));

export async function expungeRun(
  state: State,
  ctx: CallContext,
  args: { readonly what: What; readonly ground: ExpungeGround; readonly reason: string },
): Promise<
  Outcome<
    { readonly expunged: true | "not_said" },
    | "not_a_session"
    | "capability_missing"
    | "nothing_there"
    | "ground_incomplete"
    | "demand_kind_unlisted"
    | "hold_in_place"
    | "hold_unknown"
    | "text_malformed",
    OffendingItems
  >
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { what, ground } = args;
  if (isIncomplete(ground)) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const reason = lineOf(args.reason, TEXT_MAX.reason);
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (reason === null || beginsWithAddress(reason)) return malformed("reason", args.reason);
  if ("acts" in what) {
    const missing = await notThere(state, ctx, [...new Set(what.acts)]);
    if (missing.length > 0) return naming("nothing_there", "act", missing);
  }
  return askHold(state.given.store, EVERYTHING, (hold) =>
    state.transact(ctx, (tx) => {
      const again = actRefused(state, ctx);
      if (again !== null) return refuse(again);
      const acts = "acts" in what ? [...new Set(what.acts)] : notesOnPurged(state, what.purged);
      if ("acts" in what) {
        const missing = acts.filter((act) => {
          const question = noteHeld(state, act);
          return question === null || !questionOf(state.given.inquiries, ctx, question).ok;
        });
        if (missing.length > 0) return naming("nothing_there", "act", missing);
      }
      const isKept = hold.stands !== false && ground.ground === "confidential";
      // Of something purged nothing is said: neither that there was nothing, nor that a hold keeps it.
      if ("purged" in what && (acts.length === 0 || isKept)) return accept({ expunged: "not_said" });
      const removed = removeNotes(state, tx, acts, ground, ctx.caller, hold);
      if (!removed.ok) return removed;
      const kept = {
        removal: drawn(state),
        by_actor: ctx.caller,
        at: state.instant(),
        ground: written(ground),
        reason,
      };
      must(append(tx, REMOVAL, kept), "keeping why notes were removed");
      return accept({ expunged: "acts" in what ? (true as const) : ("not_said" as const) });
    }),
  );
}
