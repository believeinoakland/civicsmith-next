// The tools an AI of the assistant's may be offered: each op by its owner's own handle, with what it is for, what the words
// of its answer are of, and, of one that proposes, what came of it and how it is found again. A run has those of its
// part alone (`PART_USES` of `slice/run-kinds`), 128 at the most in all: the fewest that any provider was found to take
// as its documents were read on 27 December 2026 (Google's and Mistral's say 128; OpenAI's, DeepSeek's and Anthropic's
// state no such number for tools given outright).
import { requestCapture } from "@civicsmith/intake-gathering";
import {
  cellsIn,
  compareCaptures,
  contentOf,
  documentsNaming,
  openReadingProposals,
  proposeReading,
} from "@civicsmith/intake-interpretation";
import { heldDocument, linksOf, suggestHeldCapture } from "@civicsmith/intake-review";
import { besideText, readText, unreadOf } from "@civicsmith/intake-text";
import { flagForRedaction } from "@civicsmith/intake-withholding";
import { projectStanding } from "@civicsmith/kernel-authority";
import { type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { profiles } from "@civicsmith/kernel-instance";
import { actionKinds, correspondence } from "@civicsmith/slice-action";
import { actions, clocks, openActionProposals, proposeForAction, readAction } from "@civicsmith/slice-action-dates";
import { openStatementProposals, proposeStatements, readLens } from "@civicsmith/slice-bias";
import { openDraftings, proposeDrafting, readDraft } from "@civicsmith/slice-case-drafts";
import { openSuggestedVersions, readVersion, suggestVersion, versionsOf } from "@civicsmith/slice-citing";
import { contentOfDocument, proposeCitable, readContent, readObservation } from "@civicsmith/slice-content";
import { candidates, readCandidate } from "@civicsmith/slice-contradiction";
import {
  openRecommendations,
  pairsToJudge,
  proposeJudgment,
  recommendRespects,
} from "@civicsmith/slice-contradiction-acts";
import { openTheories, proposeTheory } from "@civicsmith/slice-counsel-packets";
import {
  comparisonFrom,
  determinations,
  openComparisons,
  proposeComparison,
  readDetermination,
} from "@civicsmith/slice-determinations";
import { openSuggestedResponses, suggestResponse } from "@civicsmith/slice-docket-inbox";
import { openFilingsProposals, proposeForFilings, readOutgoing } from "@civicsmith/slice-filings";
import { browse, findInThis, search, vocabulary } from "@civicsmith/slice-find";
import { follows, openFollowProposals, proposeFollow } from "@civicsmith/slice-following";
import { guidesInForce, openGuideProposals, procedureGuides, proposeGuide } from "@civicsmith/slice-guides";
import { importedCases, importedFindings } from "@civicsmith/slice-import";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { type LookGiven, readFrontier } from "@civicsmith/slice-looks";
import { watches } from "@civicsmith/slice-operations";
import { optionProposals, planTimeline, proposeOption } from "@civicsmith/slice-plan-replies";
import { plans, readActionPlan } from "@civicsmith/slice-plans";
import { accounts, selection } from "@civicsmith/slice-project-journal";
import { projectBar, readStance, stances } from "@civicsmith/slice-project-stances";
import { gapsOf, progressOf, readProject } from "@civicsmith/slice-projects";
import { listCases, readCase } from "@civicsmith/slice-public-read";
import { questions, readQuestion, restingOn, strengthOf } from "@civicsmith/slice-question-reading";
import { reevaluationOf } from "@civicsmith/slice-reevaluation";
import { openRegisterProposals, proposeForRegisters } from "@civicsmith/slice-register-imports";
import { registers } from "@civicsmith/slice-register-list";
import { readRow, searchRegisters } from "@civicsmith/slice-registers";
import { type ToolGiven } from "@civicsmith/slice-run-kinds";
import { readWebPage, searchWeb } from "@civicsmith/slice-run-web";
import { alikeSteps, openStepProposals, proposeStep, readStep, steps } from "@civicsmith/slice-steps";
import { openStandingProposals, proposeStanding } from "@civicsmith/slice-sweeps";
import {
  hypotheses,
  noticedFindings,
  openHypothesisProposals,
  proposeHypothesis,
  surfaceNoticed,
} from "@civicsmith/slice-understanding";
import { calculationsOf, readCalculation, trialEvaluation } from "@civicsmith/substrate-analysis";
import { expectedMeetings, proposeDeadline } from "@civicsmith/substrate-calendar";
import { contractValue, readContract } from "@civicsmith/substrate-contracts";
import { readTable, tablesHeld } from "@civicsmith/substrate-datasets";
import {
  concerns,
  entityByIdentifier,
  namingDocuments,
  readEntity,
  subjectsNamed,
} from "@civicsmith/substrate-entities";
import { judgmentsIn, readJudgment, readProceeding } from "@civicsmith/substrate-judgments";
import { laws, readProvision } from "@civicsmith/substrate-law";
import {
  factsFromPassage,
  followFlow,
  moneyOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
} from "@civicsmith/substrate-money";
import { bindsAt, proposals, proposeToNorms, readNorm } from "@civicsmith/substrate-norm-binding";
import { inForceAt, normsIn } from "@civicsmith/substrate-norms";
import {
  obligationsOf,
  occurrencesOf,
  openObligationsProposals,
  proposeToObligations,
  readObligation,
} from "@civicsmith/substrate-obligations";
import {
  careerOf,
  holderAt,
  linesOf,
  openOrganisationsProposals,
  proposeToOrganisations,
  readLine,
} from "@civicsmith/substrate-organisations";
import { personFactsOf } from "@civicsmith/substrate-people";
import { readPolicy } from "@civicsmith/substrate-policies";
import { readStandard } from "@civicsmith/substrate-standards";
import { connectionsOf, proposeForTheme, themes } from "@civicsmith/substrate-ties";
import {
  datedFactsFor,
  eventsFor,
  openTimeProposals,
  proposeToTime,
  readEvent,
  timeline,
  whoWasSent,
} from "@civicsmith/substrate-time";
import { explore } from "@civicsmith/substrate-traverse";
import { type Known, named, namedInPublic } from "./named.ts";

type Json = JsonValue;
type Of<U extends ToolGiven["use"]> = Extract<ToolGiven, { readonly use: U }>;
type ReadsOf = Of<"read">["reads"];
type Proposing = Extract<ToolGiven, { readonly proposes: object }>;
type ProposesOf = Proposing["proposes"];
type Open = NonNullable<ProposesOf["open"]>;
type As = ReturnType<ProposesOf["made"]>;

const isObject = (value: unknown): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A field within a value, by its names in turn; `null` where there is none. */
const at = (value: Json, ...names: readonly string[]): Json =>
  names.reduce<Json>((held, name) => (isObject(held) ? (held[name] ?? null) : null), value);
/** A field that is text. */
const textAt = (value: Json, ...names: readonly string[]): string | null => {
  const held = at(value, ...names);
  return typeof held === "string" ? held : null;
};
const itemsOf = (answer: Json): readonly Json[] => {
  const items = Array.isArray(answer) ? answer : at(answer, "items");
  return Array.isArray(items) ? items : [];
};

// ---- what only looks ----

/** What tells how things of the record stand, as members and code wrote them. No count is among them, since it names
 *  nothing by which it could be told who may see it; nor what is answered to a member alone. */
const OF_THE_RECORD: readonly unknown[] = [
  projectStanding,
  profiles,
  contentOf,
  documentsNaming,
  cellsIn,
  compareCaptures,
  heldDocument,
  unreadOf,
  calculationsOf,
  readCalculation,
  trialEvaluation,
  expectedMeetings,
  proposeDeadline,
  readContract,
  contractValue,
  tablesHeld,
  readTable,
  subjectsNamed,
  readEntity,
  entityByIdentifier,
  readProceeding,
  judgmentsIn,
  readJudgment,
  laws,
  readProvision,
  readFact,
  factsFromPassage,
  followFlow,
  moneyOf,
  readNorm,
  bindsAt,
  normsIn,
  inForceAt,
  readObligation,
  occurrencesOf,
  obligationsOf,
  readLine,
  holderAt,
  careerOf,
  linesOf,
  personFactsOf,
  readPolicy,
  readStandard,
  connectionsOf,
  themes,
  readEvent,
  datedFactsFor,
  timeline,
  whoWasSent,
  eventsFor,
  explore,
  actionKinds,
  correspondence,
  actions,
  readAction,
  clocks,
  readLens,
  readDraft,
  versionsOf,
  readVersion,
  contentOfDocument,
  readObservation,
  candidates,
  readCandidate,
  pairsToJudge,
  determinations,
  readDetermination,
  comparisonFrom,
  readOutgoing,
  search,
  browse,
  findInThis,
  vocabulary,
  follows,
  guidesInForce,
  procedureGuides,
  readFrontier,
  watches,
  planTimeline,
  plans,
  readActionPlan,
  accounts,
  selection,
  stances,
  readStance,
  projectBar,
  readProject,
  gapsOf,
  progressOf,
  questions,
  readQuestion,
  restingOn,
  strengthOf,
  reevaluationOf,
  registers,
  searchRegisters,
  readRow,
  steps,
  readStep,
  alikeSteps,
  hypotheses,
  noticedFindings,
];
/** What the team has published, or was brought in as published elsewhere. */
const PUBLISHED: readonly unknown[] = [listCases, readCase, importedCases, importedFindings];
/** The four ops that give a document's own words, each stretch with the address of its place as a person reads it, by
 *  which the assistant names it. Words at one place stand together, so that a page is read as one. */
const placed = (parts: readonly { readonly address: string | null; readonly words: string | null }[]) => {
  const by = new Map<string, string[]>();
  for (const { address, words } of parts) {
    if (address === null || words === null || words.trim() === "") continue;
    by.set(address, [...(by.get(address) ?? []), words]);
  }
  return [...by].map(([address, words]) => ({ address, words: words.join("\n") }));
};
const OWN_WORDS: readonly (readonly [op: unknown, parts: (args: Json, answer: Json) => ReturnType<typeof placed>])[] = [
  [
    readText,
    (_args, answer) =>
      placed(itemsOf(answer).map((unit) => ({ address: textAt(unit, "place", "ref"), words: textAt(unit, "text") }))),
  ],
  [
    besideText,
    (_args, answer) =>
      placed(
        itemsOf(answer).map((item) => ({
          address: textAt(item, "place", "ref") ?? textAt(item, "from", "ref") ?? textAt(item, "of"),
          words: textAt(item, "text") ?? textAt(item, "target") ?? textAt(item, "name"),
        })),
      ),
  ],
  // A page's links are listed as one, each as it is written and as it leads.
  [
    linksOf,
    (_args, answer) =>
      placed(
        itemsOf(answer).flatMap((link) => [
          { address: "links", words: textAt(link, "written") },
          { address: "links", words: textAt(link, "address") },
        ]),
      ),
  ],
  [
    readContent,
    (_args, answer) => placed([{ address: textAt(answer, "address"), words: textAt(answer, "text", "words") }]),
  ],
];

/** What looks for one thing of the registry through every document that this call may see, and at which level. By words,
 *  a run's search is no look, since the log keeps none of a run's words. */
// canon:arfq6z — What each level's looks record
const LOOKS: readonly (readonly [op: unknown, level: LookGiven["level"]])[] = [
  [concerns, "meaning"],
  [namingDocuments, "content"],
];
/** The look one of them was, or `null` where it can't be said whether the thing is there: nothing was found, and
 *  something was left out or more is still to be read. */
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
function lookOf(level: LookGiven["level"], now: () => Instant, args: Json, answer: Json): LookGiven | null {
  const entity = textAt(args, "entity");
  const isFound = itemsOf(answer).length > 0;
  const isWhole = at(args, "after") === null && at(answer, "next") === null && at(answer, "membersOnly") === null;
  if (entity === null || (!isFound && !isWhole)) return null;
  return {
    at: now(),
    level,
    // The run's own id takes the place of this one as the look is kept.
    authority: { kind: "run", act: "" as Id<string> },
    subject: { kind: "entity", entity: entity as Id<string> },
    // What was found is not named: a document limited to some projects would hide the look from everybody else.
    state: isFound ? "partial" : "looked_absent",
    governed: false,
    ...{ condition: null, bound: null, result: null, change: null, detail: null },
  };
}

// ---- what proposes ----

/** Whether something is held as it was sent: every field that both have reads the same, and one of them at least does.
 *  Its owner may keep it with fields of its own beside, or leave out what the call may not see. */
function isAlike(held: Json, sent: Json): boolean {
  if (typeof held === "string" && typeof sent === "string") return held.trim() === sent.trim();
  if (Array.isArray(held) && Array.isArray(sent))
    return held.length === sent.length && held.every((one, n) => isAlike(one, sent[n] as Json));
  if (isObject(held) && isObject(sent)) {
    const both = Object.keys(sent).filter((name) => name in held);
    const isEmpty = Object.keys(sent).length === 0 && Object.keys(held).length === 0;
    return isEmpty || (both.length > 0 && both.every((name) => isAlike(held[name] as Json, sent[name] as Json)));
  }
  return held === sent;
}

/** The most that any owner lists at once. */
const PAGE = 200;
const proposalOf = (id: string | null): As => (id === null ? null : ({ proposal: id } as As));
const thingOf = (id: string | null): As => (id === null ? null : ({ thing: id } as As));
/** What an op answers that holds each proposal apart (`ProposalHeld` of `kernel/work`). */
const held: ProposesOf["made"] = (answer) => proposalOf(textAt(answer, "proposal"));

/** How a proposal is found among the open ones its owner lists, as `kernel/work` has every owner list them: the run's
 *  newest of the same content. `more` is what this owner asks besides, or otherwise. */
const listed = (op: unknown, more: (proposal: Json) => { readonly [name: string]: Json } = () => ({})): Open => ({
  op: op as Open["op"],
  args: (sent) => ({ request: at(sent, "request"), after: null, limit: PAGE, ...more(at(sent, "proposal")) }),
  same: (answer, sent, _run, isOurs) => {
    const request = textAt(sent, "request");
    const found = itemsOf(answer)
      .filter(
        (one) =>
          at(one, "machine") === true &&
          // Of a reading, only whoever asked is told which request it answers.
          [null, request].includes(textAt(one, "request")) &&
          isAlike(at(one, "proposal"), at(sent, "proposal")) &&
          isOurs(textAt(one, "id") ?? "", textAt(one, "by")),
      )
      .sort((a, b) => String(at(a, "at")).localeCompare(String(at(b, "at"))));
    const last = found.at(-1);
    return last === undefined ? null : { as: proposalOf(textAt(last, "id")) };
  },
});

/** The one question a proposed step is for, or `null` where it is for several or none. */
function questionOfStep(proposal: Json): Json {
  const questions = at(proposal, "place", "questions");
  return (
    at(proposal, "question") ?? (Array.isArray(questions) && questions.length === 1 ? (questions[0] as Json) : null)
  );
}

type Proposal = readonly [op: unknown, use: Proposing["use"], open: Open | null, made?: ProposesOf["made"]];
/** Each op that proposes. Where `open` is `null` its owner holds one of a thing, and given the same again makes no
 *  second. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
const PROPOSALS: readonly Proposal[] = [
  [proposeCitable, "propose_passage", null, (answer) => thingOf(textAt(answer, "address"))],
  [proposeForTheme, "propose_connection", null],
  [suggestHeldCapture, "propose_connection", null, (answer) => thingOf(textAt(answer, "suggestion"))],
  [suggestResponse, "propose_connection", listed(openSuggestedResponses)],
  [
    proposeReading,
    "propose_reading",
    listed(openReadingProposals, (reading) => ({ request: null, document: at(reading, "document") })),
  ],
  [proposeStatements, "propose_reading", listed(openStatementProposals)],
  [proposeToMoney, "propose_reading", listed(openMoneyProposals)],
  [
    proposeToNorms,
    "propose_reading",
    {
      ...listed(proposals),
      args: (sent) => ({
        ...{ project: at(sent, "proposal", "norm", "project"), state: "open", after: null, limit: PAGE },
      }),
    },
  ],
  [proposeToObligations, "propose_reading", listed(openObligationsProposals)],
  [proposeToOrganisations, "propose_reading", listed(openOrganisationsProposals)],
  [proposeToTime, "propose_reading", listed(openTimeProposals)],
  [surfaceQuestion, "propose_question", null, (answer) => thingOf(textAt(answer, "question"))],
  [surfaceNoticed, "propose_question", null, (answer) => thingOf(textAt(answer, "question"))],
  [
    suggestVersion,
    "propose_version",
    listed(openSuggestedVersions, (proposal) => ({ question: at(proposal, "question") })),
  ],
  [
    proposeHypothesis,
    "propose_hypothesis",
    listed(openHypothesisProposals, (proposal) => ({ question: at(proposal, "question") })),
  ],
  [proposeStep, "propose_step", listed(openStepProposals, (proposal) => ({ question: questionOfStep(proposal) }))],
  [
    proposeJudgment,
    "propose_judgment",
    null,
    // Of a pair for members alone nothing is told but that.
    (answer) => proposalOf(textAt(answer, "proposal")) ?? thingOf(textAt(answer, "candidate")),
  ],
  [recommendRespects, "propose_judgment", listed(openRecommendations)],
  [proposeComparison, "propose_comparison", listed(openComparisons)],
  [
    proposeOption,
    "propose_option",
    {
      op: optionProposals as unknown as Open["op"],
      args: (sent, run) => ({ plan: at(sent, "proposal", "plan"), run }),
      same: (answer, sent, run) => {
        const options = at(answer, "proposals");
        const found = (Array.isArray(options) ? options : []).find(
          (one) => at(one, "run") === run && isAlike(at(one, "states"), at(sent, "proposal")),
        );
        return found === undefined ? null : { as: proposalOf(textAt(found, "proposal")) };
      },
    },
  ],
  [proposeDrafting, "propose_account", listed(openDraftings, (drafting) => ({ project: at(drafting, "project") }))],
  [proposeForAction, "propose_for_action", listed(openActionProposals)],
  [proposeForFilings, "propose_for_filing", listed(openFilingsProposals)],
  [proposeTheory, "propose_for_filing", listed(openTheories)],
  [proposeStanding, "propose_standing", listed(openStandingProposals)],
  [proposeFollow, "propose_standing", listed(openFollowProposals)],
  [proposeForRegisters, "propose_standing", listed(openRegisterProposals)],
  [proposeGuide, "propose_guide", listed(openGuideProposals)],
  [
    flagForRedaction,
    "propose_redaction",
    null,
    // The places are in the document, and have no id of their own.
    (answer, sent) => (at(answer, "flagged") === 0 ? null : ({ within: textAt(sent, "document") } as As)),
  ],
];

/** Takes what the root knows of an id and the clock, and returns the tools. */
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export function toolsGiven(known: Known, now: () => Instant): readonly ToolGiven[] {
  const [ofRecord, ofPublic] = [named(known), namedInPublic(known)];
  const plainly =
    (of: typeof ofRecord): ReadsOf =>
    (args, answer) => ({ ...of(args, answer), own: null, look: null });
  const reads = (op: unknown, of: ReadsOf): ToolGiven => ({
    op: op as Of<"read">["op"],
    use: "read",
    reads: of,
    proposes: null,
  });
  return [
    ...OF_THE_RECORD.map((op) => reads(op, plainly(ofRecord))),
    ...PUBLISHED.map((op) => reads(op, plainly(ofPublic))),
    ...OWN_WORDS.map(([op, parts]) =>
      reads(op, (args, answer) => {
        const document = textAt(args, "document") as Id<string> | null;
        const own = parts(args, answer);
        return {
          ...ofRecord(args, answer),
          own: document === null || own.length === 0 ? null : { document, parts: own },
          look: null,
        };
      }),
    ),
    ...LOOKS.map(([op, level]) =>
      reads(op, (args, answer) => ({
        ...ofRecord(args, answer),
        own: null,
        look: lookOf(level, now, args, answer),
      })),
    ),
    { op: searchWeb as unknown as Of<"web">["op"], use: "web", reads: null, proposes: null },
    { op: readWebPage as unknown as Of<"web">["op"], use: "web", reads: null, proposes: null },
    { op: requestCapture as unknown as Of<"capture">["op"], use: "capture", reads: null, proposes: null },
    ...PROPOSALS.map(
      ([op, use, open, made = held]): ToolGiven => ({
        op: op as Proposing["op"],
        use,
        reads: plainly(ofRecord),
        proposes: { made, names: (sent) => ofRecord(sent), open },
      }),
    ),
  ];
}
