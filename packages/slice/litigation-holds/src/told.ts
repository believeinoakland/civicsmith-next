// What a dispute is about, in one sentence; who was told of it; and what they said of something that only they see.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActionActId } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { heldNow, standing } from "./acts.ts";
import type { ArgsOf } from "./declare.ts";
import { type HeldHold, holdsHeld } from "./held.ts";
import { Eyes, holdFor, holdShown } from "./sight.ts";
import { add, deed, runIn, type State, sessionRefused } from "./state.ts";
import { BEARS, DEED, TOLD, WORDS, WROTE } from "./tables.ts";
import { atField, concerning, worded } from "./texts.ts";
import { accept, refuse } from "./values.ts";

/** The most characters of the sentence. */
export const DISPUTE_MAX = 300;

/** The act that worded a hold's sentence last, with its words, `null` where they were removed; or `null` for a hold
 *  from before one was asked for. */
export function sentenceOf(state: State, hold: string): { act: ActionActId; words: string | null } | null {
  const [row] = state.rows(
    sql`SELECT a.act, w.words FROM ${WROTE} a JOIN ${DEED} d ON d.act = a.act LEFT JOIN ${WORDS} w ON w.act = a.act AND w.slot = a.slot WHERE a.thing = ${hold} AND a.slot = 'dispute' ORDER BY d.write_order DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { act: String(row.act) as ActionActId, words: row.words === null ? null : String(row.words) };
}
type Telling = { readonly member: Actor; readonly at: C.LitigationHold["at"] };
const toldBy = (state: State, hold: string): readonly Telling[] =>
  state
    .rows(sql`SELECT member, at FROM ${TOLD} WHERE thing = ${hold} ORDER BY write_order`)
    .map(({ member, at }) => ({ member: String(member) as Actor, at: String(at) as Telling["at"] }));

export type ToldHold = {
  readonly hold: C.LitigationHoldId;
  readonly held: HeldHold;
  readonly dispute: string | null;
  /** Since when they know. */
  readonly since: Telling["at"];
  /** Whether they were named to be told, and didn't only place it. */
  readonly isNamed: boolean;
};
/** The holds that a member knows of: those they were named to be told of, and those they placed; that stand, or every
 *  one. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function toldOf(state: State, member: Actor, standingOnly = true): readonly ToldHold[] {
  const since = new Map(
    state
      .rows(sql`SELECT thing, min(at) AS at FROM ${TOLD} WHERE member = ${member} GROUP BY thing`)
      .map(({ thing, at }) => [String(thing), String(at) as Telling["at"]] as const),
  );
  return holdsHeld(state, { standing: standingOnly }).flatMap((held) => {
    const { hold, placed } = held;
    const named = since.get(hold);
    const at = placed.by === member ? placed.at : named;
    if (at === undefined) return [];
    return [{ hold, held, dispute: sentenceOf(state, hold)?.words ?? null, since: at, isNamed: named !== undefined }];
  });
}

/** A hold's sentence as it was given, or why it can't be kept. */
export const disputeGiven = (given: C.HoldReason) => worded(given, "dispute", DISPUTE_MAX);
/** The members named to be told, each once, who have to be active. */
export function namesGiven(
  state: State,
  given: readonly string[],
): Outcome<readonly Actor[], "member_not_active", OffendingItems> {
  const named = [...new Set(given)] as Actor[];
  return named.every((member) => state.given.activeMember(member))
    ? accept(named)
    : refuse("member_not_active", { facts: [atField("tell")] });
}
/** Writes who is told of a hold by an act, without those who were told before. */
export function tells(state: State, tx: Transaction, hold: string, act: ActionActId, named: readonly Actor[]): void {
  const before = new Set<string>(toldBy(state, hold).map(({ member }) => member));
  for (const member of named) if (!before.has(member)) add(tx, TOLD, { act, member, thing: hold, at: state.instant() });
}

export async function tellRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.tellOfHold>) {
  return state.transact(ctx, (tx) => {
    const one = standing(state, ctx, args.hold);
    if (!one.ok) return one;
    const { hold } = one.value;
    // Nobody is told of a dispute that no sentence tells.
    if (args.dispute === null && (sentenceOf(state, hold)?.words ?? null) === null)
      return refuse("text_malformed", { facts: [atField("dispute")] });
    const dispute = args.dispute === null ? null : disputeGiven(args.dispute);
    if (dispute !== null && !dispute.ok) return dispute;
    const named = namesGiven(state, args.tell);
    if (!named.ok) return named;
    const act = deed(state, tx, ctx.caller, hold, "told", {}, dispute === null ? {} : { dispute: dispute.value });
    tells(state, tx, hold, act, named.value);
    return accept({ hold: holdShown(state, ctx, heldNow(state, hold)) });
  });
}

export async function disputeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.holdDispute>) {
  const held = holdFor(state, ctx, args.hold, "look");
  if (held === null) return refuse("hold_not_found", concerning(args.hold));
  const sentence = sentenceOf(state, held.hold);
  const eyes = new Eyes(state, ctx, held.project);
  return accept({
    dispute: sentence === null ? null : eyes.written(sentence.act, "dispute"),
    told: toldBy(state, held.hold),
    withheld: eyes.withheld,
  });
}

/** What the caller is asked to keep: of a hold they may not otherwise see, its sentence alone. */
export async function keepRun(state: State, ctx: CallContext) {
  const told = toldOf(state, ctx.caller);
  return accept({
    holds: told.flatMap(({ hold, held, dispute, since }) =>
      dispute === null ? [] : [{ hold, dispute, by: held.placed.by, since }],
    ),
  });
}

/** An answer is kept a day at most, though it is heard for minutes. */
const KEPT_FOR = 86_400_000;
const before = (state: State): string => new Date(state.given.clock.now() - KEPT_FOR).toISOString();
export const forgetAnswers = (state: State, tx: Transaction): void =>
  void runIn(tx, sql`DELETE FROM ${BEARS} WHERE at < ${before(state)}`);
/** When the oldest answer is to go, or `null` for none. */
export function answersUntil(state: State): C.LitigationHold["at"] | null {
  const [row] = state.rows(sql`SELECT min(at) AS at FROM ${BEARS}`);
  return row?.at == null
    ? null
    : (new Date(Date.parse(String(row.at)) + KEPT_FOR + 1).toISOString() as C.LitigationHold["at"]);
}

/** The answer is the same whoever says it, and whatever they were told, since any other would tell of a hold. */
export async function bearsRun(state: State, ctx: CallContext, { of, holds }: ArgsOf<typeof C.sayItBears>) {
  return state.transact(ctx, (tx) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const told = new Set<string>(toldOf(state, ctx.caller).map(({ hold }) => hold));
    forgetAnswers(state, tx);
    const at = state.instant();
    for (const { hold, bears } of holds) {
      if (!told.has(hold)) continue;
      for (const thing of new Set<Id<string> | string>(of.length === 0 ? [""] : of))
        runIn(
          tx,
          sql`INSERT INTO ${BEARS} (member, thing, hold, bears, at) VALUES (${ctx.caller}, ${thing}, ${hold}, ${bears ? 1 : 0}, ${at})`,
        );
    }
    return accept({ said: true as const });
  });
}
