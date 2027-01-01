// What members are told, worked out at each reading under the caller's own sight: what the system noticed, and what it
// supposes. The two are read apart, so that a source that doesn't answer takes nothing from the hypotheses.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { toldOfFinds } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import {
  askOfNoticed,
  decideNoticed,
  holdHypothesis,
  PACKAGE_NAME,
  setHypothesisAside,
  takeUpHypothesis,
  takeUpHypothesisForTeam,
} from "./declare.ts";
import { Look, type Named } from "./named.ts";
import { allNoticed, datedOf, isPut, joinedBy, pageAfter, sourceCode, toldApart } from "./noticed.ts";
import { openAfter, type ProposalSeen } from "./proposals.ts";
import { type Found, newestFirst } from "./sources.ts";
import { type State, sessionRefused } from "./state.ts";
import { accept, KINDS, must, refuse } from "./values.ts";

/** A project's say on what was noticed is `decideNoticed`, with its reason, so neither kind is set aside by the feed's
 *  general act beside it. */
const NOTICED = { owner: PACKAGE_NAME, aboutBody: true, machineWork: true, class: "noticed", setAside: false } as const;
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
// canon:yhdy2t — One check across many instances is one item with many instances
const FINDING = must(
  declareItemKind<C.NoticedCode>({
    ...NOTICED,
    name: "noticed_finding",
    id: "understanding-1",
    says: [
      "money_detector",
      "interest_check",
      "pattern",
      "overdue_obligation",
      "overdue_named",
      "overdue_named_times",
      "registered",
      "by_derivation",
      "by_counted_derivation",
      "by_measured_derivation",
      "by_condition",
      "date_untold",
    ],
  }),
  "the kind of item for something noticed",
);
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
const OFFERED = must(
  declareItemKind<C.HypothesisOfferedCode>({
    ...NOTICED,
    name: "hypothesis_offered",
    id: "understanding-2",
    says: [...KINDS, "worked_out_from", "no_explanation"],
  }),
  "the kind of item for a hypothesis of the system's",
);
export const UNDERSTANDING_ITEMS: typeof C.UNDERSTANDING_ITEMS = Object.freeze([FINDING, OFFERED] as const);

/** What a thing is, by the letters its id begins with; `record`, of anything held, where they say none of these. */
const KIND_OF: Readonly<Record<string, string>> = {
  ASP: "aspiration",
  CALC: "calculation",
  CASE: "published_case",
  CHK: "interest_check",
  CNX: "connection",
  CTD: "contradiction",
  CTR: "contract",
  DRW: "draw",
  DUT: "obligation",
  ENT: "entity",
  EVT: "event",
  GOAL: "goal",
  HYP: "hypothesis",
  IDC: "identity_claim",
  INFO: "document",
  INQ: "question",
  LIN: "line",
  MNY: "money_fact",
  MSR: "money_set",
  NBF: "binding_fact",
  NRF: "norm_fact",
  OBS: "observation",
  OCC: "occurrence",
  PAR: "participant",
  PFA: "person_fact",
  STD: "norm",
  STEP: "step",
  THEME: "theme",
};
const refOf = (id: string): ItemRef => ({ kind: KIND_OF[id.split("-", 1)[0] as string] ?? "record", id });
const doorOf = (on: ItemRef, first: AnyOp, ...rest: AnyOp[]): readonly [ItemAct<AnyOp>, ...ItemAct<AnyOp>[]] => [
  { op: first, on },
  ...rest.map((op) => ({ op, on })),
];

/** How a finding was derived, with the rate its check was measured at where it has one. An interest check says it by its
 *  condition, which is data, so its item leads to the check. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
function derivedAs({ check, denominator, derivation, falseAlarms, label, source, version }: Found) {
  const rate = { denominator, false_alarms: falseAlarms };
  if (source === "interest_check")
    return { code: "by_condition", values: { check: label ?? check, version, ...rate } } as const;
  if (falseAlarms !== null) return { code: "by_measured_derivation", values: { derivation, ...rate } } as const;
  return denominator === null
    ? ({ code: "by_derivation", values: { derivation } } as const)
    : ({ code: "by_counted_derivation", values: { derivation, denominator } } as const);
}
/** What is overdue, by what is owed, who owes it and when it was due, asked and never held against anybody. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
function overdueSaid({ instances: { length: count }, owed }: Found) {
  if (owed === undefined) return null;
  return count === 1
    ? ({ code: "overdue_named", values: owed } as const)
    : ({ code: "overdue_named_times", values: { ...owed, count } } as const);
}
function noticedItem(found: Found): Item<C.NoticedCode> {
  const { check, instances, key, label, owed, project } = found;
  const about = { kind: "noticed", id: key };
  const newest = instances[0]?.at ?? null;
  const code = sourceCode(found.source);
  const said = { code, values: { check: label ?? check, count: instances.length } };
  const summary = overdueSaid(found) ?? said;
  // Only the newest is told by its act.
  const titleOf = (at: number): string | null => (at === 0 ? (owed?.act ?? null) : null);
  const own = code === "interest_check" ? [check] : [];
  const rests = [...new Set([...own, ...instances.flatMap((one) => one.rests)])].map(refOf);
  return {
    kind: FINDING,
    key,
    subject: { ...about, title: label },
    instances: toldApart(instances).map((id, at) => ({ ...refOf(id), title: titleOf(at) })),
    case: project === null ? null : { kind: "project", id: project },
    summary,
    detail: summary,
    basis: {
      rests: rests.length === 0 ? [about] : rests,
      derivation: {
        shown: true,
        // What is overdue is told by itself: its due day is counted on the obligation, and stands there.
        how: code === "overdue_obligation" ? said : derivedAs(found),
      },
    },
    door: doorOf(about, decideNoticed, askOfNoticed, holdHypothesis),
    options: [],
    raised: newest === null ? { at: null, why: "date_untold" } : { at: newest },
    deadline: null,
    addressed: "all_who_see",
  };
}

const NOTICED_LIST = "items/noticed";
/** What was noticed, for each project the caller takes part in and for none, that is still to be told them. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const noticedProducer = (state: State): ItemProducerSpec => ({
  name: "understanding_noticed",
  raises: [FINDING],
  async read(ctx, after, limit) {
    // Items are a member's own to act on: nobody else is put anything.
    if (sessionRefused(ctx) !== null) return accept({ items: [], next: null });
    const joined = joinedBy(state, ctx);
    const put: Found[] = [];
    let isUnread = false;
    for (const project of [null, ...joined]) {
      const { found, unread } = await allNoticed(state, ctx, project);
      put.push(...found.filter((one) => isPut(state, joined, one)));
      isUnread ||= unread.length > 0;
    }
    put.sort((a, b) => newestFirst(datedOf(a), datedOf(b)));
    const page = pageAfter(state, NOTICED_LIST, put, datedOf, { after, limit });
    if (!page.ok) return refuse(page.code as string as ForeignCode);
    const { items, next } = page.value;
    const last = items.at(-1);
    // What could be read is told first, and then that a source could not be, so that it never reads as nothing noticed.
    // canon:rmtb4v — Silence is earned, and only a member re-points a reference
    if (isUnread && next === null) {
      if (last === undefined) return refuse("noticed_unread" as string as ForeignCode);
      return accept({
        items: items.map(noticedItem),
        next: state.positionAt(NOTICED_LIST, JSON.stringify(datedOf(last))),
      });
    }
    return accept({ items: items.map(noticedItem), next });
  },
});

function offeredItem({ at, falseAlarms, id, keptTo, kind, named, question, words }: ProposalSeen) {
  const about = { kind: "hypothesis_proposal", id };
  const how = words?.get("how") ?? "";
  const said = { code: kind, values: { statement: words?.get("statement") ?? "" } };
  const of = (one: Named) => refOf(one.record);
  const rests = [...new Map(named.map((one) => [one.record, of(one)])).values()];
  const item: Item<C.HypothesisOfferedCode> = {
    kind: OFFERED,
    key: id,
    subject: { ...about, title: null },
    instances: [],
    case: { kind: "question", id: question },
    summary: said,
    detail: said,
    basis: {
      rests: rests.length === 0 ? [refOf(question)] : rests,
      derivation: {
        shown: true,
        how:
          how === ""
            ? { code: "no_explanation", values: { false_alarms: falseAlarms } }
            : { code: "worked_out_from", values: { how, false_alarms: falseAlarms } },
      },
    },
    door:
      keptTo === null
        ? doorOf(about, takeUpHypothesis, setHypothesisAside)
        : doorOf(about, takeUpHypothesis, takeUpHypothesisForTeam, setHypothesisAside),
    options: [],
    raised: { at },
    deadline: null,
    addressed: "all_who_see",
  };
  return item;
}
const OFFERED_LIST = "items/offered";
/** The system's hypotheses open to the caller, on questions of which they are told what is found. */
export const offeredProducer = (state: State): ItemProducerSpec => ({
  name: "understanding_offered",
  raises: [OFFERED],
  async read(ctx: CallContext, after, limit) {
    if (sessionRefused(ctx) !== null) return accept({ items: [], next: null });
    const place = state.placeAfter(OFFERED_LIST, after);
    if (!place.ok) return refuse(place.code as string as ForeignCode);
    const from = place.value === null ? undefined : (JSON.parse(place.value) as [string, string]);
    const told: ProposalSeen[] = [];
    for (const seen of openAfter(new Look(state, ctx), null, from)) {
      if (!seen.machine || !toldOfFinds(state.given.steps, ctx, seen.question as Id<string>)) continue;
      told.push(seen);
      if (told.length > limit) break;
    }
    const items = told.slice(0, limit);
    const last = items.at(-1);
    const next =
      told.length > limit && last ? state.positionAt(OFFERED_LIST, JSON.stringify([last.at, last.id])) : null;
    return accept({ items: items.map(offeredItem), next });
  },
});
