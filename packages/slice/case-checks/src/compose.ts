// Composing a case: each part is read once, by one function, and stated from that. The order is that of the contract:
// every feed's position first; what the case reaches; whether a source is withheld, with each document (`materialOf`);
// then the parts, those a cite may name before the sentences that cite them; and last, in the turn that answers, what
// may be shown of each source again.

import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { GRADING_VERSION } from "@civicsmith/slice-basis";
import type { Wanted } from "@civicsmith/slice-case-check-forms";
import {
  CASE_FORMAT,
  CASE_LIMITS,
  type CaseDocument,
  CHECKS_VERSION,
  lensFingerprint,
  writeCaseDocument,
} from "@civicsmith/slice-case-document";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import { creditOf, type EvidencePins } from "@civicsmith/slice-case-evidence";
import type { Credit } from "@civicsmith/slice-case-facts";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { stancesTaken } from "@civicsmith/slice-project-stances";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { lastOfficeAct, tiesMark } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { calculationsStated } from "./calculations.ts";
import { type ChainMade, chainStated } from "./chain.ts";
import { declaredMark, declaredTies } from "./concerned.ts";
import { contradictionsStated } from "./conflicts.ts";
import { withEnds } from "./ended.ts";
import { type Heads, headsOf } from "./feeds.ts";
import { groundsPinned } from "./grounds.ts";
import { type LeftOutMade, leftOutStated, numbersFrom } from "./left-out.ts";
import type { Making } from "./making.ts";
import { markingAsked } from "./marking.ts";
import { materialsStated } from "./materials.ts";
import { type OpenMade, openStated } from "./open-words.ts";
import { thinkingStated, tiesStated } from "./opened.ts";
import { ownMatterStated } from "./own-matter.ts";
import { personFactsSaid, personFactsStated } from "./person-facts.ts";
import { type Pins, pinned } from "./pins.ts";
import { rulesApartStated } from "./rule-apart.ts";
import { searchedStated } from "./searched.ts";
import { type Asking, type Beginning, couldBring, holdsMore, Judgement, settled, unsettled } from "./settling.ts";
import { type OfRules, type SlotsRead, slotsStated } from "./slots.ts";
import { isSession, State } from "./state.ts";
import { stillOf } from "./still.ts";
import { barStated, lensStated, peopleStated, previousStated, stakesMark, stakesStated, teamStated } from "./team.ts";
import { timelineStated } from "./timeline.ts";
import { type EventsTold, eventsLeftOut, eventsOut } from "./timeline-out.ts";
import { textsOfNamed } from "./unfree.ts";
import { accept, bytesIn, orElse, refuse } from "./values.ts";
import { citesOf, commentsStated, exclusionsStated, readersStated, STATEMENTS, sentencesStated } from "./words.ts";

type Refused = Extract<Awaited<ReturnType<typeof C.composeCase>>, { readonly ok: false }>["code"];
type Facts = C.CaseComposed["evidence"]["facts"];
/** How often a case is composed again because a source's consent, or a document, moved while it was being composed. */
const ATTEMPTS = 3;
/** The wants that leave the text whole: the case could be stated, but not published. */
const STATED_STILL: ReadonlySet<Wanted["want"]> = new Set([
  "credit_asked",
  "own_matter_stated",
  "person_facts_said",
  "act_told_apart",
  "marking_confirmed",
]);

/** What a case composed was made of, which judging it goes by: all that was read and gathered; the findings with their
 *  strength; the document with an empty part for each that could not be stated (`undrawn`), of which nothing is judged;
 *  what it rests on; and what its owner is told of its rules. */
export type Composition = {
  readonly making: Making;
  readonly chain: ChainMade;
  readonly document: CaseDocument;
  readonly undrawn: ReadonlySet<EvidencePart>;
  readonly pins: Pins;
  readonly ofRules: OfRules | null;
  /** What of the record against its claims it leaves out, `null` where that couldn't be told. */
  readonly left: LeftOutMade | null;
  /** What its owners are told of each event of what they did. */
  readonly events: EventsTold;
  /** The rules on whose open words the draft says something that the case doesn't. */
  readonly openOut: OpenMade["out"];
};
type Composed = { readonly value: C.CaseComposed; readonly of: Composition };
const MADE_OF = Symbol("what a case was made of");
/** What a case that `composeCase` gave was made of. It stays with that object, and no copy of it has any. */
export function compositionOf(composed: C.CaseComposed): Composition {
  const of = (composed as { readonly [MADE_OF]?: Composition })[MADE_OF];
  if (of === undefined) throw new TypeError("case-checks: the case was not given by composeCase");
  return of;
}
const given = ({ value, of }: Composed): C.CaseComposed => Object.defineProperty(value, MADE_OF, { value: of });

type Ctx = Parameters<typeof C.composeCase>[1];
export const composeCase = (checking: C.Checking, ctx: Ctx, asked: C.CaseAsked) =>
  composedHere(State.of(checking), ctx, asked, null);
/** A case composed as it stands, for one act that looks at it and keeps nothing of it: where the feeds stand is not read. */
export const composedToLook = (state: State, ctx: Ctx, asked: C.CaseAsked) =>
  composedHere(state, ctx, asked, NOWHERE_READ);
const NOWHERE_READ: Heads = { feeds: {} as Heads["feeds"], outward_acts: null, determinations: null, acknowledged: 0 };
async function composedHere(
  state: State,
  ctx: Ctx,
  asked: C.CaseAsked,
  read: Heads | null,
): Promise<Outcome<C.CaseComposed, Refused>> {
  for (let attempt = 1; ; attempt++) {
    const refused = doorOf(state, ctx, asked);
    if (refused !== null) return refuse(refused);
    const made = await composedOnce(state, ctx, asked, null, read);
    if (made === null) return refuse("case_too_large");
    // What each source may be shown for is asked last, in the turn that answers (rule: withheld first, consent last).
    const still = stillOf(state, ctx, asked.draft, made.value.evidencePins);
    const moved = still.lapsed.some(({ why }) => why !== "withdrawal_waits");
    if (!moved || attempt === ATTEMPTS) {
      if (!moved && !still.untold) return accept(given(made));
      // Nothing that may be shown no more is given: the documents, and all that is made from them, are unread.
      return accept(given(withoutMaterial(made)));
    }
  }
}
/** Who may have a draft's case composed: a member of its project, in their own session, while the draft is open. */
function doorOf(state: State, ctx: Parameters<typeof C.composeCase>[1], { draft }: C.CaseAsked): Refused | null {
  if (!isSession(ctx)) return "not_a_session";
  const position = state.given.position(ctx, draft.project);
  if (position !== "owner" && position !== "joined") return "draft_unknown";
  const held = draftHeld(state.given.caseDrafts, draft.project, draft.draft);
  if (held === null) return "draft_unknown";
  if (held.stands.as === "published") return "draft_published";
  return held.aside ? "draft_aside" : null;
}

/** What the record gives now for a case already prepared, by the findings, the versions, the rules and the events left out
 *  that it pins: all but what was judged of the moment and the words it was prepared with, its sentences, what was searched and what was opened. */
export async function composedAgain(
  state: State,
  ctx: Parameters<typeof C.composeCase>[1],
  kept: C.CaseKept,
  pins: Pins,
): Promise<Composition | null> {
  const { project, draft, stands } = kept.draft;
  const held = draftHeld(state.given.caseDrafts, project, draft);
  if (held === null) return null;
  const findings = pins.findings.flatMap(({ question, entry, role }) =>
    entry === null || role === null ? [] : [{ key: entry, question, role }],
  );
  const { parts } = held;
  const wordless = Object.fromEntries(
    [...STATEMENTS.filter((part) => part !== "left_out"), "account" as const].map((part) => [
      part,
      { ...parts[part], words: null },
    ]),
  );
  const asked = {
    draft: {
      project,
      draft,
      stands,
      parts: {
        ...parts,
        ...wordless,
        findings: { ...parts.findings, words: findings },
        rules: { ...parts.rules, words: pins.rules.map((rule, place) => ({ key: String(place), rule })) },
        timeline_out: {
          ...parts.timeline_out,
          words: pins.eventsOut.map((event, place) => ({ key: String(place), event })),
        },
      },
      comments: [],
      began: [],
    },
    opens: "closed",
    as: kept.as,
    attested: null,
    at: kept.at,
  } as unknown as C.CaseAsked;
  return (await composedOnce(state, ctx, asked, pins, pins.heads))?.of ?? null;
}

async function composedOnce(
  state: State,
  ctx: Parameters<typeof C.composeCase>[1],
  asked: C.CaseAsked,
  prepared: Pins | null,
  /** Where the feeds stood, where that is known or asked by nobody: finding it reads each from its start. */
  read: Heads | null,
): Promise<Composed | null> {
  const { given } = state;
  const { draft } = asked;
  const chosen = (draft.parts.findings.words ?? []).flatMap(({ key, question, role }) =>
    typeof question === "string"
      ? [
          {
            question: question as QuestionId,
            entry: key,
            role,
            version: prepared?.findings.find((pin) => pin.question === question)?.version ?? null,
          },
        ]
      : [],
  );
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  const rules = (draft.parts.rules.words ?? []).flatMap(({ rule }) => ("unseen" in rule ? [] : [rule]));
  const of = {
    draft: draft.draft,
    case: draft.stands.as === "new_case" ? null : draft.stands.case,
    findings: chosen.map(({ question }) => question),
    rules,
  };
  const heads = read ?? headsOf(state, draft.project, of, ctx);
  const officeAct = prepared?.officeAct ?? lastOfficeAct(given.organisations);
  const taken = stancesTaken(given.stances, ctx, draft.project);
  const stands: ReadonlyMap<Id<string>, string> = taken.ok ? taken.value : new Map();
  const begun = new WeakMap<Making, Begun>();
  const asking: Asking = {
    ...{ state, ctx, asked, prepared, of },
    reach: { project: draft.project, draft: draft.draft, stands: draft.stands, findings: chosen, chosen: rules },
    begin: async (making) => {
      const its = await begins(making, chosen, stands, of);
      begun.set(making, its);
      return its.chain;
    },
  };
  const on = async ({ making }: Beginning): Promise<Composed | null> => {
    const its = begun.get(making);
    if (its === undefined) throw new TypeError("case-checks: a case was composed on from no beginning");
    return composedOn(making, its, { stands, of, heads, officeAct });
  };
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const could = couldBring(asking);
    if (could === null) break;
    const judged = new Judgement(asking, could);
    let from = await settled(asking, judged);
    while (from !== null && from !== "moved") {
      const made = await on(from);
      // More that is held back as its copies are searched sends it back to the rounds.
      if (made === null || !holdsMore(from.making, made.of.document, judged)) return made;
      from = await settled(asking, judged);
    }
    if (from === null) break;
  }
  return on(await unsettled(asking));
}

type OfCase = Parameters<typeof headsOf>[2];
type Chosen = readonly (Asking["reach"]["findings"][number] & { readonly entry: CaseWantEntry })[];
type CaseWantEntry = Extract<Wanted, { readonly want: "in_your_sight" }>["entry"];
type Begun = {
  readonly chain: ChainMade;
  readonly grounds: ReturnType<typeof groundsPinned>;
  readonly absent: C.CaseComposed["absent"];
};
/** The beginning of a composition, which each round makes anew: what is out of sight, and the chain. */
async function begins(
  making: Making,
  chosen: Chosen,
  stands: ReadonlyMap<Id<string>, string>,
  of: OfCase,
): Promise<Begun> {
  const { reach, state } = making;
  // What of the case is out of this member's sight is wanted by the draft's own entry, and nothing else is said of it.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const absent = reach.findings.flatMap(({ entry, seen }) => (entry !== null && !seen ? [entry] : []));
  for (const entry of absent) making.want({ want: "in_your_sight", entry });
  if (reach.withheld && absent.length === 0)
    for (const { entry } of chosen) making.want({ want: "in_your_sight", entry });
  for (const part of reach.unread) making.unread(part);

  // Drawn where none is held yet, since the marks below are made with it.
  state.secret(making.project);
  // Taken before the chain is stated, so that nothing slips between.
  const grounds = groundsPinned(making);
  return { chain: await chainStated(making, stands, of), grounds, absent };
}

/** A case composed on from its beginning, once it is settled what it carries for its rules. */
async function composedOn(
  making: Making,
  { chain, grounds, absent }: Begun,
  {
    stands,
    of,
    heads,
    officeAct,
  }: {
    readonly stands: ReadonlyMap<Id<string>, string>;
    readonly of: OfCase;
    readonly heads: Heads;
    readonly officeAct: number;
  },
): Promise<Composed | null> {
  const { state, ctx, asked, prepared, told } = making;
  const { given } = state;
  const { draft } = asked;
  const materials = await making.part("materials", () => materialsStated(making));
  const calculations = await making.part("calculations", () => calculationsStated(making));
  const inRecord = await making.part("contradictions", () => contradictionsStated(making, chain));
  const timeline = await making.part("timeline", () => timelineStated(making, chain));
  const slots: SlotsRead = await slotsStated(making, chain, of);
  // What a case says of a rule stands at a leg, or in what was determined, which is read by now.
  const { determinations, outcomes } = slots;
  const eventsOf = new Map(
    (slots.ofRules?.acts ?? []).map(({ determination, event }) => [String(determination), event]),
  );
  const ofRules = () =>
    rulesApartStated(making, chain, { determinations: determinations ?? [], outcomes: outcomes ?? [] }, eventsOf);
  const contradictions = await making.part("contradictions", () => inRecord && [...inRecord, ...ofRules()]);
  // canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
  const searched =
    prepared !== null
      ? null
      : await making.part("searched", () => searchedStated(making, chain, materials, calculations));
  const team = teamStated(making);
  const stakes = await making.part("stakes", () => stakesStated(making));
  const previous = await making.part("previous", () => previousStated(making));
  const bar = await making.part("bar", () => barStated(making));
  const lens = await making.part("lens", () => lensStated(making));
  const exclusions = exclusionsStated(making);
  const people = await making.part("people", () => peopleStated(making));
  const personFacts = personFactsStated(making);

  // Its cites have their places once all that they may name is stated.
  const open = slots.determinations === null ? null : openStated(making, slots.determinations);

  const publisher = making.credit({ publishing: ctx.caller });
  // The ties have no part of their own among the evidence: one that can't be read is wanted with the persons.
  const concerning = { findings: chain.pins, calculations: making.rests.calculations, concerned: chain.concerned };
  const ties = await making.part("people", () => {
    const declared = declaredTies(state, ctx, concerning);
    return declared === null ? null : tiesStated(making, publisher, declared);
  });

  const drawn: Facts = {
    method: { grading: GRADING_VERSION, checks: CHECKS_VERSION },
    team,
    risk: slots.risk,
    stakes,
    previous: previous?.previous ?? null,
    bar: bar?.bar ?? null,
    findings: chain.findings,
    chain: chain.chain,
    materials,
    calculations,
    searched,
    timeline,
    actions: slots.actions,
    determinations: open?.determinations ?? null,
    outcomes: slots.outcomes,
    lens,
    contradictions,
    people,
    ...(personFacts.length === 0 ? {} : { personFacts }),
  };
  const withheld = [
    ...new Set(
      told.materials.flatMap((one): Sha256Hex[] => {
        const stated = making.stated(one.material);
        return stated?.source.withheld ? [stated.own] : [];
      }),
    ),
  ];
  const unnumbered = documentOf(making, drawn, exclusions, withheld, publisher, ties);
  const numbered = await making.part("determinations", () => numbersFrom(making, chain, unnumbered));
  const without = { ...unnumbered, determinations: numbered ?? [] };
  const events = eventsLeftOut(making, chain, slots.events);
  // Of a case whose findings can't be stated nothing is said to be left out; what can't be told of the rest is wanted.
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const left = making.undrawn.has("chain")
    ? null
    : await leftOutStated(making, chain, without, slots.rulesLeftOut, events.named).catch(() => making.unread("chain"));
  const legs = left === null || left.named.length === 0 ? {} : { chain: withEnds(without.chain, left.named) };
  const says = { ...legs, ...(left === null || left.stated === null ? {} : { leftOut: left.stated }) };
  const acts = drawn.determinations === null ? null : numbered;
  const facts: Facts = {
    ...drawn,
    determinations: acts,
    ...says,
    ...(making.undrawn.has("chain") ? { chain: null } : {}),
  };
  const whole: CaseDocument = { ...without, ...says };
  const isStated =
    ties !== null && making.undrawn.size === 0 && !making.wants.some(({ want }) => !STATED_STILL.has(want));
  const document = isStated && prepared === null ? whole : null;
  if (prepared === null) personFactsSaid(making, whole);
  // A case already prepared is judged by its own words, by whoever holds them.
  if (prepared === null) ownMatterStated(making, document ?? (facts as unknown as Partial<CaseDocument>));
  if (document !== null) markingAsked(making, document);
  const text = document === null ? null : writeCaseDocument(document);
  if (text !== null && bytesIn(text) > CASE_LIMITS.documentBytes) return null;

  const credited = making.credited();
  const evidencePins: readonly EvidencePins[] = [told.pins, creditOf(given.evidencing, draft, credited.of).pins];
  const all: Omit<Pins, "namedTexts"> = {
    ...making.rests,
    form: 10,
    ...(making.judged?.pins(making) ?? { heldBack: [], judgedAlone: [], givenAlone: [] }),
    format: CASE_FORMAT,
    checks: CHECKS_VERSION,
    by: ctx.caller,
    project: draft.project,
    draft: draft.draft,
    case: of.case,
    heads,
    officeAct,
    stands: [...stands],
    findings: chain.pins,
    rules: of.rules,
    eventsOut: eventsOut(asked),
    concerned: chain.concerned,
    grounds: chain.pins.some(({ origins }) => origins === null) ? grounds : null,
    materials: making.materialPins(),
    ties: tiesMark(given.organisations, draft.project),
    declared: orElse(() => declaredMark(state, ctx, concerning), null),
    stakes: stakesMark(state, draft.project),
    acts: slots.acts,
    determinations: slots.stated,
    named: slots.named,
    rowed: slots.rowed,
    causes: slots.causes,
    actsBy: slots.actsBy,
    carried: slots.carried,
    leftOut: { ...making.rests.leftOut, ...slots.leftOut },
    against: left?.marks ?? null,
    out: left?.out ?? [],
    said: left?.said ?? [],
  };
  const pins: Pins = { ...all, namedTexts: orElse(() => textsOfNamed(state, all), null) };
  const value: C.CaseComposed = {
    asked,
    document,
    text,
    evidence: { facts, undrawn: [...making.undrawn] },
    cites: citesOf(making),
    absent,
    wants: making.wants,
    withheld,
    files: making.files,
    notes: making.notes,
    pins: pinned(pins),
    evidencePins,
  };
  return {
    value,
    of: {
      ...{ making, chain, document: whole, undrawn: making.undrawn, pins, ofRules: slots.ofRules, left },
      events: events.told,
      openOut: open?.out ?? [],
    },
  };
}

/** The document as it stands, with an empty part for each that can't be stated. The sentences come first: one that no
 *  case can carry is itself wanted. */
function documentOf(
  making: Making,
  facts: Facts,
  exclusions: CaseDocument["exclusions"],
  withheld: readonly Sha256Hex[],
  publisher: Credit,
  ties: CaseDocument["ties"] | null,
): CaseDocument {
  const { draft, as, at, opens } = making.asked;
  const { title, addressed, area, related_work: related } = draft.parts;
  const statements = Object.fromEntries(
    STATEMENTS.map((part) => [part, sentencesStated(making, part)]),
  ) as CaseDocument["statements"];
  const account = sentencesStated(making, "account");
  const readers = readersStated(making);
  const comments = commentsStated(making);
  for (const part of draft.began) making.draftedPart(part);
  const document: Omit<CaseDocument, "machineDrafts"> = {
    ...filled(making, facts),
    format: CASE_FORMAT,
    language: "en",
    // A new case is composed as though it had an id already: whoever asked knows by `asked` that it has none.
    case: as?.case ?? NO_CASE_YET,
    edition: as?.edition ?? (draft.stands.as === "new_case" ? 1 : draft.stands.edition),
    project: making.project,
    // What a member hasn't written yet stands empty, and the document's own checks tell of it.
    title: title.words ?? "",
    addressed: addressed.words ?? { to: "", for: "" },
    area: area.words ?? "",
    relatedWork: related.words ?? [],
    publisher,
    preparedAt: making.moment(at),
    ...readers,
    statements,
    account,
    exclusions,
    ties: ties ?? [{ by: publisher, at: making.moment(at), signs: true, ties: [] }],
    comments,
    thinking: [],
  };
  // What is opened is judged beside the rest, since words that the case quotes are spared.
  const thinking =
    opens === "public" ? thinkingStated(making, withheld, { ...document, machineDrafts: making.drafted() }) : [];
  return { ...document, machineDrafts: making.drafted(), thinking };
}
const NOBODY: Credit = { level: "team" };
const LEVEL = { outcome: "no_subjects", subjects: 0, looked: 0, neverLooked: 0, unidentified: 0, lastLooked: null };
/** What stands for a part that could not be stated. Every one is in `undrawn`, and nothing is judged of it. */
const EMPTY = {
  team: { slug: "", address: "" },
  risk: "undetermined",
  stakes: { team: null, matter: null },
  previous: null,
  bar: null,
  findings: [],
  chain: [],
  materials: [],
  calculations: [],
  searched: { levels: { documents: LEVEL, content: LEVEL, internet: LEVEL, meaning: LEVEL }, looks: [] },
  timeline: { theyDid: [], weDid: [] },
  actions: [],
  determinations: [],
  outcomes: [],
  lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
  contradictions: [],
  people: [],
} as const;
/** The evidence in the document's own form. What an owner has still to acknowledge or to say is wanted, and stands here
 *  so that the rest of its part can be judged. */
type Filled = Pick<CaseDocument, EvidencePart | "leftOut">;
function filled(making: Making, facts: Facts): Filled {
  const drawn = Object.fromEntries(
    Object.entries(facts).map(([part, one]) => [
      part,
      one === null && part in EMPTY ? EMPTY[part as keyof typeof EMPTY] : one,
    ]),
  ) as unknown as Filled;
  const at = making.moment(making.asked.at);
  return {
    ...drawn,
    contradictions: drawn.contradictions.map((one) => ({
      ...one,
      acknowledged: one.acknowledged ?? { by: NOBODY, at },
    })) as CaseDocument["contradictions"],
    materials: drawn.materials.map((one) =>
      one.source !== null && "withheld" in one.source && one.source.knows === null
        ? { ...one, source: { ...one.source, knows: { notSafeToSay: true } } }
        : one,
    ) as CaseDocument["materials"],
  };
}
/** The case and edition a draft is to be, as far as the published record gives them: `null` for a new case, which has no
 *  id until it is prepared. */
export const editionOf = ({ stands }: Pick<C.CaseKept["draft"], "stands">): C.CaseAsked["as"] =>
  stands.as === "new_case" ? null : { case: stands.case, edition: stands.edition };
/** The id that a case composed before it has one is written with, of the form every case's has. */
const NO_CASE_YET = "CASE-2000-0000000000000000" as Id<"CASE">;

/** A case composed whose documents may not be shown: what is made from them is unread, a search for what one of them names
 *  too, and the acts, since an escalation is told of only beside an outcome that the case states. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
function withoutMaterial({ value: made, of }: Composed): Composed {
  const gone: readonly EvidencePart[] = [
    "chain",
    "findings",
    "materials",
    "calculations",
    "timeline",
    "contradictions",
    "searched",
    "determinations",
    "outcomes",
    "actions",
    "risk",
  ];
  const { undrawn } = made.evidence;
  // What was left out of what was determined goes with it.
  const { leftOut: _, ...facts } = made.evidence.facts;
  const { leftOut: __, ...document } = of.document;
  const empty = Object.fromEntries(gone.map((part) => [part, EMPTY[part as keyof typeof EMPTY]]));
  const value: C.CaseComposed = {
    ...made,
    document: null,
    text: null,
    evidence: {
      facts: { ...facts, ...Object.fromEntries(gone.map((part) => [part, null])) } as Facts,
      undrawn: [...new Set([...undrawn, ...gone])],
    },
    wants: [
      ...made.wants.filter((one) => one.want !== "readable" || one.part !== "materials"),
      { want: "readable", part: "materials", told: "readers" },
    ],
    files: [],
    notes: [],
  };
  return {
    value,
    of: {
      ...of,
      document: { ...document, ...empty } as CaseDocument,
      undrawn: new Set([...of.undrawn, ...gone]),
      // The case says nothing of its rules, so nobody is told what it says of them.
      ofRules: null,
      left: null,
      events: [],
      openOut: [],
    },
  };
}
