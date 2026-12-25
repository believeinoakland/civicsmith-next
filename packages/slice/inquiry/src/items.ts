// What members are told: a question the machine surfaced, a newer copy that no longer holds a passage cited, and a wait
// whose day has come.
import { citedFacts } from "@civicsmith/intake-text";
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { affectedBy } from "@civicsmith/slice-content";
import type { CitationMovedCode, SurfacedCode, WaitDueCode } from "../contract.ts";
import { dayNow, startOf } from "./days.ts";
import * as D from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { isWatched, type Pairing, pairingOf, standsIn } from "./narrowing.ts";
import { accept, must, refuse } from "./outcome.ts";
import { orderAt, positionAt } from "./positions.ts";
import { basisOf, EMPTY_BASIS, heldOf, isLimited, legOf, type Question, questionOf } from "./question.ts";
import { instancesSeen } from "./reads.ts";
import { Eyes } from "./sight.ts";
import { type InquiryState, isSession } from "./state.ts";
import { PAIRING, QUESTION, REMINDER, WAIT } from "./tables.ts";

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export const SURFACED_ITEM: ItemKind<SurfacedCode> = must(
  declareItemKind<SurfacedCode>({
    owner: PACKAGE_NAME,
    name: "question_surfaced",
    id: "question-1",
    aboutBody: false,
    machineWork: true,
    says: ["surfaced", "unjudged"],
    class: "noticed",
    setAside: true,
  }),
  "the kind of item for a surfaced question",
);
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export const CITATION_ITEM: ItemKind<CitationMovedCode> = must(
  declareItemKind<CitationMovedCode>({
    owner: PACKAGE_NAME,
    name: "cited_passage_moved",
    id: "question-2",
    aboutBody: false,
    machineWork: true,
    says: ["changed", "not_found", "undetermined", "newer_copy", "read_again", "text_cleared", "by_comparison"],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a passage that moved",
);
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export const WAIT_ITEM: ItemKind<WaitDueCode> = must(
  declareItemKind<WaitDueCode>({
    owner: PACKAGE_NAME,
    name: "wait_due",
    id: "question-3",
    aboutBody: false,
    machineWork: false,
    says: ["due", "reminder"],
    class: "to_do",
    resolves: [D.answerWait, D.remindMeOfWait],
  }),
  "the kind of item for a wait",
);
export const INQUIRY_ITEMS = Object.freeze([SURFACED_ITEM, CITATION_ITEM, WAIT_ITEM] as const);

const onQuestion = (op: AnyOp, id: string): ItemAct<AnyOp> => ({ op, on: { kind: "question", id } });
const subjectOf = ({ id, words }: Question) => ({ kind: "question", id, title: words });

/** One item for a question the machine surfaced, whatever it rose from, until a member acts on it. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
function surfacedItem(state: InquiryState, ctx: CallContext, row: Row): Item<SurfacedCode> | null {
  const question = questionOf(state, ctx, row.question);
  if (question === null || question.state !== "surfaced") return null;
  const { id, words, extras } = question;
  const instances = instancesSeen(state, ctx, id).slice(0, 200);
  const opens = isLimited(question) && extras.askedBy === null;
  return {
    kind: SURFACED_ITEM,
    key: `surfaced:${id}`,
    subject: subjectOf(question),
    instances: instances.map((one) => ({ kind: "instance", id: one, title: null })),
    case: { kind: "question", id },
    summary: { code: "surfaced", values: { words, instances: instances.length } },
    detail: { code: "unjudged", values: { words } },
    basis: { rests: [{ kind: "question", id }], derivation: null },
    door: [onQuestion(opens ? D.takeUpForTeam : D.takeUpQuestion, id), onQuestion(D.setQuestionAside, id)],
    options: [],
    raised: { at: extras.at },
    deadline: null,
    addressed: "all_who_see",
  };
}

/** To whom a leg's notices go: who cited it, or took it up as the machine proposed it; the question's asker where they
 *  have left; and `null`, for everybody who sees the question, where the asker has too. */
export function holderOf(state: InquiryState, question: Question, version: string | null, leg: string): Actor | null {
  const basis = basisOf(question, version);
  const by = basis === null ? null : legOf(basis, leg)?.by;
  const taker = version === null ? null : heldOf(question, version)?.suggested?.taker;
  const held = by?.by === "member" ? (by.member as Actor) : (taker ?? null);
  const { askedBy } = question.extras;
  const isHere = (one: Actor | null): one is Actor => one !== null && state.given.activeMember(one);
  if (isHere(held)) return held;
  return isHere(askedBy) ? askedBy : null;
}

/** Whether a pairing is told to a caller by another row already: the leg is one leg in the live basis and in every
 *  version, and what is told of it is told once. Of a passage whose own document changed only the latest is told, since
 *  each is worked out against the text there is now. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
function isToldAlready(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  pairing: Pairing,
  isOwn: boolean,
): boolean {
  const { n, leg, document, reading } = pairing;
  const isTheirs = (holder: Actor | null): boolean => holder === null || holder === ctx.caller;
  return state
    .rows(
      sql`SELECT * FROM ${PAIRING} WHERE question = ${question.id} AND leg = ${leg} AND document = ${document} AND told = 1 AND closed IS NULL AND CASE WHEN ${isOwn ? 1 : 0} THEN n > ${n} ELSE reading = ${reading} AND n < ${n} END`,
    )
    .map(pairingOf)
    .some(
      ({ version }) =>
        isWatched(question, version) &&
        legOf(basisOf(question, version) ?? EMPTY_BASIS, leg) !== null &&
        isTheirs(holderOf(state, question, version, leg)),
    );
}

// canon:rmtb4v — Silence is earned, and only a member re-points a reference
async function movedItem(state: InquiryState, ctx: CallContext, row: Row): Promise<Item<CitationMovedCode> | null> {
  const pairing = pairingOf(row);
  const { version, document } = pairing;
  const question = questionOf(state, ctx, pairing.question);
  const basis = question === null ? null : basisOf(question, version);
  const leg = basis === null ? null : legOf(basis, pairing.leg);
  if (question === null || leg === null || leg.target.kind !== "content" || !isWatched(question, version)) return null;
  const holder = holderOf(state, question, version, pairing.leg);
  if (!isSession(ctx) || (holder !== null && holder !== ctx.caller)) return null;
  const eyes = new Eyes(state, ctx);
  if (!eyes.held(leg.target.document) || !eyes.held(document)) return null;
  const isOwn = document === leg.target.document;
  if (isToldAlready(state, ctx, question, pairing, isOwn)) return null;
  const value = await standsIn(state, ctx, leg.target, document);
  const affected = value === null ? "undetermined" : affectedBy(value);
  // What stands there again by now affects nobody, though it was told once.
  if (affected === "unaffected") return null;
  const code: CitationMovedCode =
    affected === "undetermined" ? "undetermined" : value?.grade === "not_found" ? "not_found" : "changed";
  // With no text there is nothing to compare the passage with, and no reading to take.
  const isCleared = isOwn && !citedFacts(state.given.text, document).ok;
  const values = { words: question.words, version, document };
  const keep = onQuestion(D.keepCited, question.id);
  return {
    kind: CITATION_ITEM,
    // Which version tells of it may change as one is hidden; it stays the one notice of the pairing.
    key: `moved:${question.id}:${pairing.leg}:${document}:${pairing.reading}`,
    subject: subjectOf(question),
    instances: [{ kind: "document", id: document, title: null }],
    case: { kind: "question", id: question.id },
    summary: { code, values },
    detail: { code: isCleared ? "text_cleared" : isOwn ? "read_again" : "newer_copy", values },
    basis: {
      rests: [
        { kind: "document", id: leg.target.document },
        { kind: "document", id: document },
      ],
      derivation: isCleared ? null : { shown: true, how: { code: "by_comparison", values } },
    },
    door: isCleared ? [keep] : [onQuestion(D.adoptNewerCopy, question.id), keep],
    options: [],
    raised: { at: pairing.at as Instant },
    deadline: null,
    addressed: holder === null ? "all_who_see" : [{ to: "member", member: holder }],
  };
}

function waitItem(state: InquiryState, ctx: CallContext, row: Row, code: WaitDueCode): Item<WaitDueCode> | null {
  const question = questionOf(state, ctx, row.question);
  if (question === null) return null;
  const { id, words } = question;
  const day = String(code === "due" ? row.by_day : row.on_day);
  const values = { words, what: String(row.what), from: row.from_whom === null ? null : String(row.from_whom), day };
  const wait = String(row.wait);
  return {
    kind: WAIT_ITEM,
    key: `${code}:${wait}:${day}`,
    subject: subjectOf(question),
    instances: [],
    case: { kind: "question", id },
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: "wait", id: wait }], derivation: null },
    door: [{ op: code === "due" ? D.answerWait : D.remindMeOfWait, on: { kind: "question", id } }],
    options: code === "due" ? [] : [{ op: D.answerWait, on: { kind: "question", id } }],
    raised: { at: startOf(state, day) },
    deadline: { day },
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** The lists a page goes through in turn, each in the order its rows were made in. */
const listOf = (state: InquiryState, list: number, me: string, from: number): readonly Row[] => {
  const today = dayNow(state);
  switch (list) {
    case 0:
      return state.rows(
        sql`SELECT seq AS n, question FROM ${QUESTION} WHERE state = 'surfaced' AND seq > ${from} ORDER BY seq LIMIT ${BATCH}`,
      );
    case 1:
      return state.rows(
        sql`SELECT * FROM ${PAIRING} WHERE told = 1 AND closed IS NULL AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
      );
    case 2:
      return state.rows(
        sql`SELECT * FROM ${WAIT} WHERE set_by = ${me} AND ended = 0 AND answered = 0 AND by_day <= ${today} AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
      );
    default:
      return state.rows(
        sql`SELECT w.*, r.on_day FROM ${REMINDER} r JOIN ${WAIT} w ON w.wait = r.wait WHERE r.member = ${me} AND w.ended = 0 AND r.on_day <= ${today} AND w.n > ${from} ORDER BY w.n LIMIT ${BATCH}`,
      );
  }
};
const LISTS = 4;
const BATCH = 50;

export const producer = (state: InquiryState): ItemProducerSpec => ({
  name: "questions",
  raises: INQUIRY_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    const [place = "0", ...position] = (after ?? "0").split(".");
    let list = Number(place);
    const start = orderAt(state, ["items", list], position.length === 0 ? null : position.join("."));
    if (!start.ok || !Number.isInteger(list) || list < 0 || list >= LISTS)
      return refuse("position_malformed" as ForeignCode);
    const items: Item[] = [];
    const me = isSession(ctx) ? ctx.caller : "";
    for (let from = start.value ?? 0; list < LISTS; list++, from = 0) {
      for (let rows = listOf(state, list, me, from); rows.length > 0; rows = listOf(state, list, me, from)) {
        for (const row of rows) {
          const item =
            list === 0
              ? surfacedItem(state, ctx, row)
              : list === 1
                ? await movedItem(state, ctx, row)
                : waitItem(state, ctx, row, list === 2 ? "due" : "reminder");
          from = Number(row.n);
          if (item === null) continue;
          items.push(item as Item);
          if (items.length === limit)
            return accept({ items, next: `${list}.${positionAt(state, ["items", list], from)}` });
        }
      }
    }
    return accept({ items, next: null });
  },
});
