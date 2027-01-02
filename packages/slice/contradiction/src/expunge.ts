// Removing for good what may not be held: words written on a candidate, by a member's act, leaving what was done, by
// whom and when; and all that a document or an observation expunged leaves here, once it is heard of.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  type GroundIncomplete,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { listToHandBack } from "./acting.ts";
import {
  type Act,
  type Candidate,
  candidateHeld,
  candidatesOn,
  isOfAside,
  seesRecommendation,
  seesWhole,
} from "./candidate.ts";
import { type Clearing, clear, keepHold } from "./clearing.ts";
import { actsTold, tellingTo } from "./free-words.ts";
import { wentOf } from "./given-way.ts";
import { noteLost } from "./gone.ts";
import { candidateId, drawn } from "./ids.ts";
import { DAY_MS, FEED_MOST, TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, textRead } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { actRefused, ContradictionState, runIn } from "./state.ts";
import { keepStood } from "./stood.ts";
import {
  ACT,
  ASKED_WORDS,
  ASKING,
  EVIDENCE,
  EXCHANGE_GONE,
  GONE,
  GONE_WHY,
  OF_ONE,
  REASONS,
  RECOMMENDATION,
  RESPONSE,
  RESPONSE_WORDS,
  STOOD,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import { leftOf, takeOut } from "./taking-out.ts";
import { idOf, json, limitOf, textOrNull } from "./values.ts";
import { lookAgain, openToAll, tell, writeAct } from "./write.ts";

type GroundRefused = GroundIncomplete | C.DemandKindUnlisted;
/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ContradictionState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

// ---- a member's act ----

/** What an act was done through or on, by which it is seen: an expunging of its words is seen by the same. */
type Through = Pick<Act, "question" | "recommendation"> & { readonly aside: boolean; readonly raised: boolean };
const OPEN: Through = { question: null, recommendation: null, aside: false, raised: false };
/** Of why a candidate was raised: a machine's own words are told to fewer than see the candidate. */
const raisedBy = ({ machine }: Candidate): Through => ({ ...OPEN, raised: machine });
/** One project's own words to the others: as it asked, or in a response of an id. */
type Exchange = { readonly project: string; readonly response: string | null };
/** Words to go, and through what they were written; `null` for one project's own exchange, which is then named. */
type Going = { readonly table: TableDeclaration; readonly key: Row } & (
  | { readonly through: Through; readonly exchange?: undefined }
  | { readonly through: null; readonly exchange: Exchange }
);

/** The project whose own exchange the words named are of, or `null`. */
const projectOf = (words: C.ExpungedWords): string | null =>
  "asked" in words ? words.asked.project : "response" in words ? words.response.project : null;
/** What a litigation hold is asked of: the project, where every word named is one project's own; else the whole team. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function askedOver(words: readonly C.ExpungedWords[]): HoldAsking["over"] {
  const [project = null, ...others] = new Set(words.map(projectOf));
  return project !== null && others.length === 0 ? { form: "bundle", bundle: idOf(project) } : { form: "whole" };
}

/** Why a project's own words were expunged, where they are gone: what is left of them to expunge. */
function whyOf(state: ContradictionState, candidate: string, exchange: Exchange): Going | null {
  const row = state.row(
    sql`SELECT g.went FROM ${EXCHANGE_GONE} g JOIN ${GONE_WHY} w ON w.went = g.went WHERE g.candidate = ${candidate} AND g.project = ${exchange.project} AND g.response IS ${exchange.response} ORDER BY g.n DESC`,
  );
  return row === null ? null : { table: GONE_WHY, key: { went: String(row.went), candidate }, through: null, exchange };
}
/** Keeps that a project's own words went, by whom and why, which that project's members alone are told. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function noteExchange(
  state: ContradictionState,
  tx: Transaction,
  { candidate, by, reason }: { readonly candidate: string; readonly by: Actor; readonly reason: string },
  { project, response }: Exchange,
): void {
  const went = drawn(state.given.randomness);
  runIn(
    tx,
    sql`INSERT INTO ${EXCHANGE_GONE} (went, candidate, project, response, by_actor, at) VALUES (${went}, ${candidate}, ${project}, ${response}, ${by}, ${state.instant()})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${GONE_WHY} (went, candidate, project, words) VALUES (${went}, ${candidate}, ${project}, ${reason})`,
  );
}

/** The row of words one thing named holds, `null` where it holds none or the call may not see it. */
function rowOf(eyes: Eyes, one: Candidate, isSeen: boolean, words: C.ExpungedWords): Going | null {
  const { state } = eyes;
  const { id: candidate } = one;
  if ("asked" in words || "response" in words) {
    // A project's own words are its members' to remove, who need see nothing of the other side.
    const { project } = "asked" in words ? words.asked : words.response;
    if (!eyes.takesPart(project)) return null;
    if ("asked" in words) {
      const exchange = { project, response: null };
      const held = sql`SELECT 1 AS held FROM ${ASKED_WORDS} WHERE candidate = ${candidate} AND project = ${project}`;
      return state.row(held) === null
        ? whyOf(state, candidate, exchange)
        : { table: ASKED_WORDS, key: { candidate, project }, through: null, exchange };
    }
    const row = state.row(
      sql`SELECT r.response, w.words FROM ${RESPONSE} r LEFT JOIN ${RESPONSE_WORDS} w ON w.response = r.response WHERE r.candidate = ${candidate} AND r.project = ${project} AND r.at = ${words.response.at}`,
    );
    if (row === null) return null;
    const exchange = { project, response: String(row.response) };
    return row.words === null
      ? whyOf(state, candidate, exchange)
      : { table: RESPONSE_WORDS, key: { response: exchange.response, candidate }, through: null, exchange };
  }
  if (!isSeen) return null;
  if ("recommendation" in words) {
    const proposal = words.recommendation;
    const held = state.row(
      sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.proposal = ${proposal} AND r.candidate = ${candidate}`,
    );
    if (held === null || !seesRecommendation(eyes, held)) return null;
    // What went with a letter's old file is there for nobody, though a hold may keep its row.
    if (Number(held.machine) === 1 && wentOf(state, candidate, String(held.at), proposal)) return null;
    // Nor are words that the call isn't told, or that the machine never gave: neither is told from the other.
    const made = { by: String(held.by_actor), machine: Number(held.machine) === 1, at: String(held.at) as Instant };
    const { respects } = tellingTo(eyes).recommended(made, json(held.reasons), null);
    if (respects.every(({ reason }) => reason === "")) return null;
    const through = { ...OPEN, recommendation: String(held.proposal) as WorkProposalId };
    return { table: REASONS, key: { proposal, candidate }, through };
  }
  const isRaising = "raised" in words || words.act === sha256(candidate);
  if (isRaising && !tellingTo(eyes).why(one)) return null;
  const act = isRaising ? candidate : "act" in words ? words.act : "";
  // Words that the call isn't told, as why another member set a recommendation aside may be, are none to it.
  const done = isRaising ? undefined : actsTold(eyes, one).find((each) => each.act === act && each.isWordTold);
  const through = isRaising
    ? raisedBy(one)
    : done && { ...OPEN, ...done, aside: isOfAside(done), raised: done.said.ofRaised === true };
  const row = state.row(sql`SELECT 1 AS held FROM ${WORDS} WHERE act = ${act} AND candidate = ${candidate}`);
  return through === undefined || row === null ? null : { table: WORDS, key: { act, candidate }, through };
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: ContradictionState,
  ctx: CallContext,
  args: {
    readonly candidate: string;
    readonly words: readonly C.ExpungedWords[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly candidate: C.CandidateId },
  | ArgumentsMalformed
  | "not_a_session"
  | "capability_missing"
  | C.CandidateUnknown
  | C.NothingThere
  | GroundRefused
  | HoldInPlace
  | HoldUnknown
  | C.TextMalformed
> {
  type Fit = { readonly one: Candidate; readonly going: readonly Going[]; readonly reason: string };
  const judge = (): Judged<
    Fit,
    "not_a_session" | "capability_missing" | C.CandidateUnknown | C.NothingThere | GroundRefused | C.TextMalformed
  > => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const eyes = new Eyes(state, ctx);
    const id = candidateId(args.candidate);
    const one = id === null ? null : candidateHeld(state, id);
    const isOwn = args.words.every((words) => {
      const project = projectOf(words);
      return project !== null && eyes.takesPart(project) && one !== null && hasExchange(state, one.id, project);
    });
    // A judgment of no conflict is named by its own id, which no other act answers to.
    const isSeen = one !== null && seesWhole(eyes, one);
    if (one === null || !(isSeen || isOwn)) return refuse("candidate_unknown");
    const found = args.words.map((words) => rowOf(eyes, one, isSeen, words));
    const absent = args.words.filter((_, i) => found[i] === null);
    if (absent.length > 0)
      return refuse("nothing_there", { facts: absent.map((words) => ({ name: "words", value: nameOf(words) })) });
    const ground = groundRefused(state, args.ground);
    if (ground !== null) return refuse(ground);
    const reason = textRead("reason", args.reason, TEXT_MAX.reason);
    if (!reason.ok) return reason;
    return accept({ one, going: found.filter((row): row is Going => row !== null), reason: reason.value });
  };
  const first = judge();
  if (!first.ok) return first;
  return askHoldOf(state.given.store, { over: askedOver(args.words), ground: args.ground.ground }, (hold) =>
    state.transact(ctx, (tx): Awaited<ReturnType<typeof expungeRun>> => {
      const again = judge();
      if (!again.ok) return again;
      const { one, going, reason } = again.value;
      const clearing = { tx, by: ctx.caller, ground: args.ground, hold };
      const alike = sameWords(state, one, going);
      for (const { table, key } of [...going, ...alike]) {
        const cleared = clear(clearing, table, key);
        if (!cleared.ok) return cleared;
      }
      const isNamed = new Set(going.map(({ through }) => throughKey(through)));
      const all = new Map([...going, ...alike].map(({ through }) => [throughKey(through), through]));
      // Of a project's own exchange nothing is said to anybody else, so it is no act on the candidate.
      all.delete(throughKey(null));
      const exchanges = going.flatMap(({ exchange }) => exchange ?? []);
      for (const exchange of new Map(exchanges.map((each) => [JSON.stringify(each), each])).values())
        noteExchange(state, tx, { candidate: one.id, by: ctx.caller, reason }, exchange);
      // One act for each question or recommendation words went from, seen by whom those were. Why is said where the
      // member named the words, since it may speak of what those who see only the others may not see.
      for (const [key, through] of all)
        writeAct(state, tx, ctx, one.id, {
          did: "expunged",
          question: through?.question ?? null,
          recommendation: through?.recommendation ?? null,
          ...(through?.aside === true ? { said: { ofAside: true } } : {}),
          ...(through?.raised === true ? { said: { ofRaised: true } } : {}),
          wrote: { words: isNamed.has(key) ? reason : null },
        });
      if (all.size > 0) openToAll(tx, one);
      else tell(state, tx, one.id);
      keepHold(state, tx, clearing, one.id);
      return accept({ candidate: one.id });
    }),
  );
}
const hasExchange = (state: ContradictionState, candidate: string, project: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${RESPONSE} WHERE candidate = ${candidate} AND project = ${project} UNION SELECT 1 FROM ${ASKING} WHERE candidate = ${candidate} AND project = ${project}`,
  ) !== null;
const throughKey = (through: Through | null): string =>
  JSON.stringify(through === null ? null : [through.question, through.recommendation, through.aside, through.raised]);

/** The same words as those that go, wherever another act on the candidate wrote them, as its own words or beside a
 *  side: each goes too, and the rest of what that act wrote stays. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function sameWords(state: ContradictionState, one: Candidate, going: readonly Going[]): readonly Going[] {
  const { id: candidate } = one;
  const texts = going.flatMap(({ table, key }): readonly string[] => {
    if (table === WORDS)
      return state.rows(sql`SELECT words FROM ${WORDS} WHERE act = ${key.act ?? null}`).map((row) => String(row.words));
    if (table !== REASONS) return [];
    const row = state.row(sql`SELECT reasons FROM ${REASONS} WHERE proposal = ${key.proposal ?? null}`);
    return json<C.RecommendationShown["respects"]>(row?.reasons ?? "[]").map(({ reason }) => reason);
  });
  const named = new Set(going.map(({ key }) => key.act));
  return state
    .rows(
      sql`SELECT w.act, w.beside, a.question, a.recommendation, a.did, a.said FROM ${WORDS} w LEFT JOIN ${ACT} a ON a.act = w.act WHERE w.candidate = ${candidate} AND w.words <> '' AND w.words IN (SELECT value FROM json_each(${JSON.stringify(texts)})) ORDER BY w.act, w.beside`,
    )
    .filter(({ act }) => !named.has(act))
    .map(({ act = null, beside = null, question, recommendation, did, said }) => {
      const its: Act["said"] = said == null ? {} : json(said);
      return {
        table: WORDS,
        key: { act, candidate, beside },
        through: {
          question: textOrNull(question),
          recommendation: textOrNull(recommendation),
          raised: (act === candidate && one.machine) || its.ofRaised === true,
          aside: did !== null && isOfAside({ did: String(did) as Act["did"], said: its }),
        },
      };
    });
}
/** What some words were asked for by, as a refusal names them. */
function nameOf(words: C.ExpungedWords): string {
  if ("raised" in words) return "raised";
  if ("act" in words) return words.act;
  if ("recommendation" in words) return words.recommendation;
  return "asked" in words ? words.asked.project : words.response.at;
}

// ---- a document or an observation that goes ----

/** Notes that a document or an observation was expunged, of which something may be left here; and lists the questions of
 *  the conflicts on it, before what is left goes. This package lives in another scope
 *  than the act that removed it, so it hears of it afterwards; nobody is answered any of it meanwhile, since a candidate
 *  is answered only where both its sides are there to be seen. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function noteGone(
  state: ContradictionState,
  tx: Transaction,
  { thing, ground, by }: { readonly thing: Id<string>; readonly ground: ExpungeGround; readonly by: Actor },
): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${GONE} (document, ground, by_actor, due) VALUES (${thing}, ${JSON.stringify(ground)}, ${by}, ${state.now()})`,
  );
  for (const candidate of candidatesOn(state, thing)) {
    listToHandBack(tx, candidate, state.instant());
    noteLost(state, tx, candidate, "waits");
  }
}

/** When what the next one left is to be removed, in milliseconds since the epoch; `null` where none waits. */
export function goneDue(state: ContradictionState): number | null {
  const due = state.row(sql`SELECT min(due) AS due FROM ${GONE}`)?.due;
  return due == null ? null : Number(due);
}

/** Removes what one thing expunged leaves here, on its ground and in its member's name, the way that it went; or, where
 *  that is refused, as where a hold stands and nothing keeps locked copies, asks again a day later. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function forgetOne(state: ContradictionState, ctx: CallContext): Promise<boolean> {
  const row = state.row(sql`SELECT * FROM ${GONE} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const document = String(row.document);
  const ground = json<ExpungeGround>(row.ground);
  // It goes the way that the document went, and waits for nothing.
  const asking = { over: { form: "whole" }, ground: ground.ground, follows: document as Id<string> } as const;
  const removed = await askHoldOf(state.given.store, asking, (hold) =>
    state.transact(ctx, (tx) => forget(state, { tx, by: String(row.by_actor) as Actor, ground, hold }, document)),
  );
  if (removed.ok) return true;
  const again = state.now() + DAY_MS;
  state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${GONE} SET due = ${again} WHERE document = ${document}`));
  return true;
}
function forget(
  state: ContradictionState,
  clearing: Clearing,
  document: string,
): Judged<true, HoldInPlace | HoldUnknown | GroundIncomplete> {
  const { tx } = clearing;
  for (const candidate of candidatesOn(state, document)) {
    noteLost(state, tx, candidate, "removed");
    keepStood(state, tx, candidate);
    for (const table of OF_ONE) {
      const cleared = clear(clearing, table, { candidate });
      if (!cleared.ok) return cleared;
    }
    keepHold(state, tx, clearing, candidate);
  }
  // So does what a conflict that went with another document left on a side in this one.
  const stood = clear(clearing, STOOD, { goes_with: document });
  if (!stood.ok) return stood;
  // What it showed of a difference elsewhere goes too, and that difference is only explained again.
  const showed = runIn(tx, sql`SELECT DISTINCT candidate FROM ${EVIDENCE} WHERE named = ${document}`);
  const cleared = showed.length === 0 ? accept(true) : clear(clearing, EVIDENCE, { named: document });
  if (!cleared.ok) return cleared;
  // So does a fact it stated of a side that is in another document, and what the machine wrote by it.
  const beside = leftOf(state, { document: idOf(document), until: state.instant() });
  if (beside.length > 0 && clearing.ground.ground === "confidential" && clearing.hold.stands !== false)
    return refuse(clearing.hold.stands === null ? "hold_unknown" : "hold_in_place");
  for (const left of beside) takeOut(state, clearing, idOf(document), left);
  lookAgain(
    Eyes.whole(state),
    tx,
    [...showed, ...beside].map((row) => String(row.candidate)),
  );
  for (const { candidate } of showed) keepHold(state, tx, clearing, String(candidate));
  runIn(tx, sql`DELETE FROM ${GONE} WHERE document = ${document}`);
  return accept(true);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function contradictionsExpungedUnderHold(
  contradictions: C.Contradictions,
  after: C.ContradictionPosition | null,
  limit: number,
) {
  const rows = ContradictionState.of(contradictions).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.ContradictionPosition,
    candidate: String(row.candidate) as C.CandidateId,
    over: textOrNull<Id<string>>(row.over),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
