// Removing for good what a question may not hold: what is named where it stands, and with it every earlier state of the
// question, which only the record's history and this package's own still have.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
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
import type { Uptake } from "@civicsmith/kernel-work";
import type { BasisVersion, Leg } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, actedOn, hasMoved, type Judged } from "./acting.ts";
import { FEED_MOST, TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { legKey, legOf, type Question, seenAs, versionOf } from "./question.ts";
import { surfacedTold } from "./reads.ts";
import { Eyes, startedBy } from "./sight.ts";
import { add, InquiryState, nextPosition, runIn } from "./state.ts";
import { ACT, CHANGED, PAIRING, REMINDER, SUGGESTED_IN, SUGGESTION, SURFACED, UNDER_HOLD, WAIT } from "./tables.ts";
import { idOf, json, limitOf, lineOf, plain } from "./values.ts";
import { asQuestion, goneKey } from "./versions.ts";
import { keepAct, tell, writeQuestion } from "./write.ts";

type Codes =
  | C.QuestionMoved
  | C.NothingThere
  | C.ChangedFirst
  | C.VersionConcludedOn
  | "ground_incomplete"
  | C.DemandKindUnlisted
  | "hold_in_place"
  | "hold_unknown"
  | C.TextMalformed;

/** What is to go, read against what the question holds. */
type Going = {
  readonly versions: readonly string[];
  readonly suggestions: readonly string[];
  readonly waits: readonly string[];
  readonly why: boolean;
  readonly words: string | null;
  readonly notes: readonly string[];
  readonly grounds: readonly string[];
};

/** Reads what is named, or says which of it the question does not hold for this caller. */
function goingOf(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  places: readonly C.ExpungedPlace[],
): Judged<Going, C.NothingThere | C.ChangedFirst | C.VersionConcludedOn | C.TextMalformed> {
  const versions = new Set<string>();
  const suggestions = new Set<string>();
  const waits = new Set<string>();
  const notes = new Set<string>();
  const grounds = new Set<string>();
  const absent: string[] = [];
  let words: string | null = null;
  let why = false;
  const { extras, live, id } = question;
  const eyes = new Eyes(state, ctx);
  const event = startedBy(state, id);
  const isSeen = (leg: Leg): boolean => eyes.seesTarget(leg.target, event(null, legKey(leg)));
  for (const place of places) {
    if (["words", "note", "ground"].includes(place.at) && question.state !== "divided") return refuse("changed_first");
    switch (place.at) {
      case "version":
        if (versionOf(question, place.version) !== null) {
          if (question.state === "concluded" && extras.conclusion?.version === place.version)
            return refuse("version_concluded_on");
          versions.add(place.version);
        } else if (asQuestion(state, ctx, question, place.version) !== null) suggestions.add(place.version);
        else absent.push(place.version);
        break;
      case "wait":
        if (state.row(sql`SELECT 1 AS held FROM ${WAIT} WHERE question = ${id} AND wait = ${place.wait}`) === null)
          absent.push(place.wait);
        else waits.add(place.wait);
        break;
      case "surfaced_why":
        if (surfacedTold(state, ctx, id).why === null) absent.push(id);
        why = true;
        break;
      case "words": {
        words = lineOf(place.instead, TEXT_MAX.question);
        if (words === null) return refuse("text_malformed");
        break;
      }
      case "note": {
        const leg = legOf(live, place.leg);
        if (leg === null || leg.note === null || !isSeen(leg)) absent.push(place.leg);
        notes.add(place.leg);
        break;
      }
      case "ground":
        if (
          !live.grounds.some((one) => one.label === place.label && one.statement !== null) ||
          !live.legs.some((leg) => leg.ground === place.label && isSeen(leg))
        )
          absent.push(place.label);
        grounds.add(place.label);
        break;
    }
  }
  if (absent.length > 0) return refuse("nothing_there", { items: absent as Id<string>[] });
  return accept({
    versions: [...versions],
    suggestions: [...suggestions],
    waits: [...waits],
    why,
    words,
    notes: [...notes],
    grounds: [...grounds],
  });
}

/** The question with what is to go gone. A version still named as another's origin is emptied under its name, which is
 *  the one thing kept of it; one no other comes from goes whole, with a digest that its name was given. */
function without(question: Question, going: Going): Question {
  const { extras, live, versions } = question;
  const out = new Set(going.versions);
  const isGone = (name: string): boolean => out.has(name) || extras.versions[name]?.expunged === true;
  // A name is held only while one that stands comes from it, through whatever was emptied before it.
  const held = new Set<string>();
  for (const { name } of versions) {
    if (isGone(name)) continue;
    for (let at = originOf(versions, name); at !== null && !held.has(at); at = originOf(versions, at)) held.add(at);
  }
  const kept = versions.flatMap((version): BasisVersion[] => {
    if (!isGone(version.name)) return [version];
    if (!held.has(version.name)) return [];
    return [{ ...version, description: "-", claim: null, legs: [], grounds: [], regrouped: null, by: MACHINE }];
  });
  const notes = new Set(going.notes);
  const isGoing = (label: string): boolean => going.grounds.includes(label);
  return {
    ...question,
    words: going.words ?? question.words,
    live: {
      legs: live.legs.map((leg) => (notes.has(legKey(leg)) ? { ...leg, note: null } : leg)),
      grounds: live.grounds.map((one) => (isGoing(one.label) ? { ...one, statement: null } : one)),
    },
    versions: kept,
    extras: {
      ...extras,
      drafted: going.words === null ? extras.drafted : null,
      // What was taken out of the basis is an earlier state, and why a hunch was cleared is said of one.
      withdrawn: extras.withdrawn.filter((one) => one.leg.hunch && !one.cleared).map(bare),
      cleared: extras.cleared.map((one) => ({ ...one, reason: "" })),
      versions: Object.fromEntries(
        kept.map(({ name }) => {
          const one = extras.versions[name];
          if (one === undefined) throw new TypeError("inquiry: a version stands with nothing held of it");
          return [name, isGone(name) ? { ...one, expunged: true, moved: null, legs: {}, grounds: {} } : one];
        }),
      ),
      namesGone: [...new Set([...extras.namesGone, ...going.versions.map((name) => goneKey(question.id, name))])],
    },
  };
}
const MACHINE = { by: "machine" } as const;
const originOf = (versions: readonly BasisVersion[], name: string): string | null =>
  versions.find((one) => one.name === name)?.derivedFrom ?? null;
/** A hunch withdrawn and never cleared is remembered as one, without what was said of it. */
const bare = (one: Question["extras"]["withdrawn"][number]) => ({ ...one, leg: { ...one.leg, note: null } });

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly places: readonly C.ExpungedPlace[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<C.QuestionJudged, ActRefused | Codes> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const { ground } = args;
  if (ground.ground === "court_order" && ground.order.trim() === "") return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand") {
    if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return refuse("ground_incomplete");
    if (!state.given.demandKinds().includes(ground.demandKind)) return refuse("demand_kind_unlisted");
  }
  const { id } = first.value;
  const done = await askHold(state.given.store, { form: "bundle", bundle: id }, (hold) =>
    state.transact(ctx, (tx) => {
      const question = actedOn(state, ctx, id);
      return question.ok ? expungeIn(state, tx, ctx, question.value, args, hold) : question;
    }),
  );
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function expungeIn(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  args: {
    readonly seen: string;
    readonly places: readonly C.ExpungedPlace[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
  hold: HoldAnswer,
): Judged<C.QuestionJudged, Codes> {
  const { id } = question;
  if (hasMoved(state, question, args.seen)) return refuse("question_moved");
  const reason = lineOf(args.reason, TEXT_MAX.reason);
  if (reason === null) return refuse("text_malformed");
  const going = goingOf(state, ctx, question, args.places);
  if (!going.ok) return going;
  // The new version is written first, so that every earlier one is history and can go.
  const made = writeQuestion(state, tx, ctx, question, without(question, going.value));
  if (!made.ok) return refuse("text_malformed");
  const now = made.value;
  const { record } = state.given;
  const versions = earlierVersions(state, ctx, id, now.view.version);
  if (versions.length > 0) {
    const gone = expungeHistory(record, tx, ctx, { bundle: id, versions, ground: args.ground, hold });
    if (!gone.ok) {
      if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
        return refuse(gone.code);
      throw new TypeError(`inquiry: the record would not expunge a question's history (${gone.code})`);
    }
  }
  const clear = (table: TableDeclaration, key: Row): Outcome<true, "hold_in_place" | "hold_unknown"> => {
    const [had] = runIn(tx, sql`SELECT 1 AS held FROM ${table} WHERE question = ${id} LIMIT 1`);
    if (had === undefined) return accept(true);
    const left = expunge(tx, table, key, args.ground, ctx.caller, hold);
    if (left.ok || left.code === "nothing_to_expunge") return accept(true);
    if (left.code === "hold_in_place" || left.code === "hold_unknown") return refuse(left.code);
    throw new TypeError(`inquiry: an expunging was refused (${left.code})`);
  };
  // The acts stay, without what each of them said or named: their words, notes and reasons are the earlier states.
  const acts = runIn(tx, sql`SELECT * FROM ${ACT} WHERE question = ${id} ORDER BY n`);
  const cleared = clear(ACT, { question: id });
  if (!cleared.ok) return cleared;
  const goneNames = new Set([...going.value.versions, ...going.value.suggestions]);
  // Why it stands aside is said of the question as it is, by the last act that set it so.
  const isAside = question.state === "deferred" || question.state === "dismissed";
  const last = isAside ? acts.findLast((one) => one.did === "set_aside")?.n : undefined;
  for (const { write_order: _order, ...act } of acts)
    add(tx, ACT, {
      ...act,
      words: null,
      reason: act.n === last ? (act.reason ?? null) : null,
      version: act.version !== null && goneNames.has(String(act.version)) ? null : (act.version ?? null),
    });
  removeRows(state, tx, id, going.value);
  const isNamed = (name: string): boolean => now.versions.some((one) => one.name === name);
  forgetNames(tx, question, going.value.versions, isNamed);
  keepAct(state, tx, ctx, id, { did: "expunged", reason });
  if (going.value.words !== null) tell(state, tx, id, "words");
  if (going.value.notes.length + going.value.grounds.length > 0) tell(state, tx, id, "basis");
  for (const name of going.value.versions) tell(state, tx, id, "version_expunged", isNamed(name) ? name : null);
  if (hold.stands !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, question, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${id}, ${args.ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
    );
  return accept({ question: id, seen: seenAs(state, now) });
}

/** The waits, suggestions and reason named, which are rows. That the act was done, and on what ground, the tombstone of
 *  the history says. */
function removeRows(state: InquiryState, tx: Transaction, question: string, going: Going): void {
  for (const wait of going.waits) {
    runIn(tx, sql`DELETE FROM ${WAIT} WHERE question = ${question} AND wait = ${wait}`);
    runIn(tx, sql`DELETE FROM ${REMINDER} WHERE wait = ${wait}`);
  }
  for (const proposal of going.suggestions) {
    runIn(tx, sql`DELETE FROM ${SUGGESTION} WHERE question = ${question} AND proposal = ${proposal}`);
    runIn(tx, sql`DELETE FROM ${SUGGESTED_IN} WHERE proposal = ${proposal}`);
  }
  // A version taken up from a suggestion is held as it was proposed too, and goes from there with it.
  for (const name of going.versions) {
    runIn(tx, sql`DELETE FROM ${SUGGESTION} WHERE question = ${question} AND version = ${name}`);
    runIn(tx, sql`DELETE FROM ${PAIRING} WHERE question = ${question} AND version = ${name}`);
  }
  if (going.why)
    runIn(
      tx,
      sql`UPDATE ${SURFACED} SET why = NULL, words_key = ${sha256(`${question} gone`)} WHERE question = ${question}`,
    );
  if (going.words !== null)
    runIn(tx, sql`UPDATE ${SURFACED} SET words_key = ${sha256(`${question} gone`)} WHERE question = ${question}`);
}

/** Takes the names of versions out of where they stand beside the document: of those expunged, out of every suggestion
 *  that said it was derived from one, which is then derived from none; and of those the document names no longer, out of
 *  the feed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function forgetNames(
  tx: Transaction,
  { id, versions }: Question,
  expunged: readonly string[],
  isNamed: (name: string) => boolean,
): void {
  const fromNone = <T extends { readonly derivedFrom: string | null }>(proposal: T): T =>
    proposal.derivedFrom !== null && expunged.includes(proposal.derivedFrom)
      ? { ...proposal, derivedFrom: null }
      : proposal;
  for (const row of runIn(tx, sql`SELECT n, proposed, uptake FROM ${SUGGESTION} WHERE question = ${id}`)) {
    const proposed = canonicalJson(plain(fromNone(json<C.VersionProposal>(row.proposed))));
    const taken = row.uptake === null ? null : json<Uptake<C.VersionProposal>>(row.uptake);
    const uptake =
      taken === null
        ? null
        : canonicalJson(plain("content" in taken ? { ...taken, content: fromNone(taken.content) } : taken));
    runIn(tx, sql`UPDATE ${SUGGESTION} SET proposed = ${proposed}, uptake = ${uptake} WHERE n = ${Number(row.n)}`);
  }
  for (const { name } of versions)
    if (!isNamed(name))
      runIn(tx, sql`UPDATE ${CHANGED} SET version = NULL WHERE question = ${id} AND version = ${name}`);
}

/** Every version the record keeps of a question but the live one. */
function earlierVersions(
  state: InquiryState,
  ctx: CallContext,
  id: C.QuestionId,
  live: VersionKey,
): readonly VersionKey[] {
  const versions: VersionKey[] = [];
  let after = 0;
  for (;;) {
    const page = bundleHistory(state.given.record, ctx, id, after, 200);
    if (!page.ok || page.value.revisions.length === 0) return versions;
    for (const { version } of page.value.revisions) if (version !== live) versions.push(version);
    if (page.value.next === after) return versions;
    after = page.value.next;
  }
}

export function questionsExpungedUnderHold(inquiries: C.Inquiries, after: C.QuestionPosition | null, limit: number) {
  const rows = InquiryState.of(inquiries).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.QuestionPosition,
    question: idOf(row.question) as C.QuestionId,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
