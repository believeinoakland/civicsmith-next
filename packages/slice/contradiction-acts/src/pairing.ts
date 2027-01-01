// Which two assertions are put side by side, by fixed keys over what is held. What each key joins is looked for in the
// tables the consumer keeps; what is found is then judged as it stands now, under the call's own sight, so that no
// answer tells of a side, a question or a document the call may not see.
import { compare, type DateTime } from "@civicsmith/found-civil-time";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type AboutAsked,
  type AboutUnknown,
  type JoinedBy,
  type PairingKey,
  type PairStanding,
  type Side,
  type SideAsked,
  type SideShown,
} from "@civicsmith/slice-contradiction";
import { type AccountingPeriod, type StatesHeld, statesOf } from "@civicsmith/substrate-money";
import { reconcile } from "@civicsmith/substrate-money-sums";
import type * as C from "../contract.ts";
import { KEYS_AWAITING_TEST, PAIRING_KEYS } from "./keys.ts";
import { LOOKED_MOST, PAIRS_MAX } from "./limits.ts";
import { type Answer, accept, must, refuse } from "./outcome.ts";
import { Reads } from "./reads.ts";
import { isSame, pairName, questionIn, thingOf } from "./sides.ts";
import type { ActsState } from "./state.ts";
import { HELD_ABOUT, HELD_AMOUNT, HELD_CLAIM, HELD_CONCERN, HELD_CONCLUSION, HELD_LEG } from "./tables.ts";
import { asData, idOf, plain } from "./values.ts";

/** Two sides a key joins, as they stand for the call, and what of them the call sees already. */
export type Formed = JoinedBy &
  Pick<PairStanding, "a" | "b" | "candidate" | "noConflict" | "membersOnly"> &
  Pick<C.Pair, "removed">;
/** Two sides a key brings together, before anything is asked of them; what joins two amounts is read with them. */
type Found = {
  readonly key: PairingKey;
  readonly through: JoinedBy["through"] | null;
  readonly roles: JoinedBy["roles"];
  readonly a: SideAsked;
  readonly b: SideAsked;
};
/** What narrows the search to one question, one thing a leg names, one document two are joined by, or one money fact;
 *  each `null` for any. */
type Narrow = Readonly<Record<"question" | "target" | "document" | "fact", string | null>>;
const ANY: Narrow = { question: null, target: null, document: null, fact: null };

const BATCH = 500;
/** How many pairs are asked about at once. */
const ASKED_AT_ONCE = 100;

/** What a key finds in one batch, the same rows giving the same pairs in the same order. */
// canon:8qveea — Six rules bring two assertions together to be compared
function rowsOf(state: ActsState, key: PairingKey, narrow: Narrow, from: number): readonly Row[] {
  const { question, target, document, fact } = narrow;
  switch (key) {
    case "opposite_roles":
      return state.rows(
        sql`SELECT DISTINCT x.question, x.kind AS kind_a, x.target AS target_a, x.place AS place_a, y.kind AS kind_b, y.target AS target_b, y.place AS place_b FROM ${HELD_LEG} x JOIN ${HELD_LEG} y ON y.question = x.question AND y.version = x.version WHERE x.role = 'supports' AND y.role = 'cuts_against' AND x.place <> '' AND y.place <> '' AND (${question} IS NULL OR x.question = ${question}) AND (${target} IS NULL OR x.target = ${target} OR y.target = ${target}) ORDER BY 1, 3, 4, 6, 7 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_subject":
      return state.rows(
        sql`SELECT x.entity, c.question AS question_a, c.version AS version_a, d.question AS question_b, d.version AS version_b FROM ${HELD_ABOUT} x JOIN ${HELD_ABOUT} y ON y.entity = x.entity AND y.question > x.question JOIN ${HELD_CLAIM} c ON c.question = x.question JOIN ${HELD_CLAIM} d ON d.question = y.question WHERE c.words <> d.words AND (${question} IS NULL OR x.question = ${question} OR y.question = ${question}) ORDER BY 2, 3, 4, 5, 1 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_passage":
      return state.rows(
        sql`SELECT DISTINCT x.target, x.place, c.question AS question_a, c.version AS version_a, d.question AS question_b, d.version AS version_b FROM ${HELD_LEG} x JOIN ${HELD_LEG} y ON y.target = x.target AND y.place = x.place AND y.kind = x.kind AND y.question > x.question JOIN ${HELD_CLAIM} c ON c.question = x.question AND c.version = x.version JOIN ${HELD_CLAIM} d ON d.question = y.question AND d.version = y.version WHERE x.kind = 'content' AND c.words <> d.words AND (${question} IS NULL OR x.question = ${question} OR y.question = ${question}) ORDER BY 3, 4, 5, 6, 1, 2 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_entity":
      return state.rows(
        sql`SELECT DISTINCT x.entity, l.target AS target_a, l.place AS place_a, m.target AS target_b, m.place AS place_b FROM ${HELD_CONCERN} x JOIN ${HELD_CONCERN} y ON y.entity = x.entity AND y.document > x.document JOIN ${HELD_LEG} l ON l.kind = 'content' AND l.target = x.document JOIN ${HELD_LEG} m ON m.kind = 'content' AND m.target = y.document WHERE (${document} IS NULL OR x.document = ${document} OR y.document = ${document}) ORDER BY 2, 3, 4, 5, 1 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_question":
      return state.rows(
        sql`SELECT x.question, x.project AS project_a, y.project AS project_b FROM ${HELD_CONCLUSION} x JOIN ${HELD_CONCLUSION} y ON y.question = x.question AND y.project > x.project WHERE x.words <> y.words AND (${question} IS NULL OR x.question = ${question}) ORDER BY 1, 2, 3 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_payment":
      return state.rows(
        sql`SELECT x.fact AS fact_a, y.fact AS fact_b FROM ${HELD_AMOUNT} x JOIN ${HELD_AMOUNT} y ON y.alike = x.alike AND y.fact > x.fact WHERE (${fact} IS NULL OR x.fact = ${fact} OR y.fact = ${fact}) ORDER BY 1, 2 LIMIT ${BATCH} OFFSET ${from}`,
      );
  }
}

function foundIn(key: PairingKey, row: Row): Found {
  const text = (name: string) => String(row[name]);
  const claim = (question: string, version: string): SideAsked => ({
    claim: { question: text(question), version: text(version) },
  });
  const passage = (target: string, place: string): SideAsked => ({
    passage: { document: text(target), address: text(place) } as never,
  });
  const leg = (kind: string, target: string, place: string): SideAsked =>
    text(kind) === "content" ? passage(target, place) : { rule: { norm: text(target), portion: text(place) } };
  const claims = {
    a: claim("question_a", "version_a"),
    b: claim("question_b", "version_b"),
    roles: null,
  };
  switch (key) {
    case "opposite_roles":
      return {
        key,
        through: { question: text("question") as never },
        roles: { a: "supports", b: "cuts_against" },
        a: leg("kind_a", "target_a", "place_a"),
        b: leg("kind_b", "target_b", "place_b"),
      };
    case "same_subject":
      return { key, through: { entity: text("entity") as never }, ...claims };
    case "same_passage":
      return { key, through: { passage: { document: text("target"), address: text("place") } as never }, ...claims };
    case "same_entity": {
      const [a, b] = [passage("target_a", "place_a"), passage("target_b", "place_b")];
      return { key, through: { entity: text("entity") as never }, roles: null, a, b };
    }
    case "same_question": {
      const conclusion = (project: string): SideAsked => ({
        conclusion: { question: text("question"), project: text(project) },
      });
      const [a, b] = [conclusion("project_a"), conclusion("project_b")];
      return { key, through: { question: text("question") as never }, roles: null, a, b };
    }
    case "same_payment":
      return { key, through: null, roles: null, a: { amount: text("fact_a") }, b: { amount: text("fact_b") } };
  }
}

/** What a key finds, a few at a time. */
function* foundBy(state: ActsState, key: PairingKey, narrow: Narrow): Generator<readonly Found[]> {
  for (let from = 0; ; from += BATCH) {
    const rows = rowsOf(state, key, narrow, from);
    for (let i = 0; i < rows.length; i += ASKED_AT_ONCE)
      yield rows.slice(i, i + ASKED_AT_ONCE).map((row) => foundIn(key, row));
    if (rows.length < BATCH) return;
  }
}

// ---- as the call sees them, now ----

/** What a pair wants of what a document does not state, or that something tells two amounts apart. */
type Unformed = Readonly<Record<"date" | "kind" | "order", boolean>>;
type Judged = { readonly formed: Formed } | { readonly unformed: Unformed } | { readonly apart: true } | null;

/** Whether a question the call may see holds a passage as evidence. */
const isCited = (reads: Reads, { document, address }: Extract<Side, { readonly passage: unknown }>["passage"]) =>
  reads.state
    .rows(
      sql`SELECT DISTINCT question FROM ${HELD_LEG} WHERE kind = 'content' AND target = ${document} AND place = ${address}`,
    )
    .some(({ question }) => reads.question(String(question)) !== null);

/** Whether two dates are of different days or times: `null` where their spans overlap, so that it cannot be told. */
function areApart(one: DateTime, other: DateTime): boolean | null {
  if (one.value === other.value && one.zone === other.zone) return false;
  const order = compare(one, other);
  return order === "before" || order === "after" ? true : null;
}
const stated = <T extends object, U extends object>(given: T | U | null): T | null =>
  given === null || "undetermined" in given ? null : (given as T);
const dateOf = (side: SideShown | null) => stated(side?.date ?? null) as { readonly value: DateTime } | null;
const kindOf = (side: SideShown | null) => stated(side?.kind ?? null) as { readonly value: string } | null;
const periodOf = (period: AccountingPeriod | undefined): DateTime | null =>
  period?.period == null ? null : (plain<never>(period.period) as DateTime);

/** Several answers' notes of what went as one's: one of each letter, with its last day. */
function togetherOf(notes: readonly (readonly RemovedNote[])[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const one of notes.flat()) if ((last.get(one.document)?.on ?? "") < one.on) last.set(one.document, one);
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}

/** Whether something in what the call sees tells two amounts that differ apart: how settled their sources call them; or
 *  what members said of the two, that they are two payments, or one whose sources' dates say which is its later state.
 *  A standing nobody stated, or that the call may not see, tells nothing apart, and nor do dates alone. */
// canon:n8e337 — Two readings that disagree are answered with why
// canon:qbpers — A contradiction is conditional: two assertions conflict only if they cannot both hold in the same respect
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
function areToldApart(a: Id<string>, b: Id<string>, standings: readonly string[], held: StatesHeld | null): boolean {
  const [one = "undetermined", other = "undetermined"] = standings;
  if (one !== "undetermined" && other !== "undetermined" && one !== other) return true;
  if (held === null) return false;
  if (held.others.some((each) => each === b)) return true;
  const isLater = (later: string, earlier: string): boolean =>
    held.states.some((each) => each.fact === later && each.laterThan.some((before) => before === earlier));
  return isLater(a, b) || isLater(b, a);
}

/** Judges two sides a key joined as they stand now, as the call sees them. */
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
async function judge(reads: Reads, found: Found, standing: PairStanding): Promise<Judged> {
  const { key, through } = found;
  const { a, b, turned, candidate, noConflict, membersOnly } = standing;
  const formedThrough = (joined: JoinedBy["through"], removed: C.Pair["removed"] = []): Judged => {
    const roles = found.roles === null || !turned ? found.roles : { a: found.roles.b, b: found.roles.a };
    const sides = turned ? { a: b, b: a } : { a, b };
    return {
      formed: {
        ...{ key, through: joined, roles, ...sides, candidate, noConflict, ...(membersOnly && { membersOnly }) },
        ...(removed.length > 0 && { removed }),
      },
    };
  };
  if (key === "same_payment" && "amount" in a && "amount" in b) {
    const [first, second] = [reads.fact(a.amount), reads.fact(b.amount)];
    const payer = first?.payer.stated === true ? first.payer.entity : null;
    if (first === null || second === null || payer === null) return null;
    // Two that are a candidate stay a pair, whatever is said or learned of them since.
    // canon:y69pab — A candidate is append-only
    if (candidate !== null) return formedThrough({ entity: payer });
    const periods = [periodOf(first.period), periodOf(second.period)] as const;
    if (periods[0] === null || periods[1] === null || areApart(periods[0], periods[1]) === true) return null;
    const read = await call(reads.state.given.ops, reads.ctx, reconcile, { a: a.amount, b: b.amount });
    if (!read.ok || read.value.consistent !== false) return null;
    const standings = [first.standing.standing, second.standing.standing];
    const { state, ctx } = reads;
    const [held = null] = statesOf(state.given.money, ctx, [a.amount, b.amount]).held;
    if (areToldApart(idOf(a.amount), idOf(b.amount), standings, held)) return { apart: true };
    // What told the two apart may be what went.
    // canon:tnxf4b — The removal of cited material is never silent
    return formedThrough({ entity: payer }, read.value.removed);
  }
  if (through === null) return null;
  if (key === "same_subject" && "entity" in through) {
    const areAbout = [a, b].every((side) =>
      reads
        .question(questionIn(side) ?? "")
        ?.about.some((one) => "entity" in one && String(one.entity) === String(through.entity)),
    );
    return areAbout ? formedThrough(through) : null;
  }
  if (key === "same_entity" && "passage" in a && "passage" in b && "entity" in through) {
    if (!isCited(reads, a.passage) || !isCited(reads, b.passage)) return null;
    const [one, other] = [await reads.side(a), await reads.side(b)];
    const [kindA, kindB] = [kindOf(one), kindOf(other)];
    const areKinds = kindA !== null && kindB !== null;
    if (areKinds && kindA.value !== kindB.value) return formedThrough(through);
    const [dateA, dateB] = [dateOf(one), dateOf(other)];
    const apart = dateA === null || dateB === null ? undefined : areApart(dateA.value, dateB.value);
    if (apart === true) return formedThrough(through);
    if (apart === false && areKinds) return null;
    return { unformed: { date: apart === undefined, kind: !areKinds, order: apart === null } };
  }
  return formedThrough(through);
}

/** The pair a key forms for the call now of two sides as they were asked for, in the order they were given; `null`
 *  where it forms none, or, `forAnyone`, none but by what a text kept inside the team names. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function formedBy(reads: Reads, { key, a, b }: C.PairAsked, forAnyone = false): Promise<Formed | null> {
  const standingsOf = must(reads.standings(null, forAnyone), "the whole record");
  const [as] = standingsOf([{ a, b, through: null }]);
  if (as == null) return null;
  const wanted = pairName(as.a, as.b);
  const question = questionIn(as.a);
  const narrow: Narrow = {
    question,
    target: question === null && !("amount" in as.a) ? thingOf(as.a) : null,
    document: "passage" in as.a ? as.a.passage.document : null,
    fact: "amount" in as.a ? as.a.amount : null,
  };
  for (const batch of foundBy(reads.state, key, narrow)) {
    for (const [i, standing] of standingsOf(batch).entries()) {
      const found = batch[i];
      if (standing == null || found === undefined || pairName(standing.a, standing.b) !== wanted) continue;
      const judged = await judge(reads, found, standing);
      if (judged === null || !("formed" in judged)) continue;
      const { formed } = judged;
      if (isSame(formed.a, as.a)) return formed;
      const roles = formed.roles === null ? null : { a: formed.roles.b, b: formed.roles.a };
      return { ...formed, a: formed.b, b: formed.a, roles };
    }
  }
  return null;
}

/** Which question, document or norm narrows the search to what is asked about; anything else is sorted out after. */
function narrowTo(about: AboutAsked | null): Narrow {
  if (about === null) return ANY;
  if ("question" in about) return { ...ANY, question: about.question };
  // A rule is of a document too, by the norm its leg names, so a document narrows nothing but what documents join.
  if ("document" in about) return { ...ANY, document: about.document };
  if ("passage" in about) return { ...ANY, target: about.passage.document, document: about.passage.document };
  if ("norm" in about) return { ...ANY, target: about.norm };
  return "amount" in about ? { ...ANY, fact: about.amount } : ANY;
}
/** Whether a key can form a pair of what is asked about. */
function canBeOf(key: PairingKey, { question, target, document, fact }: Narrow): boolean {
  if (question !== null) return !["same_entity", "same_payment"].includes(key);
  if (target !== null || document !== null) return ["opposite_roles", "same_entity", "same_payment"].includes(key);
  return fact === null || key === "same_payment";
}

type Ran = { readonly report: C.KeyReport; readonly pairs: readonly C.Pair[] };

/** Every pair a key finds of what is asked about, each once, as it stands. */
async function* pairsOf(reads: Reads, key: PairingKey, about: AboutAsked | null): AsyncGenerator<NonNullable<Judged>> {
  const seen = new Set<string>();
  const narrow = narrowTo(about);
  if (!canBeOf(key, narrow)) return;
  const standingsOf = must(reads.standings(about), "what was asked about");
  for (const batch of foundBy(reads.state, key, narrow)) {
    for (const [i, standing] of standingsOf(batch).entries()) {
      const found = batch[i];
      if (standing == null || found === undefined) continue;
      const name = pairName(standing.a, standing.b);
      const judged = seen.has(name) ? null : await judge(reads, found, standing);
      if (judged === null) continue;
      seen.add(name);
      yield judged;
    }
  }
}

/** Which sides are amounts whose year or day wasn't found in the words cited for it, or for the figure that it rests on. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function yearsUnfound(reads: Reads, pair: Pick<Formed, "a" | "b">): readonly ("a" | "b")[] {
  return (["a", "b"] as const).filter((name) => {
    const side = pair[name];
    const fact = "amount" in side ? reads.fact(side.amount) : null;
    return (fact?.inText ?? fact?.beneath)?.period === false;
  });
}

// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
// canon:6yqdpr — "No candidates" is never printed bare
async function runKey(reads: Reads, key: PairingKey, about: AboutAsked | null): Promise<Ran> {
  const formed: Formed[] = [];
  const unstated = { date: 0, kind: 0, order: 0 };
  let [looked, toldApart, truncated] = [0, 0, false];
  for await (const judged of pairsOf(reads, key, about)) {
    looked += 1;
    truncated = looked > LOOKED_MOST || ("formed" in judged && formed.length === PAIRS_MAX);
    if (truncated) break;
    if ("formed" in judged) formed.push(judged.formed);
    else if ("apart" in judged) toldApart += 1;
    else for (const why of ["date", "kind", "order"] as const) unstated[why] += judged.unformed[why] ? 1 : 0;
  }

  const isAwaiting = KEYS_AWAITING_TEST.includes(key);
  const wants = unstated.date + unstated.kind + unstated.order > 0;
  const none = (): C.KeyReport["none"] => {
    if (formed.length === 0) return wants ? "not_formed" : toldApart > 0 ? "told_apart" : "nothing_to_join";
    if (formed.some(({ candidate }) => candidate !== null)) return null;
    if (isAwaiting) return "awaiting_test";
    // What was not read may say otherwise.
    // canon:8ghvb1 — Undetermined is a first-class answer
    return formed.some(({ noConflict }) => noConflict === null || noConflict.readInPart)
      ? "not_judged"
      : "none_in_conflict";
  };
  const pairs: C.Pair[] = [];
  let [unread, doubted] = [0, 0];
  for (const { a: one, b: other, ...rest } of formed) {
    const [a, b] = [await reads.side(one), await reads.side(other)];
    if (a === null || b === null) throw new TypeError("contradiction-acts: a pair was formed of a side nobody sees");
    // By the silence of what was not read nothing is said of a pair.
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (a.readInPart || b.readInPart) unread += 1;
    const yearUnfound = yearsUnfound(reads, { a: one, b: other });
    if (yearUnfound.length > 0) doubted += 1;
    // canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
    if (isAwaiting) continue;
    pairs.push({
      ...{ ...rest, through: asData(rest.through), a, b },
      ...(yearUnfound.length > 0 && { yearUnfound }),
    });
  }
  const removed = togetherOf(formed.map((one) => one.removed ?? []));
  const counted = { formed: formed.length, truncated, unstated, unread, toldApart, none: none() };
  const report = {
    ...{ key, ran: true, ...counted },
    ...(doubted > 0 && { yearUnfound: doubted }),
    ...(removed.length > 0 && { removed }),
  };
  return { report, pairs };
}

// canon:2kffvd — Pairing and judging are separate
export async function pairsRun(
  state: ActsState,
  ctx: CallContext,
  { keys, about }: { readonly keys: readonly PairingKey[] | null; readonly about: AboutAsked | null },
): Answer<
  { readonly pairs: readonly C.Pair[]; readonly keys: readonly C.KeyReport[] },
  ArgumentsMalformed | AboutUnknown
> {
  const reads = new Reads(state, ctx);
  if (!reads.standings(about).ok) return refuse("about_unknown");
  const pairs: C.Pair[] = [];
  const reports: C.KeyReport[] = [];
  for (const key of PAIRING_KEYS) {
    if (keys !== null && !keys.includes(key)) {
      const unstated = { date: 0, kind: 0, order: 0 };
      const counts = { formed: 0, truncated: false, unstated, unread: 0, toldApart: 0 };
      reports.push({ key, ran: false, ...counts, none: "not_run" });
      continue;
    }
    const ran = await runKey(reads, key, about);
    pairs.push(...ran.pairs);
    reports.push(ran.report);
  }
  return accept({ pairs, keys: reports });
}
