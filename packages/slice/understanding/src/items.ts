// What members are told: that something moved under a finding, that the system noticed something, and that it offers a
// hypothesis. Each item names only what whoever reads it may see, and is worked out at each reading.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Question, readQuestion } from "@civicsmith/slice-inquiry";
import { toldOfFinds } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { editionsStanding, newestCause } from "./causes.ts";
import { isOpen, noticedFor } from "./deciding.ts";
import * as D from "./declare.ts";
import { isFinding, standingOn } from "./findings.ts";
import { DAY_MS, UNJUDGED_DAYS } from "./limits.ts";
import { PACKAGE_NAME } from "./names.ts";
import { findingOf, formOf, isRegistered, looked } from "./noticed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { readAfter, sealed } from "./positions.ts";
import { openOn } from "./proposals.ts";
import { idsOf } from "./reevaluating.ts";
import { Eyes } from "./sight.ts";
import { isSession, type UnderstandingState } from "./state.ts";
import { CLOSED, HEARD } from "./tables.ts";

// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
const kind = <K extends string>(n: number, name: string, says: readonly K[], ofMachine: boolean): ItemKind<K> =>
  must(
    declareItemKind<K>({
      owner: PACKAGE_NAME,
      name,
      id: `understanding-${n}`,
      says,
      aboutBody: ofMachine,
      machineWork: ofMachine,
      class: "noticed",
      setAside: false,
    }),
    `the kind of item ${name}`,
  );
const CAUSES: readonly C.CauseCode[] = [
  ...(["set_aside", "reopened", "concluded_anew", "out_of_use", "gone", "account_withdrawn", "source_moved"] as const),
  ...(["annotated", "date_moved", "participant_corrected", "norm_superseded", "obligation_revised"] as const),
  ...(["obligation_withdrawn", "occurrence_moved", "calculation_stale", "underived", "acceptance_ended"] as const),
  ...(["flagged", "rests_on_weaker", "later_edition", "edition_withdrawn", "edition_withheld"] as const),
  ...(["edition_deleted", "record_flagged", "found_wrong", "found_wrong_unseen", "weakened", "contested"] as const),
  ...(["conflict_found", "conflict_found_unseen"] as const),
];
const MOVED = kind<C.FindingMovedCode>(1, "finding_moved", [...CAUSES, "nobody_looked"], false);
const PUBLISHED = kind<C.FindingMovedCode>(2, "published_moved", [...CAUSES, "nobody_looked"], false);
const NOTICED = kind<C.NoticedCode>(
  3,
  "noticed",
  [
    ...(["money_detector", "interest_check", "pattern", "overdue_obligation", "registered"] as const),
    ...(["by_derivation", "date_untold"] as const),
  ],
  true,
);
const OFFERED = kind<C.HypothesisOfferedCode>(
  4,
  "hypothesis_offered",
  ["cause", "identity", "relation", "flow", "other", "worked_out_from"],
  true,
);
export const UNDERSTANDING_ITEMS: typeof C.UNDERSTANDING_ITEMS = Object.freeze([
  MOVED,
  PUBLISHED,
  NOTICED,
  OFFERED,
] as const);

/** The words a kind of thing an item names is told by, by the prefix of its id. */
const REF: Readonly<Record<string, string>> = {
  INFO: "document",
  OBS: "document",
  INQ: "question",
  ENT: "entity",
  MNY: "money_fact",
  STD: "norm",
  DUT: "obligation",
  CALC: "calculation",
  CASE: "case",
  IMPE: "case",
  EVT: "event",
  LIN: "line",
  CTD: "contradiction",
  DFIL: "filing",
  PROJ: "project",
};
const refTo = (id: string): ItemRef => ({ kind: REF[id.split("-", 1)[0] ?? ""] ?? "thing", id });
const untitled = (ref: ItemRef): ItemSubject => ({ ...ref, title: null });
const onIt = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });
type AnyItem = Item;
const asItem = <K extends string>(item: Item<K>): AnyItem => item as unknown as AnyItem;

// ---- a finding to be looked at again ----

/** What of a cause an item may name. */
function subjectOf(cause: C.Cause, question: string): ItemSubject {
  if (cause.target !== null) return untitled(refTo(idsOf(cause.target as LegTarget)[0] ?? question));
  if ("candidate" in cause) return untitled(refTo(cause.candidate));
  if ("filing" in cause) return untitled(refTo(cause.filing));
  return untitled(refTo("project" in cause ? cause.project : "edition" in cause ? cause.edition.case : question));
}
/** What only the owners of the project that published a finding are told, of an edition of theirs. */
const OF_EDITION: readonly C.CauseCode[] = ["weakened", "contested", "conflict_found", "conflict_found_unseen"];

/** Whether the caller is told that a finding moved: as somebody told of finds on it; as who concluded it on its own, or,
 *  where nobody has, asked it; or, once that member has left, as anybody who sees it. */
async function isTold(eyes: Eyes, question: Question): Promise<boolean> {
  const { state, ctx } = eyes;
  if (toldOfFinds(state.given.steps, ctx, question.id)) return true;
  const answers =
    question.conclusion?.by ??
    ((await looked(eyes, readQuestion, { question: question.id })) as { readonly askedBy: Actor | null } | null)
      ?.askedBy ??
    null;
  return answers === null || answers === ctx.caller || !state.given.activeMember(answers);
}

// canon:yhdy2t — One check across many instances is one item with many instances
// canon:92rbqw — A flag older than the policy age is a surfaced finding
async function movedItems(eyes: Eyes, id: string): Promise<readonly AnyItem[]> {
  const { state } = eyes;
  const question = eyes.question(id);
  if (question === null || question.state === "divided" || !isFinding(eyes, question)) return [];
  const publishers = editionsStanding(eyes, question.id).filter(({ project }) =>
    state.given.owners(project)?.active.includes(eyes.ctx.caller),
  );
  const told = await isTold(eyes, question);
  if (!told && publishers.length === 0) return [];
  const causes = (await standingOn(eyes, question.id))?.shown.causes ?? [];
  const heard = new Map(
    state
      .rows(sql`SELECT cause, at FROM ${HEARD} WHERE question = ${id}`)
      .map((row) => [String(row.cause), String(row.at)]),
  );
  const whenOf = (cause: C.Cause): string | null => heard.get(cause.cause) ?? cause.since;
  const itemOf = (of: ItemKind<C.FindingMovedCode>, some: readonly C.Cause[], key: string): AnyItem | null => {
    const [first] = [...some].sort(newestCause);
    if (first === undefined) return null;
    const isOld = some.some((cause) => {
      const at = whenOf(cause);
      return at !== null && Date.parse(at) <= state.now() - UNJUDGED_DAYS * DAY_MS;
    });
    const when = some.map(whenOf).filter((at) => at !== null);
    const at = when.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a), when[0] ?? state.instant());
    const values = { question: question.words, causes: some.length };
    const subject: ItemRef = { kind: "question", id };
    return asItem<C.FindingMovedCode>({
      kind: of,
      key,
      subject: { ...subject, title: question.words },
      instances: some.map((cause) => subjectOf(cause, id)),
      case: { kind: "question", id: question.id },
      summary: { code: first.why, values },
      detail: { code: isOld ? "nobody_looked" : first.why, values },
      basis: { rests: [subject], derivation: null },
      door: [onIt(D.recordReevaluation, subject)],
      options: [],
      raised: { at: at as Instant },
      deadline: null,
      addressed: "all_who_see",
    });
  };
  const own = causes.filter(({ why }) => !OF_EDITION.includes(why));
  return [
    told ? itemOf(MOVED, own, id) : null,
    // canon:ar00xf — A tension found after publication leaves the signed edition as it is
    publishers.length > 0 ? itemOf(PUBLISHED, causes, id) : null,
  ].filter((item) => item !== null);
}

// ---- something noticed ----

// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
async function noticedItems(eyes: Eyes, project: string | null): Promise<readonly AnyItem[]> {
  const { state } = eyes;
  const { findings } = await noticedFor(eyes, project);
  const waiting = findings.filter((one) => one.project === project && isOpen(one));
  if (project === null) {
    // What a project decided of something of none is over for its own members, and nobody else is told.
    for (const mine of projectsOf(eyes)) {
      const settled = (await noticedFor(eyes, mine)).findings.filter((one) => one.project === null && !isOpen(one));
      for (const { finding } of settled) {
        const at = waiting.findIndex((one) => one.finding === finding);
        if (at >= 0) waiting.splice(at, 1);
      }
    }
  }
  return waiting.map((one) => {
    const finding = findingOf(state, one.finding);
    const code: C.NoticedCode = isRegistered(one.source) ? "registered" : one.source;
    const rests = [...new Set(one.instances.flatMap((each) => each.rests))].slice(0, 200).map(refTo);
    const values = { check: one.check, instances: one.instances.length, more: one.more, false_alarms: one.falseAlarms };
    const at = one.instances[0]?.at ?? null;
    const subject: ItemRef = { kind: "noticed", id: one.finding };
    return asItem<C.NoticedCode>({
      kind: NOTICED,
      key: sha256(finding === null ? one.finding : formOf(finding)),
      subject: untitled(subject),
      instances: one.instances.map((each) => untitled(refTo(each.subject ?? each.rests[0] ?? one.check))),
      case: one.project === null ? null : { kind: "project", id: one.project },
      summary: { code, values },
      detail: { code, values },
      basis: {
        rests: rests.length === 0 ? [subject] : rests,
        derivation: {
          shown: true,
          how: { code: "by_derivation", values: { derivation: one.derivation, denominator: one.denominator } },
        },
      },
      door: [onIt(D.decideNoticed, subject), onIt(D.askOfNoticed, subject), onIt(D.holdHypothesis, subject)],
      options: [],
      raised: at === null ? { at, why: "date_untold" } : { at },
      deadline: null,
      addressed: "all_who_see",
    });
  });
}
const projectsOf = (eyes: Eyes): readonly string[] => {
  const { projects } = eyes.ctx.sight;
  return projects === "all" ? [] : [...projects].filter((project) => eyes.takesPart(project)).sort();
};

// ---- a hypothesis of the system's ----

// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
function offeredItem(eyes: Eyes, one: C.HypothesisProposed): AnyItem | null {
  const { question, kind: of, statement, how } = one.proposal;
  if (!one.machine || !toldOfFinds(eyes.state.given.steps, eyes.ctx, question as Question["id"])) return null;
  const subject: ItemRef = { kind: "hypothesis_proposal", id: one.id };
  const named = [...one.proposal.from.map(({ matter }) => matter), ...one.proposal.about];
  const rests = named.map((matter) => refTo("record" in matter ? matter.record : matter.piece.document));
  const values = { statement, false_alarms: one.falseAlarms };
  return asItem<C.HypothesisOfferedCode>({
    kind: OFFERED,
    key: one.id,
    subject: untitled(subject),
    instances: [],
    case: { kind: "question", id: question as Question["id"] },
    summary: { code: of, values },
    detail: { code: of, values },
    basis: {
      rests: rests.length === 0 ? [{ kind: "question", id: question }] : rests,
      derivation: { shown: true, how: { code: "worked_out_from", values: { how } } },
    },
    door: [
      onIt(D.takeUpHypothesis, subject),
      ...(one.keptTo === null ? [] : [onIt(D.takeUpHypothesisForTeam, subject)]),
      onIt(D.setHypothesisAside, subject),
    ],
    options: [],
    raised: { at: one.at },
    deadline: null,
    addressed: "all_who_see",
  });
}

// ---- all of them ----

type Place = readonly [number, string, number];
type Placed = { readonly place: Place; readonly item: AnyItem };
/** Every item the caller has, in one order, from a place on: findings by question, what was noticed by project, and
 *  what is proposed by when it was. */
async function* itemsFrom(eyes: Eyes, [phase, name, index]: Place): AsyncGenerator<Placed> {
  const { state } = eyes;
  const isAfter = (at: number, one: string, i: number) =>
    at > phase || (at === phase && (one > name || (one === name && i > index)));
  if (phase === 0) {
    // What a project's members are told of an unseen side has an id of its own, and may stand though this one is closed.
    const rows = state.rows(
      sql`SELECT DISTINCT question FROM ${HEARD} h WHERE question >= ${name} AND (why IN ('found_wrong', 'conflict_found') OR NOT EXISTS (SELECT 1 FROM ${CLOSED} c WHERE c.question = h.question AND c.cause = h.cause)) ORDER BY question`,
    );
    for (const { question } of rows)
      for (const [i, item] of (await movedItems(eyes, String(question))).entries())
        if (isAfter(0, String(question), i)) yield { place: [0, String(question), i], item };
  }
  if (phase <= 1)
    for (const project of ["", ...projectsOf(eyes)]) {
      if (phase === 1 && project < name) continue;
      const items = [...(await noticedItems(eyes, project === "" ? null : project))].sort((a, b) =>
        a.key < b.key ? -1 : 1,
      );
      for (const [i, item] of items.entries()) if (isAfter(1, project, i)) yield { place: [1, project, i], item };
    }
  for (const { n, one } of openOn(eyes, null, phase === 2 ? index : 0)) {
    const item = offeredItem(eyes, one);
    if (item !== null) yield { place: [2, "", n], item };
  }
}

// canon:m3nb22 — A count is a disclosure
export const producer = (state: UnderstandingState): ItemProducerSpec => ({
  name: "understanding",
  raises: UNDERSTANDING_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    const list = ["items", ctx.caller];
    const from = readAfter<Place>(state, list, after);
    if (!from.ok) return refuse("position_malformed" as ForeignCode);
    // Every item leads to an act a member takes in their session.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const items: AnyItem[] = [];
    let last: Place = from.value ?? [0, "", -1];
    for await (const { place, item } of itemsFrom(new Eyes(state, ctx), last)) {
      if (items.length === limit) return accept({ items, next: sealed(state, list, [...last]) });
      items.push(item);
      last = place;
    }
    return accept({ items, next: null });
  },
});
