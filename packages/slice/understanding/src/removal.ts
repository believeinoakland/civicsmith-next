// Every text kept on a hypothesis and on what bears on one, and the removing of what may not be held. `cut` is the one
// function by which words are removed, whether a member asks for it or a document they were written on was expunged.

import { compareInstants, type Id, type Instant, type Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { WordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Judged, judgedOn, legsOf, standing, weighedSeen, whyOf } from "./bearings.ts";
import { type ArgsOf, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { asideOf, partsForgotten, readsAllOf } from "./free-words.ts";
import { hypothesisFor, standsNow, writtenOf } from "./hypotheses.ts";
import { isPurged, Look, restingOn } from "./named.ts";
import { decidedIn, type ProposalSeen, proposalFor } from "./proposals.ts";
import { actRefused, nextPosition, type Part, positionRefused, runIn, type State } from "./state.ts";
import {
  ACT,
  DECIDED,
  DECISION,
  EXPUNGED,
  HYPOTHESIS,
  LEFT,
  NAMED,
  OFFERED,
  type ProposalTables,
  SAID,
  TAKEN,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import { type ActHeld, actHeld } from "./texts.ts";
import { accept, fact, fieldFact, limitOf, refuse, textJudged, textOrNull } from "./values.ts";

// ---- every text kept ----

type Kept = { readonly act: ActHeld; readonly part: Part; readonly bearing: Judged | null; readonly stands: boolean };
const PARTS: readonly Part[] = ["statement", "why"];
export async function hypothesisWordsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.hypothesisWords>) {
  const look = new Look(state, ctx);
  const held = hypothesisFor(look, args.hypothesis);
  if (held === null) return refuse("hypothesis_unknown");
  const list = `words/${held.id}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;
  const legs = legsOf(look, held.question);
  const judged = judgedOn(state, legs, held.id).filter((one) => weighedSeen(look, legs, one));
  const standingNow = new Set(standing(judged));
  const form = standsNow(held).act;
  const all: Kept[] = [
    // A reason stands with what it was given for: the form that stands, or the withdrawing.
    ...held.acts.map((act) => ({ act, bearing: null, stands: act === form || act.did === "withdrawn" })),
    ...judged.map((one) => ({ act: one.act, bearing: one, stands: standingNow.has(one) })),
  ]
    .sort((a, b) => b.act.n - a.act.n)
    .flatMap((one) => PARTS.filter((part) => part in one.act.wrote).map((part) => ({ ...one, part })));
  // By what comes after a place, and not by what stood there, which the call may see no more.
  const place = after.value === null ? null : (JSON.parse(after.value) as readonly [number, number]);
  const placeOf = ({ act, part }: Kept) => [act.n, PARTS.indexOf(part)] as const;
  const isAfter = ([n, part]: readonly [number, number]) =>
    place === null || n < place[0] || (n === place[0] && part > place[1]);
  const left = all.filter((one) => isAfter(placeOf(one)));
  const page = left.slice(0, limitOf(args.limit, UNDERSTANDING_PAGE_MAX));
  const last = page.at(-1);
  return accept({
    items: page.map(({ act, bearing, part, stands }) => ({
      on: bearing === null ? ("hypothesis" as const) : ("bearing" as const),
      text: part,
      written: (bearing === null ? writtenOf(look, held, act, part) : whyOf(look, bearing)) as C.Written,
      by: act.by,
      at: act.at,
      stands,
    })),
    next:
      last !== undefined && page.length < left.length ? state.positionAt(list, JSON.stringify(placeOf(last))) : null,
  });
}

// ---- cutting words ----

/** Words to be removed: the rows of one act or one proposal, and the project those were made for, or `null`. */
type Cut = {
  readonly table: TableDeclaration;
  readonly key: Readonly<Record<string, string>>;
  readonly project: string | null;
  /** Whether they rest on what an AI's run had read, which may be anything in the team. */
  readonly rests?: boolean;
};
/** What an act wrote, whose words are still held. */
const cutsOfAct = (state: State, act: string, project: string | null): readonly Cut[] =>
  state
    .rows(sql`SELECT part FROM ${WORDS} WHERE owner = ${act}`)
    .map(({ part }) => ({ table: WORDS, key: { owner: act, part: String(part) }, project }));
const cutsOfProposal = (state: State, proposal: string, project: string | null): readonly Cut[] =>
  [TAKEN, OFFERED].flatMap((tables) => {
    const resting = new Set(partsResting(state, tables, proposal));
    return state.rows(sql`SELECT part FROM ${tables.words} WHERE owner = ${proposal}`).map((row) => {
      const part = String(row.part);
      return { table: tables.words, key: { owner: proposal, part }, project, rests: resting.has(part) };
    });
  });
/** The parts of a proposal that are an AI's own words, that no member made theirs, or why it was set aside. */
function partsResting(state: State, tables: ProposalTables, proposal: string): readonly string[] {
  const ai = sql`SELECT 1 FROM ${tables.proposal} WHERE proposal = ${proposal} AND machine = 1`;
  if (state.rows(ai).length === 0) return [];
  const held = state.rows(sql`SELECT part, words FROM ${tables.words} WHERE owner = ${proposal}`);
  const words = new Map(held.map((one) => [String(one.part), String(one.words)]));
  const decided = state.rows(sql`SELECT * FROM ${tables.decided} WHERE proposal = ${proposal} ORDER BY n`);
  return partsForgotten(state, decided.map(decidedIn), words);
}
const cutsOfSaid = (state: State, act: string, project: string | null): readonly Cut[] =>
  state.rows(sql`SELECT act FROM ${SAID} WHERE act = ${act}`).map(() => ({ table: SAID, key: { act }, project }));

/** Each once, wherever it was found. */
const each = (cuts: readonly Cut[]): readonly Cut[] => [
  ...new Map(cuts.map((one) => [JSON.stringify([one.table.name, one.key]), one])).values(),
];
/** The project for which all that goes was made, or `null`, by which it is said what a hold is asked of. */
function madeFor(cuts: readonly Cut[]): string | null {
  const [first] = cuts;
  return first !== undefined && cuts.every(({ project }) => project === first.project) ? first.project : null;
}
type Hold = Parameters<Parameters<typeof askHoldOf<unknown>>[2]>[0];
/** Removes words in an open transaction, each leaving a tombstone in the name of the member given, with a line for the
 *  package that keeps the holds where one stood. An answer asked of a project covers rows that name it alone, so words
 *  held under their question are put under the project first. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function cut(
  state: State,
  tx: Transaction,
  cuts: readonly Cut[],
  by: { readonly ground: ExpungeGround; readonly by: Actor; readonly over: string | null; readonly hold: Hold },
) {
  const { ground, hold, over } = by;
  let stood: boolean | null = false;
  for (const { key, table } of cuts) {
    if (over !== null && table !== SAID)
      runIn(
        tx,
        sql`UPDATE ${table} SET bundle = ${over} WHERE owner = ${key.owner ?? ""} AND part = ${key.part ?? ""}`,
      );
    const gone = expunge(tx, table, key, ground, by.by, hold);
    if (!gone.ok) {
      if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
        return refuse(gone.code);
      throw new TypeError(`understanding: removing words was refused (${gone.code})`);
    }
    stood = gone.value.hold.stands;
  }
  if (cuts.length > 0 && stood !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, over_project, ground, by_actor, at, hold) VALUES (${nextPosition(tx, "expunged")}, ${over}, ${ground.ground}, ${by.by}, ${state.instant()}, ${stood === null ? "unknown" : "in_place"})`,
    );
  return accept(true as const);
}
/** Asks the hold of the project for which all that goes was made, or of the whole team, and removes it in one
 *  transaction, with `then` as the last of it. What goes is judged before the asking, which waits, and again after;
 *  where by then it was made for another, the hold is asked anew. */
export async function removeAsking<J extends Refused<string, object>>(
  state: State,
  ctx: CallContext | null,
  as: {
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly isWholeTeam: boolean;
    /** The document whose removal this follows, where it follows one. */
    readonly follows?: Id<string>;
  },
  judge: () => { readonly ok: true; readonly value: readonly Cut[] } | J,
  then: (tx: Transaction, over: string | null, cuts: readonly Cut[]) => void,
) {
  for (;;) {
    const first = judge();
    if (!first.ok) return first;
    const over = as.isWholeTeam ? null : madeFor(first.value);
    const what =
      over === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: over as Id<string> } as const);
    const follows = as.follows === undefined ? {} : { follows: as.follows };
    // Of what a stop had left nobody is there to be asked whether it bears on a dispute: it goes as on a schedule.
    const ground = ctx === null && as.follows === undefined ? {} : { ground: as.ground.ground };
    const done = await askHoldOf(state.given.store, { over: what, ...ground, ...follows }, (hold) =>
      state.transact(ctx, (tx) => {
        const now = judge();
        if (!now.ok) return now;
        if (over !== null && madeFor(now.value) !== over) return refuse("asked_of_another");
        const gone = cut(state, tx, now.value, { ground: as.ground, by: as.by, over, hold });
        if (gone.ok) then(tx, over, now.value);
        return gone;
      }),
    );
    if (done.ok || done.code !== "asked_of_another") return done as Exclude<typeof done, Refused<"asked_of_another">>;
  }
}

// ---- what names something ----

/** Whether something was written by an instant, `null` being any time. */
const isBy = (at: unknown, until: Instant | null): boolean =>
  until === null || compareInstants(String(at) as Instant, until) <= 0;

/** The words of whatever names a thing, written until an instant: of a hypothesis, where any form of it names it; of
 *  what is judged to bear, by what it weighs; of every proposal; and what a finding decided on said that rests on it.
 *  With `isWithheld`, that nobody sees the thing any more, a hypothesis takes with it all that was said to bear on it,
 *  since nobody can name that either. Without, for a document that was expunged, what may repeat it goes too: the reason
 *  of a decision; the words of a hypothesis taken up from such a proposal as it was proposed; and all this of a finding
 *  that rests on something drawn from the document, though it names the document nowhere. */
export function cutsNaming(state: State, record: string, until: Instant | null, isWithheld: boolean): readonly Cut[] {
  const isMatter = sql`SELECT DISTINCT a.hypothesis, h.project FROM ${NAMED} n JOIN ${ACT} a ON a.act = n.owner JOIN ${HYPOTHESIS} h ON h.hypothesis = a.hypothesis WHERE n.record = ${record} AND n.role IN ('from', 'to', 'about')`;
  const acts = new Map<string, string | null>();
  for (const { hypothesis, project } of state.rows(isMatter)) {
    const own = state.rows(sql`SELECT act, did, at FROM ${ACT} WHERE hypothesis = ${String(hypothesis)}`);
    for (const { act, at, did } of own)
      if ((isWithheld || did !== "bearing") && isBy(at, until)) acts.set(String(act), textOrNull(project));
  }
  const weighing = state.rows(
    sql`SELECT DISTINCT a.act, a.at, h.project FROM ${NAMED} n JOIN ${ACT} a ON a.act = n.owner JOIN ${HYPOTHESIS} h ON h.hypothesis = a.hypothesis WHERE n.record = ${record} AND n.role IN ('weighed', 'leg')`,
  );
  for (const { act, at, project } of weighing) if (isBy(at, until)) acts.set(String(act), textOrNull(project));
  const isUnder = isWithheld ? (id: string) => id === record : restingOn(state, record);
  const behind = state
    .rows(sql`SELECT DISTINCT n.record FROM ${NAMED} n JOIN ${DECISION} d ON d.act = n.owner`)
    .map((row) => String(row.record))
    .filter(isUnder);
  const deciding = behind
    .flatMap((one) =>
      state.rows(
        sql`SELECT DISTINCT d.act, a.at, d.project FROM ${NAMED} n JOIN ${DECISION} d ON d.act = n.owner JOIN ${ACT} a ON a.act = d.act WHERE n.record = ${one}`,
      ),
    )
    .filter(({ at }) => isBy(at, until));
  const proposals = [TAKEN, OFFERED].flatMap(({ named, proposal }) =>
    state.rows(
      sql`SELECT DISTINCT p.proposal FROM ${named} n JOIN ${proposal} p ON p.proposal = n.owner WHERE n.record = ${record}`,
    ),
  );
  return each([
    ...[...acts].flatMap(([act, project]) => cutsOfAct(state, act, project)),
    ...deciding.flatMap(({ act, project }) => [
      ...cutsOfSaid(state, String(act), textOrNull(project)),
      ...(isWithheld ? [] : cutsOfAct(state, String(act), textOrNull(project))),
    ]),
    ...proposals.flatMap(({ proposal }) => {
      const { own, taken } = cutsShared(state, String(proposal));
      const theirs = taken.filter(({ at }) => !isWithheld && isBy(at, until));
      return [...own, ...theirs.flatMap(({ cuts }) => cuts)];
    }),
  ]);
}

// ---- an AI's words, once something its run had read is gone ----

/** The words of all that one run proposed from an instant on, but for what a member made theirs. */
const cutsOfRun = (state: State, by: string, from: Instant): readonly Cut[] =>
  [TAKEN, OFFERED].flatMap((tables) =>
    state
      .rows(sql`SELECT proposal FROM ${tables.proposal} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from}`)
      .flatMap(({ proposal }) => {
        const id = String(proposal);
        return partsResting(state, tables, id).map((part) => ({
          ...{ table: tables.words, key: { owner: id, part }, project: null },
        }));
      }),
  );
/** Removes them for good, by the hold's answer for the whole team, since what they rest on is another thing than what they
 *  are about. That each was proposed and decided, by whom and when stays, and what a member holds of it. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetProposedWords =
  (state: State): WordsForgetter =>
  async ({ by: proposer, from }, on) => {
    let went = false;
    const judge = () => accept(cutsOfRun(state, proposer, from));
    const done = await removeAsking<never>(state, null, { ...on, isWholeTeam: true }, judge, (_tx, _over, cuts) => {
      went = cuts.length > 0;
    });
    return done.ok ? accept(went) : done;
  };

// ---- a member's act ----

/** The words of an act that the call may name, or none. */
function cutsAsked(look: Look, asked: string): readonly Cut[] {
  const { ctx, state } = look;
  const act = actHeld(state, asked);
  if (act === null) return [];
  if (act.hypothesis === null) {
    const [side] = state.rows(sql`SELECT project FROM ${DECISION} WHERE act = ${act.act}`);
    const project = textOrNull(side?.project);
    return side === undefined || positionRefused(state, ctx, project) !== null
      ? []
      : cutsOfAct(state, act.act, project);
  }
  const held = hypothesisFor(look, act.hypothesis);
  if (held === null) return [];
  if (act.did === "bearing") {
    const legs = legsOf(look, held.question);
    const judged = judgedOn(state, legs, held.id).find((one) => one.act.act === act.act);
    if (judged === undefined || !weighedSeen(look, legs, judged)) return [];
  }
  return cutsOfAct(state, act.act, held.project);
}
/** The proposals whose very words are among those of the acts named, each taken up as it was proposed by one of them. */
const sharedWith = (state: State, acts: readonly string[]): readonly string[] =>
  acts.flatMap((act) =>
    state
      .rows(
        sql`SELECT d.proposal FROM ${DECIDED} d JOIN ${ACT} a ON a.hypothesis = d.hypothesis AND a.did = 'held' WHERE d.uptake = 'as_proposed' AND a.act = ${act}`,
      )
      .map(({ proposal }) => String(proposal)),
  );
/** Every place where a proposal's words still show: its own, and what each hypothesis said that was taken up from it as
 *  it was proposed. */
function cutsShared(state: State, proposal: string) {
  const [own] = [TAKEN, OFFERED].flatMap((tables) =>
    state.rows(sql`SELECT project FROM ${tables.proposal} WHERE proposal = ${proposal}`),
  );
  const taken = state.rows(
    sql`SELECT a.act, a.at, h.project FROM ${DECIDED} d JOIN ${ACT} a ON a.hypothesis = d.hypothesis AND a.did = 'held' JOIN ${HYPOTHESIS} h ON h.hypothesis = d.hypothesis WHERE d.uptake = 'as_proposed' AND d.proposal = ${proposal}`,
  );
  return {
    own: cutsOfProposal(state, proposal, textOrNull(own?.project)),
    taken: taken.map(({ act, at, project }) => ({
      act: String(act),
      at: String(at),
      cuts: cutsOfAct(state, String(act), textOrNull(project)).filter(({ key }) => key.part === "statement"),
    })),
  };
}
/** Of a proposal's words those that go in the act of a member who names it: all, by the hold's answer for the whole team
 *  where they rest on what an AI's run had read, and the member may be told all of them; else but those of them that they
 *  aren't told, which are left (`noteLeft`), so that neither whether they stand nor what keeps them is said. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function cutsTold({ state, ctx }: Look, seen: ProposalSeen): readonly Cut[] {
  const all = cutsOfProposal(state, seen.id, seen.project);
  if (!seen.machine || readsAllOf(state, ctx, seen)) return all.map(asRun);
  const own = seen.decided.flatMap((one) => (one.did === "set_aside" && one.by === ctx.caller ? [asideOf(one.n)] : []));
  return all.filter(({ rests, key }) => rests !== true || own.includes(key.part ?? ""));
}
/** Words that rest on what an AI's run had read are asked of the whole team, as what was made for no project is. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const asRun = (one: Cut): Cut => (one.rests === true ? { ...one, project: null } : one);

/** What of the same words the caller may see the place of, which goes in their act: not what an AI wrote beneath that no
 *  member made theirs, which is left. */
function sameWords(look: Look, acts: readonly string[], proposals: readonly string[]): readonly Cut[] {
  const shared = [...new Set([...proposals, ...sharedWith(look.state, acts)])];
  return shared.flatMap((proposal) => {
    const { own, taken } = cutsShared(look.state, proposal);
    const seen = taken.filter(({ act }) => cutsAsked(look, act).length > 0);
    const theirs = proposalFor(look, proposal) === null ? [] : own.filter(({ rests }) => rests !== true);
    return [...theirs, ...seen.flatMap(({ cuts }) => cuts)];
  });
}
/** Notes which of the proposals still show their words somewhere once a member's act removed what it could, so that they
 *  are withheld there from then on, and go. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function noteLeft(state: State, tx: Transaction, shared: Iterable<string>, ground: ExpungeGround, by: Actor): void {
  for (const proposal of new Set(shared)) {
    const { own, taken } = cutsShared(state, proposal);
    if ([...own, ...taken.flatMap(({ cuts }) => cuts)].length === 0) continue;
    const question = sql`SELECT question FROM ${TAKEN.proposal} WHERE proposal = ${proposal}`;
    runIn(
      tx,
      sql`INSERT INTO ${LEFT} (proposal, question, ground, by_actor, tried) VALUES (${proposal}, ${String(runIn(tx, question)[0]?.question)}, ${JSON.stringify(ground)}, ${by}, NULL) ON CONFLICT (proposal) DO NOTHING`,
    );
  }
}
/** Removes what is left of words expunged elsewhere, each project's own as its own hold lets, an AI's own as every
 *  hold in the team does, and none waiting for another; answers whether anything was due. */
export async function removeLeft(state: State, isDue: (tried: string | null) => boolean): Promise<boolean> {
  const due = state
    .rows(sql`SELECT * FROM ${LEFT} ORDER BY proposal`)
    .filter(({ tried }) => isDue(textOrNull(tried)))
    .slice(0, LEFT_BATCH);
  for (const row of due) {
    const proposal = String(row.proposal);
    const all = () => {
      const { own, taken } = cutsShared(state, proposal);
      return [...own.map(asRun), ...taken.flatMap(({ cuts }) => cuts)];
    };
    const as = {
      ground: JSON.parse(String(row.ground)) as ExpungeGround,
      by: String(row.by_actor) as Actor,
      isWholeTeam: false,
    };
    for (const project of new Set(all().map((one) => one.project))) {
      const judge = () => accept(all().filter((one) => one.project === project));
      await removeAsking(state, null, as, judge, () => undefined);
    }
    state.transact(null, (tx) => {
      runIn(
        tx,
        all().length === 0
          ? sql`DELETE FROM ${LEFT} WHERE proposal = ${proposal}`
          : sql`UPDATE ${LEFT} SET tried = ${state.instant()} WHERE proposal = ${proposal}`,
      );
      return accept(true);
    });
  }
  return due.length > 0;
}
const LEFT_BATCH = 20;
function cutsNamed(
  look: Look,
  { acts, proposals }: { readonly acts: readonly string[]; readonly proposals: readonly string[] },
) {
  const { state } = look;
  const missing: ReturnType<typeof fact>[] = [];
  const cuts: Cut[] = [];
  for (const act of acts) {
    const own = cutsAsked(look, act);
    if (own.length === 0) missing.push(fact("act", act));
    cuts.push(...own);
  }
  for (const proposal of proposals) {
    const seen = proposalFor(look, proposal);
    const own = seen === null ? [] : cutsTold(look, seen);
    if (own.length === 0) missing.push(fact("proposal", proposal));
    cuts.push(...own);
  }
  if (missing.length > 0) return refuse("nothing_there", { facts: missing });
  cuts.push(...sameWords(look, acts, proposals));
  return accept(each(cuts));
}
/** Why a ground says too little, or names a kind of demand that no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, ground: ExpungeGround) {
  const named = ground.ground === "court_order" ? [ground.order] : [];
  if (ground.ground === "lawful_demand") named.push(ground.demandKind, ground.demand);
  if (named.some((one) => one.trim() === "")) return "ground_incomplete" as const;
  const isUnlisted = ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind);
  return isUnlisted ? ("demand_kind_unlisted" as const) : null;
}

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeFromHypotheses>) {
  const { what } = args;
  const ground = args.ground as ExpungeGround;
  const isPurge = "purged" in what;
  /** Whatever is named, the ground and the reason are judged, and before anything is told of it. */
  const judge = () => {
    const refused = actRefused(state, ctx) ?? groundRefused(state, ground);
    if (refused !== null) return refuse(refused);
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    if (beginsWithAddress(args.reason)) return refuse("text_malformed", { facts: [fieldFact("reason")] });
    const reason = textJudged(args.reason, TEXT_MAX.reason, "reason");
    if (!reason.ok) return reason;
    if (!isPurge) return cutsNamed(new Look(state, ctx), what);
    // canon:arfayn — Purging one record item leaves its observations, withheld from every member
    return accept(isNamedPurged(state, what.purged) ? cutsNaming(state, what.purged, null, true) : []);
  };
  // Of something purged the hold is asked of the whole team, whatever project the words were written in.
  const done = await removeAsking(
    state,
    ctx,
    { ground, by: ctx.caller, isWholeTeam: isPurge },
    judge,
    (tx, over, cuts) => {
      if (cuts.length === 0) return;
      const kept = [over, JSON.stringify(ground), args.reason.trim(), ctx.caller, state.instant()] as const;
      if ("acts" in what) noteLeft(state, tx, [...what.proposals, ...sharedWith(state, what.acts)], ground, ctx.caller);
      runIn(
        tx,
        sql`INSERT INTO ${EXPUNGED} (project, ground, reason, by_actor, at) VALUES (${kept[0]}, ${kept[1]}, ${kept[2]}, ${kept[3]}, ${kept[4]})`,
      );
    },
  );
  if (!isPurge) {
    if (!done.ok) return done;
    // What is left where the caller doesn't see it goes at once, or, where a hold there keeps it, by the consumer.
    await removeLeft(state, (tried) => tried === null);
    await arm(state.given.scheduler);
    return accept({ expunged: true as const });
  }
  // Neither a hold nor that there was nothing is told of something purged.
  if (done.ok || done.code === "hold_in_place" || done.code === "hold_unknown")
    return accept({ expunged: "not_said" as const });
  return done;
}
/** Whether an id is that of something named here, or once named, that was purged. */
function isNamedPurged(state: State, id: string): boolean {
  const held = [NAMED, OFFERED.named].flatMap((table) =>
    state.rows(sql`SELECT held, limited FROM ${table} WHERE record = ${id} AND held IN ('bundle', 'piece') LIMIT 1`),
  );
  return held.length > 0 && (held.some(({ limited }) => limited === '"purged"') || isPurged(state, id));
}
