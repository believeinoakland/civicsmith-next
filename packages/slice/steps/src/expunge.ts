// Removing for good the words a step or a proposal may not hold, wherever they show, and leaving what was done, by whom
// and when.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, actedOn, type Barred } from "./acting.ts";
import { handOver } from "./consumers.ts";
import { toldTo } from "./costs.ts";
import { lookShown } from "./finds.ts";
import { isWordTold, readsAllOf, restOf } from "./free-words.ts";
import { FEED_MOST, STEP_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { type Proposal, proposalOf, proposalSeen } from "./proposals.ts";
import { actShown } from "./reading.ts";
import { Eyes } from "./sight.ts";
import { actRefused, nextPosition, runIn, StepsState } from "./state.ts";
import type { Step } from "./step.ts";
import { ACT, LOOK, MESSAGE, MESSAGE_WORDS, PROPOSAL, PROPOSAL_WORDS, UNDER_HOLD, WORDS } from "./tables.ts";
import { idOf, limitOf, textOf, textOrNull } from "./values.ts";
import { asMember, keepAct } from "./write.ts";

type GroundRefused = "ground_incomplete" | C.DemandKindUnlisted;
type Held = GroundRefused | HoldInPlace | HoldUnknown;

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: StepsState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Clearing = {
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** Removes one row, its tombstone in its place; one that is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function clear(
  { tx, by, ground, hold }: Clearing,
  table: TableDeclaration,
  key: Row,
): Judged<true, HoldInPlace | HoldUnknown> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  if (left.code === "hold_in_place" || left.code === "hold_unknown") return refuse(left.code);
  throw new TypeError(`steps: an expunging was refused (${left.code})`);
}

/** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function keepHold(
  state: StepsState,
  tx: Transaction,
  by: Actor,
  { step, bundle }: { readonly step: string | null; readonly bundle: string | null },
  { ground }: ExpungeGround,
  { stands }: HoldAnswer,
): void {
  if (stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, step, bundle, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${step}, ${bundle}, ${ground}, ${by}, ${state.instant()}, ${stands === null ? "unknown" : "in_place"})`,
  );
}

/** What is to go: rows of the step's own words, the looks among them, and owners' messages. */
type Going = {
  readonly words: readonly string[];
  readonly looks: readonly string[];
  readonly messages: readonly string[];
};

/** Hands over again each look of a step that was offered to the log and whose answer was not kept: the log may have it,
 *  and it is the log's once it answers, never in both. */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function settleOffered(state: StepsState, ctx: CallContext, step: string): void {
  for (const offered of state.rows(sql`SELECT * FROM ${LOOK} WHERE step = ${step} AND handing = 1`))
    handOver(state, ctx, offered);
}

/** Reads what is named against what the member may see, or says which of it holds no words for them. A message is theirs
 *  to name while they may read it, and always where they wrote it. */
async function goingOf(eyes: Eyes, step: Step, what: readonly string[]): Promise<Judged<Going, C.NothingThere>> {
  const { state } = eyes;
  const mine = state.rows(sql`SELECT * FROM ${MESSAGE} WHERE step = ${step.id} AND by_actor = ${eyes.ctx.caller}`);
  const messages = new Set([...(toldTo(eyes, step.id)?.messages ?? []), ...mine].map((row) => String(row.message)));
  const going = { words: [] as string[], looks: [] as string[], messages: [] as string[] };
  const absent: string[] = [];
  const isHeld = (act: string): boolean =>
    state.row(sql`SELECT 1 AS held FROM ${WORDS} WHERE act = ${act} AND step = ${step.id}`) !== null;
  for (const name of new Set(what)) {
    const act = state.row(sql`SELECT * FROM ${ACT} WHERE act = ${name} AND step = ${step.id}`);
    const look = state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${name} AND step = ${step.id} AND logged IS NULL`);
    if (messages.has(name)) {
      const held = state.row(sql`SELECT 1 AS held FROM ${MESSAGE_WORDS} WHERE message = ${name}`);
      (held === null ? absent : going.messages).push(name);
    } else if (look !== null && (await lookShown(eyes, look)) !== null) {
      const note = String(look.act);
      const held = [name, note].filter(isHeld);
      if (held.length === 0) absent.push(name);
      else going.looks.push(name);
      going.words.push(...held);
    } else if (act !== null && isHeld(name) && (await actShown(eyes, act)) !== null) going.words.push(name);
    else absent.push(name);
  }
  return absent.length > 0 ? refuseOf("nothing_there", absent) : accept(going);
}

/** The acts on a step that wrote the same words as those named, which go with them, and the proposals the words came
 *  from; with those that lost their work so before, of which a hold kept what the AI wrote beneath (`leave`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function wherever(state: StepsState, step: string, words: readonly string[]) {
  const named = JSON.stringify(words);
  const texts = sql`SELECT DISTINCT o.act FROM ${WORDS} o JOIN ${WORDS} g ON g.words = o.words WHERE g.act IN (SELECT value FROM json_each(${named})) AND o.step = ${step}`;
  const acts = state.rows(texts).map((row) => String(row.act));
  const proposals = state.rows(
    sql`SELECT p.*, w.work, w.why, w.reason FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.became = ${step} AND p.propose = 'step' AND (p.gone = 1 OR w.work IN (SELECT words FROM ${WORDS} WHERE act IN (SELECT value FROM json_each(${named}))))`,
  );
  return {
    acts,
    proposals: proposals.filter((row) => row.gone !== 1).map(proposalOf),
    left: proposals.filter((row) => row.gone === 1).map((row) => String(row.proposal)),
  };
}
/** Takes a proposal's words, but for what an AI wrote beneath the step's own, which is kept where nobody is shown it. Why
 *  the member had set it aside themselves is their own, and goes. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function leave(clearing: Clearing, one: Proposal, bundle: string | null): Judged<true, HoldInPlace | HoldUnknown> {
  const rest = restOf(one.asideBy?.by === clearing.by ? { ...one, reason: null } : one);
  const cleared = clear(clearing, PROPOSAL_WORDS, { proposal: one.proposal });
  if (cleared.ok && rest !== null)
    runIn(
      clearing.tx,
      sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, bundle, work, why, reason) VALUES (${one.proposal}, ${bundle}, NULL, ${rest.why}, ${rest.reason})`,
    );
  return cleared;
}

/** Keeps in the history that words went, with the acts named, by which it is told only to who may see each of them. One
 *  that concerns one question alone goes with it. The words of a message are none of the history's, nor is why they
 *  went, so a reason given for both is not kept. */
// canon:m3nb22 — A count is a disclosure
function keepExpunging(
  state: StepsState,
  tx: Transaction,
  ctx: CallContext,
  step: Step,
  words: readonly string[],
  reason: string | null,
): void {
  // A look's own words are under the look, which its act tells of.
  const acts = runIn(
    tx,
    sql`SELECT act, question FROM ${ACT} WHERE step = ${step.id} AND act IN (SELECT coalesce(l.act, w.value) FROM json_each(${JSON.stringify(words)}) w LEFT JOIN ${LOOK} l ON l.look = w.value) ORDER BY n`,
  );
  const [question = null, ...others] = new Set(
    acts.flatMap((row) => (row.question === null ? [] : [idOf(row.question)])),
  );
  keepAct(state, tx, step, {
    did: "expunged",
    doing: asMember(ctx),
    question: others.length === 0 ? question : null,
    wrote: reason,
    said: { went: acts.map((row) => String(row.act)) },
  });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: StepsState,
  ctx: CallContext,
  args: {
    readonly step: string;
    readonly what: readonly string[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<{ readonly expunged: true }, ActRefused | C.NothingThere | Held | C.TextMalformed> {
  const first = actedOn(new Eyes(state, ctx), args.step);
  if (!first.ok) return first;
  const { ground, what } = args;
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  const reason = textOf(args.reason, STEP_TEXT_MAX.note);
  if (reason === null) return refuse("text_malformed");
  settleOffered(state, ctx, first.value.id);
  const read = await goingOf(new Eyes(state, ctx), first.value, what);
  if (!read.ok) return read;
  const { bundle, id } = first.value;
  type Done = Judged<{ readonly expunged: true }, Barred | C.NothingThere | Held>;
  /** Removes it by the hold's answer; `stays` where that is for the step alone, so that what an AI wrote beneath is kept. */
  const removing = (stays: boolean) => (hold: HoldAnswer) => {
    settleOffered(state, ctx, id);
    return state.transact(ctx, (tx): Done => {
      const again = actedOn(new Eyes(state, ctx), args.step);
      if (!again.ok) return again;
      const { words, looks, messages } = read.value;
      // The log took it while the hold was asked: its words are there now.
      const taken = looks.filter(
        (look) => state.row(sql`SELECT 1 AS held FROM ${LOOK} WHERE look = ${look} AND logged IS NOT NULL`) !== null,
      );
      if (taken.length > 0) return refuseOf("nothing_there", taken);
      const { acts, proposals, left } = wherever(state, id, words);
      const clearing = { tx, by: ctx.caller, ground, hold };
      for (const [table, column, keys] of [
        [WORDS, "act", [...new Set([...words, ...acts])]],
        [MESSAGE_WORDS, "message", messages],
        [PROPOSAL_WORDS, "proposal", stays ? [] : left],
      ] as const)
        for (const key of keys) {
          const cleared = clear(clearing, table, { [column]: key });
          if (!cleared.ok) return cleared;
        }
      for (const one of proposals) {
        const cleared = stays
          ? leave(clearing, one, bundle)
          : clear(clearing, PROPOSAL_WORDS, { proposal: one.proposal });
        if (!cleared.ok) return cleared;
        runIn(tx, sql`UPDATE ${PROPOSAL} SET gone = 1 WHERE proposal = ${one.proposal}`);
      }
      for (const look of looks) runIn(tx, sql`UPDATE ${LOOK} SET gone = 1, due = NULL WHERE look = ${look}`);
      if (words.length > 0) keepExpunging(state, tx, ctx, first.value, words, messages.length === 0 ? reason : null);
      keepHold(state, tx, ctx.caller, { step: id, bundle: hold.over.form === "whole" ? null : bundle }, ground, hold);
      return accept({ expunged: true });
    });
  };
  // What an AI wrote beneath the step's words may rest on anything that its run had read, so the whole team is asked, which
  // covers the step too. Where a hold keeps it as confidential, a member who is told it is refused, and for any other the
  // step's own words go by the step's own hold, and nothing says that the rest stays.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const { proposals, left } = wherever(state, id, read.value.words);
  const isConfidential = ground.ground === "confidential";
  if (bundle === null || left.length > 0 || proposals.some((one) => restOf(one) !== null)) {
    const isKept = ({ stands }: HoldAnswer) => isConfidential && stands !== false;
    // One that names what the member may not see is as one not there, so nothing says that it bars the act.
    const isTold = () =>
      wherever(state, id, read.value.words).proposals.some(
        (one) =>
          restOf(one) !== null &&
          readsAllOf(state, ctx, one) &&
          proposalSeen(new Eyes(state, ctx), one.proposal) !== null,
      );
    const about = bundle === null ? [] : [bundle as Id<string>];
    const asking = { over: { form: "whole" }, ground: ground.ground, about } as const;
    const done = await askHoldOf(state.given.store, asking, (hold): Done | null => {
      if (!isKept(hold)) return removing(false)(hold);
      if (bundle !== null && !isTold()) return null;
      return hold.stands === null ? unknown(bundle) : refuse("hold_in_place");
    });
    if (done !== null) return done;
  }
  const over = { form: "bundle", bundle: bundle as Id<string> } as const;
  const done = await askHoldOf(state.given.store, { over, ground: ground.ground }, removing(isConfidential));
  return done.ok || done.code !== "hold_unknown" ? done : unknown(bundle);
}
/** That no hold could be told, with what it was asked over: a member's answer whether it bears on a dispute goes by that. */
const unknown = (bundle: string | null) =>
  refuse("hold_unknown", bundle === null ? {} : { items: [bundle as Id<string>] });

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeProposalRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly proposal: string; readonly ground: ExpungeGround; readonly reason: string },
): Answer<
  { readonly expunged: true },
  "not_a_session" | "capability_missing" | C.NothingThere | Held | C.TextMalformed
> {
  const { proposal, ground } = args;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  // One of which no word is told, as that a question refer to a step without why, is held whole by who may be told it.
  const absent = () => {
    const seen = proposalSeen(new Eyes(state, ctx), proposal);
    return seen === null || !isWordTold(seen.told);
  };
  if (absent()) return refuseOf("nothing_there", [proposal]);
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  // Why is not kept: no read would show it, so nobody could take it away again.
  if (textOf(args.reason, STEP_TEXT_MAX.note) === null) return refuse("text_malformed");
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Judged<{ readonly expunged: true }, C.NothingThere | HoldInPlace | HoldUnknown> => {
      if (absent()) return refuseOf("nothing_there", [proposal]);
      const cleared = clear({ tx, by: ctx.caller, ground, hold }, PROPOSAL_WORDS, { proposal });
      if (!cleared.ok) return cleared;
      runIn(tx, sql`UPDATE ${PROPOSAL} SET gone = 1 WHERE proposal = ${proposal}`);
      keepHold(state, tx, ctx.caller, { step: null, bundle: null }, ground, hold);
      return accept({ expunged: true });
    }),
  );
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function stepsExpungedUnderHold(steps: C.Steps, after: C.StepPosition | null, limit: number) {
  const rows = StepsState.of(steps).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.StepPosition,
    step: textOrNull<C.StepId>(row.step),
    over: textOrNull<Id<string>>(row.bundle),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
