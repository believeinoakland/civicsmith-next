// Which two assertions are put side by side, by fixed rules over what is held. What each rule joins is looked for in
// the tables the consumer keeps; what is found is then judged as it stands now, under the call's own sight, so that no
// answer tells of a side, a question or a document the call may not see.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AccountingPeriod } from "@civicsmith/substrate-money";
import { reconcile } from "@civicsmith/substrate-money-sums";
import type * as C from "../contract.ts";
import { type About, aboutRead, isOf } from "./about.ts";
import { type Candidate, candidateRead, isNoConflict, type Joining, seesWhole, textsOf } from "./candidate.ts";
import { concernsOf } from "./facts.ts";
import { PAIRS_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { areApart, isUnstated, Stated } from "./shown.ts";
import {
  amountSide,
  claimSide,
  conclusionSide,
  inOrder,
  KEYS_AWAITING_TEST,
  PAIRING_KEYS,
  pairKey,
  passageSide,
  questionIn,
  ruleSide,
  thingOf,
} from "./sides.ts";
import { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { CANDIDATE, HELD_ABOUT, HELD_AMOUNT, HELD_CLAIM, HELD_CONCERN, HELD_CONCLUSION, HELD_LEG } from "./tables.ts";
import { asData, idOf, plain } from "./values.ts";

/** Two sides a rule joins, in their one order, and what it joined them by. */
export type Formed = Joining & { readonly a: C.Side; readonly b: C.Side };
/** What narrows the search to one question, one thing a leg names, one document two are joined by, or one money fact;
 *  each `null` for any. */
type Narrow = Readonly<Record<"question" | "target" | "document" | "fact", string | null>>;
const ANY: Narrow = { question: null, target: null, document: null, fact: null };

const BATCH = 500;
/** The most pairs the call may see that one rule goes through for one asking, formed or not. */
const LOOKED_MOST = 2000;

const legSide = (kind: unknown, target: unknown, place: unknown): C.Side =>
  kind === "content" ? passageSide(String(target), String(place)) : ruleSide(String(target), String(place));

/** What a rule finds in one batch, the same rows giving the same pairs in the same order. */
// canon:8qveea — Six rules bring two assertions together to be compared
function found(state: ContradictionState, key: C.PairingKey, narrow: Narrow, from: number): readonly Row[] {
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
        sql`SELECT x.question, x.project AS project_a, x.version AS version_a, x.digest AS digest_a, y.project AS project_b, y.version AS version_b, y.digest AS digest_b FROM ${HELD_CONCLUSION} x JOIN ${HELD_CONCLUSION} y ON y.question = x.question AND y.project > x.project WHERE x.words <> y.words AND (${question} IS NULL OR x.question = ${question}) ORDER BY 1, 2, 5 LIMIT ${BATCH} OFFSET ${from}`,
      );
    case "same_payment":
      return state.rows(
        sql`SELECT x.fact AS fact_a, y.fact AS fact_b FROM ${HELD_AMOUNT} x JOIN ${HELD_AMOUNT} y ON y.alike = x.alike AND y.fact > x.fact WHERE (${fact} IS NULL OR x.fact = ${fact} OR y.fact = ${fact}) ORDER BY 1, 2 LIMIT ${BATCH} OFFSET ${from}`,
      );
  }
}

function readPair(key: C.PairingKey, row: Row): Formed {
  const text = (name: string) => String(row[name]);
  const claims = (): readonly [C.Side, C.Side] => [
    claimSide(text("question_a"), text("version_a")),
    claimSide(text("question_b"), text("version_b")),
  ];
  const made = (one: C.Side, other: C.Side, through: Joining["through"], roles: Joining["roles"] = null): Formed => {
    const { a, b, turned } = inOrder(one, other);
    return { key, through, roles: roles !== null && turned ? { a: roles.b, b: roles.a } : roles, a, b };
  };
  switch (key) {
    case "opposite_roles":
      return made(
        legSide(row.kind_a, row.target_a, row.place_a),
        legSide(row.kind_b, row.target_b, row.place_b),
        { question: text("question") },
        { a: "supports", b: "cuts_against" },
      );
    case "same_subject":
      return made(...claims(), { entity: text("entity") });
    case "same_passage":
      return made(...claims(), { passage: { document: text("target"), address: text("place") } });
    case "same_entity":
      return made(passageSide(text("target_a"), text("place_a")), passageSide(text("target_b"), text("place_b")), {
        entity: text("entity"),
      });
    case "same_question":
      return made(
        conclusionSide(text("question"), text("project_a"), text("version_a"), text("digest_a")),
        conclusionSide(text("question"), text("project_b"), text("version_b"), text("digest_b")),
        { question: text("question") },
      );
    case "same_payment":
      // What joins two amounts is who paid whom, which the first of them states.
      return made(amountSide(text("fact_a")), amountSide(text("fact_b")), { entity: "" });
  }
}

function* pairsOf(state: ContradictionState, key: C.PairingKey, narrow: Narrow): Generator<Formed> {
  for (let from = 0; ; from += BATCH) {
    const rows = found(state, key, narrow, from);
    for (const row of rows) yield readPair(key, row);
    if (rows.length < BATCH) return;
  }
}

// ---- as the call sees them, now ----

type Unformed = Readonly<Record<"date" | "kind" | "order", boolean>>;
type Judged = { readonly formed: Formed } | { readonly unformed: Unformed } | null;

/** Whether a question the call may see holds a passage as evidence. */
const isCited = (eyes: Eyes, { passage }: Extract<C.Side, { readonly passage: unknown }>): boolean =>
  eyes.state
    .rows(
      sql`SELECT DISTINCT question FROM ${HELD_LEG} WHERE kind = 'content' AND target = ${passage.document} AND place = ${passage.address}`,
    )
    .some(({ question }) => eyes.thing(String(question)));

const periodOf = (period: AccountingPeriod | undefined): DateTime | null =>
  period?.period == null ? null : (plain<never>(period.period) as DateTime);

/** Judges two sides a rule joined as they stand now, as the call sees them. */
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
async function judge(stated: Stated, given: Formed): Promise<Judged> {
  const { eyes } = stated;
  const { key, a, b, through } = given;
  if (!eyes.isHeld(a) || !eyes.isHeld(b) || eyes.areOne(a, b)) return null;
  if ("question" in through && !eyes.thing(through.question)) return null;
  if ("passage" in through && eyes.piece(through.passage.document, through.passage.address) === null) return null;
  if (key === "same_subject" && "entity" in through) {
    const areAbout = [a, b].every((side) =>
      eyes
        .question(questionIn(side) ?? "")
        ?.about.some((one) => "entity" in one && (one.entity as string) === through.entity),
    );
    return areAbout ? { formed: given } : null;
  }
  if (key === "same_entity" && "passage" in a && "passage" in b && "entity" in through) {
    const [one, other] = [a.passage.document, b.passage.document];
    const isJoined = [one, other].every((document) => concernsOf(eyes, document).includes(idOf(through.entity)));
    if (!isJoined || !isCited(eyes, a) || !isCited(eyes, b)) return null;
    const kinds = [stated.kind(one), stated.kind(other)] as const;
    const areKinds = !isUnstated(kinds[0]) && !isUnstated(kinds[1]);
    if (areKinds && kinds[0].value !== kinds[1].value) return { formed: given };
    const dates = [await stated.date(one), await stated.date(other)] as const;
    const apart = isUnstated(dates[0]) || isUnstated(dates[1]) ? undefined : areApart(dates[0].value, dates[1].value);
    if (apart === true) return { formed: given };
    if (apart === false && areKinds) return null;
    return { unformed: { date: apart === undefined, kind: !areKinds, order: apart === null } };
  }
  if (key === "same_payment" && "amount" in a && "amount" in b) {
    const { state, ctx } = eyes;
    const [first, second] = [eyes.fact(a.amount), eyes.fact(b.amount)];
    const periods = [periodOf(first?.period), periodOf(second?.period)] as const;
    if (periods[0] === null || periods[1] === null || areApart(periods[0], periods[1]) === true) return null;
    const read = await call(state.given.ops, ctx, reconcile, { a: a.amount, b: b.amount });
    const payer = first?.payer.stated === true ? first.payer.entity : null;
    if (!read.ok || read.value.consistent !== false || payer === null) return null;
    return { formed: { ...given, through: { entity: payer } } };
  }
  return { formed: given };
}

/** The pair a rule forms of two sides for the call now, `null` where it forms none. */
export async function formedBy(eyes: Eyes, key: C.PairingKey, a: C.Side, b: C.Side): Promise<Formed | null> {
  const wanted = pairKey(a, b);
  const question = questionIn(a);
  const narrow: Narrow = {
    question,
    target: question === null && !("amount" in a) ? thingOf(a) : null,
    document: "passage" in a ? a.passage.document : null,
    fact: "amount" in a ? a.amount : null,
  };
  const stated = new Stated(eyes);
  for (const one of pairsOf(eyes.state, key, narrow)) {
    if (pairKey(one.a, one.b) !== wanted) continue;
    const judged = await judge(stated, one);
    if (judged !== null && "formed" in judged) return judged.formed;
  }
  return null;
}

/** The candidates over two sides that the call may see: the conflict, and the judgment that there is none, one given on
 *  all of their text before one given on a part of it. */
export function candidatesOver(
  eyes: Eyes,
  a: C.Side,
  b: C.Side,
): { readonly conflict: Candidate | null; readonly none: Candidate | null } {
  const all = eyes.state
    .rows(sql`SELECT * FROM ${CANDIDATE} WHERE pair = ${pairKey(a, b)} AND gave_way = 0 ORDER BY hides, n`)
    .map(candidateRead)
    .filter((one) => seesWhole(eyes, one));
  const none = all.filter(isNoConflict);
  return {
    conflict: all.find((one) => !isNoConflict(one)) ?? null,
    none: none.find(({ inPart }) => !inPart) ?? none[0] ?? null,
  };
}

function noConflictOf(state: ContradictionState, one: Candidate): C.JudgedNoConflict {
  return {
    judged: one.id,
    label: one.label === "precision" ? "precision" : "unrelated",
    by: one.machine ? "machine" : { member: one.by },
    reason: textsOf(state, one.id).words,
    at: one.at,
    readInPart: one.inPart,
  };
}

/** Which question, document or norm narrows the search to what is asked about; anything else is sorted out after. */
function narrowTo(about: About): Narrow {
  if (about === null) return ANY;
  if ("question" in about) return { ...ANY, question: about.question };
  // A rule is of a document too, by the norm its leg names, so a document narrows nothing but what documents join.
  if ("document" in about) return { ...ANY, document: about.document };
  if ("passage" in about) return { ...ANY, target: about.passage.document, document: about.passage.document };
  if ("norm" in about) return { ...ANY, target: about.norm };
  return "amount" in about ? { ...ANY, fact: about.amount } : ANY;
}
/** Whether a rule can form a pair of what is asked about. */
function canBeOf(key: C.PairingKey, { question, target, document, fact }: Narrow): boolean {
  if (question !== null) return !["same_entity", "same_payment"].includes(key);
  if (target !== null || document !== null) return ["opposite_roles", "same_entity", "same_payment"].includes(key);
  return fact === null || key === "same_payment";
}

type Ran = { readonly report: C.KeyReport; readonly pairs: readonly C.Pair[] };

// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
// canon:6yqdpr — "No candidates" is never printed bare
async function runKey(stated: Stated, key: C.PairingKey, about: About): Promise<Ran> {
  const { eyes } = stated;
  const { state } = eyes;
  const formed: Formed[] = [];
  const unstated = { date: 0, kind: 0, order: 0 };
  const seen = new Set<string>();
  let [looked, truncated] = [0, false];
  const narrow = narrowTo(about);
  for (const one of canBeOf(key, narrow) ? pairsOf(state, key, narrow) : []) {
    const name = pairKey(one.a, one.b);
    if (seen.has(name) || !isOf(eyes, about, one)) continue;
    const judged = await judge(stated, one);
    if (judged === null) continue;
    seen.add(name);
    looked += 1;
    if (formed.length === PAIRS_MAX || looked > LOOKED_MOST) {
      truncated = "formed" in judged || looked > LOOKED_MOST;
      if (truncated) break;
    }
    if ("formed" in judged) formed.push(judged.formed);
    else for (const why of ["date", "kind", "order"] as const) unstated[why] += judged.unformed[why] ? 1 : 0;
  }

  const over = formed.map((one) => ({ one, ...candidatesOver(eyes, one.a, one.b) }));
  const isAwaiting = KEYS_AWAITING_TEST.includes(key);
  const wants = unstated.date + unstated.kind + unstated.order > 0;
  const none = (): C.KeyReport["none"] => {
    if (formed.length === 0) return wants ? "not_formed" : "nothing_to_join";
    if (isAwaiting) return "awaiting_test";
    if (over.some(({ conflict }) => conflict !== null)) return null;
    // What was not read may say otherwise.
    // canon:8ghvb1 — Undetermined is a first-class answer
    return over.some((pair) => pair.none === null || pair.none.inPart) ? "not_judged" : "none_in_conflict";
  };
  // By the silence of what was not read nothing is said of a pair.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const unread = formed.filter(({ a, b }) => eyes.areInPart(a, b)).length;
  const report = { key, ran: true, formed: formed.length, truncated, unstated, unread, none: none() };
  const pairs: C.Pair[] = [];
  // canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
  for (const { one, conflict, none: judged } of isAwaiting ? [] : over)
    pairs.push({
      ...joinedShown(one),
      a: await stated.side(one.a),
      b: await stated.side(one.b),
      candidate: conflict?.id ?? null,
      noConflict: judged === null ? null : noConflictOf(state, judged),
    });
  return { report, pairs };
}

export const joinedShown = ({ key, through, roles }: Joining): C.JoinedBy => ({ key, through: asData(through), roles });

// canon:2kffvd — Pairing and judging are separate
export async function pairsRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly keys: readonly C.PairingKey[] | null; readonly about: C.AboutAsked | null },
): Answer<
  { readonly pairs: readonly C.Pair[]; readonly keys: readonly C.KeyReport[] },
  ArgumentsMalformed | C.AboutUnknown
> {
  const eyes = new Eyes(state, ctx);
  const about = aboutRead(eyes, args.about);
  if (!about.ok) return refuse("about_unknown");
  const stated = new Stated(eyes);
  const pairs: C.Pair[] = [];
  const keys: C.KeyReport[] = [];
  for (const key of PAIRING_KEYS) {
    if (args.keys !== null && !args.keys.includes(key)) {
      const unstated = { date: 0, kind: 0, order: 0 };
      keys.push({ key, ran: false, formed: 0, truncated: false, unstated, unread: 0, none: "not_run" });
      continue;
    }
    const ran = await runKey(stated, key, about.value);
    pairs.push(...ran.pairs);
    keys.push(ran.report);
  }
  return accept({ pairs, keys });
}
