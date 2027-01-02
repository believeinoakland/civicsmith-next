// The tools an AI of the assistant's may be offered: each op by its owner's own handle, with what it is for, what the words
// of its answer are of, and, of one that proposes, what came of it and how it is found again. A run has those of its
// part alone (`PART_USES` of `slice/run-kinds`), 128 at the most in all: the fewest that any provider was found to take
// as its documents were read on 27 December 2026 (Google's and Mistral's say 128; OpenAI's, DeepSeek's and Anthropic's
// state no such number for tools given outright).
import type { AiPart } from "@civicsmith/found-ai-gate";
import { requestCapture } from "@civicsmith/intake-gathering";
import {
  cellsIn,
  compareCaptures,
  contentOf,
  openReadingProposals,
  proposeReading,
  READING_FREE_WORDS,
} from "@civicsmith/intake-interpretation";
import { heldDocument, linksOf, SUGGESTION_FREE_WORDS, suggestHeldCapture } from "@civicsmith/intake-review";
import { besideText, readText, unreadOf } from "@civicsmith/intake-text";
import { FLAG_FREE_WORDS, flagForRedaction } from "@civicsmith/intake-withholding";
import { canonicalJson, type Id, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { correspondence } from "@civicsmith/slice-action";
import {
  ACTION_FREE_WORDS,
  actions,
  clocks,
  openActionProposals,
  proposeForAction,
  readAction,
} from "@civicsmith/slice-action-dates";
import { openStatementProposals, proposeStatements, readLens } from "@civicsmith/slice-bias";
import { DRAFTING_FREE_WORDS, openDraftings, proposeDrafting, readDraft } from "@civicsmith/slice-case-drafts";
import {
  openSuggestedVersions,
  readVersion,
  suggestVersion,
  VERSION_FREE_WORDS,
  versionsOf,
} from "@civicsmith/slice-citing";
import {
  CITABLE_FREE_WORDS,
  contentOfDocument,
  proposeCitable,
  readContent,
  readObservation,
} from "@civicsmith/slice-content";
import { readCandidate } from "@civicsmith/slice-contradiction";
import {
  JUDGMENT_FREE_WORDS,
  openRecommendations,
  pairsToJudge,
  proposeJudgment,
  RECOMMENDATION_FREE_WORDS,
  recommendRespects,
} from "@civicsmith/slice-contradiction-acts";
import { openTheories, proposeTheory, THEORY_FREE_WORDS } from "@civicsmith/slice-counsel-packets";
import {
  COMPARISON_FREE_WORDS,
  comparisonFrom,
  determinations,
  openComparisons,
  proposeComparison,
  readDetermination,
} from "@civicsmith/slice-determinations";
import { openSuggestedResponses, RESPONSE_FREE_WORDS, suggestResponse } from "@civicsmith/slice-docket-inbox";
import { FILINGS_FREE_WORDS, openFilingsProposals, proposeForFilings, readOutgoing } from "@civicsmith/slice-filings";
import { browse, findInThis, search } from "@civicsmith/slice-find";
import { FOLLOW_FREE_WORDS, openFollowProposals, proposeFollow } from "@civicsmith/slice-following";
import {
  GUIDE_FREE_WORDS,
  guidesInForce,
  openGuideProposals,
  procedureGuides,
  proposeGuide,
} from "@civicsmith/slice-guides";
import { importedFindings } from "@civicsmith/slice-import";
import { QUESTION_FREE_WORDS, surfaceQuestion } from "@civicsmith/slice-inquiry";
import { type LookGiven, readFrontier } from "@civicsmith/slice-looks";
import { readNormAnswers } from "@civicsmith/slice-norm-answers";
import {
  legalBeside,
  OPTION_FREE_WORDS,
  optionProposals,
  planTimeline,
  proposeOption,
} from "@civicsmith/slice-plan-replies";
import { plans, readActionPlan } from "@civicsmith/slice-plans";
import { accounts, selection } from "@civicsmith/slice-project-journal";
import { projectBar, readStance, stances } from "@civicsmith/slice-project-stances";
import { gapsOf, progressOf, readProject } from "@civicsmith/slice-projects";
import { listCases, readCaseWords } from "@civicsmith/slice-public-read";
import { questions, readQuestion, restingOn, strengthOf } from "@civicsmith/slice-question-reading";
import { reevaluationOf } from "@civicsmith/slice-reevaluation";
import { openRegisterProposals, proposeForRegisters, REGISTERS_FREE_WORDS } from "@civicsmith/slice-register-imports";
import { REGISTERS_WAIT, registers } from "@civicsmith/slice-register-list";
import { readRow, searchRegisters } from "@civicsmith/slice-registers";
import type { MembersOnlyUncounted, ToolGiven } from "@civicsmith/slice-run-kinds";
import { readWebPage, searchWeb } from "@civicsmith/slice-run-web";
import { alikeSteps, openStepProposals, proposeStep, readStep, STEP_FREE_WORDS, steps } from "@civicsmith/slice-steps";
import { openStandingProposals, proposeStanding, STANDING_FREE_WORDS } from "@civicsmith/slice-sweeps";
import {
  HYPOTHESIS_FREE_WORDS,
  hypotheses,
  noticedFindings,
  openHypothesisProposals,
  proposeHypothesis,
  surfaceNoticed,
} from "@civicsmith/slice-understanding";
import { calculationsOf, readCalculation, readWorkbook, trialEvaluation } from "@civicsmith/substrate-analysis";
import {
  ANALYSIS_FREE_WORDS,
  openAnalysisProposals,
  proposeToAnalysis,
} from "@civicsmith/substrate-analysis-proposals";
import { workOutDeadline } from "@civicsmith/substrate-calendar";
import { readContract } from "@civicsmith/substrate-contracts";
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
  MONEY_FREE_WORDS,
  moneyOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
} from "@civicsmith/substrate-money";
import { bindsAt, NORMS_FREE_WORDS, proposals, proposeToNorms, readNorm } from "@civicsmith/substrate-norm-binding";
import { inForceAt, normsIn } from "@civicsmith/substrate-norms";
import {
  OBLIGATIONS_FREE_WORDS,
  obligationsOf,
  occurrencesOf,
  openObligationsProposals,
  proposeToObligations,
  readObligation,
} from "@civicsmith/substrate-obligations";
import {
  OFFICE_ACTS_FREE_WORDS,
  openOfficeActsProposals,
  proposeToOfficeActs,
  readOfficeActs,
} from "@civicsmith/substrate-office-acts";
import {
  careerOf,
  holderAt,
  linesOf,
  ORGANISATIONS_FREE_WORDS,
  openOrganisationsProposals,
  proposeToOrganisations,
  readLine,
} from "@civicsmith/substrate-organisations";
import { personFactsOf } from "@civicsmith/substrate-people";
import { readPolicy } from "@civicsmith/substrate-policies";
import { readStandard } from "@civicsmith/substrate-standards";
import { connectionsOf, proposeForTheme, THEME_FREE_WORDS, themes } from "@civicsmith/substrate-ties";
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
import { type Known, named, namedInImported, OF_ANYBODY } from "./named.ts";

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
const listAt = (value: Json, name: string): readonly Json[] => {
  const list = at(value, name);
  return Array.isArray(list) ? list : [];
};
const itemsOf = (answer: Json): readonly Json[] => (Array.isArray(answer) ? answer : listAt(answer, "items"));

/** What of the registers' assisted part is given: nothing while that part waits, since its owners refuse all of it until
 *  then. Ending the wait gives it back, and what a part's looks tell is then to be measured anew. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const ofRegisters = <T>(...given: readonly T[]): readonly T[] => (REGISTERS_WAIT.assisted === null ? given : []);

/** Whether a test that an AI passes measures how it judges pairs and names respects. `found/ai-gate` has items for
 *  neither yet, so `measuredAtJudging` of `slice/assistant` tells of none, and whatever a run judged would be refused
 *  (`judge_untested`) once its AI was paid for. */
const IS_JUDGING_MEASURED: boolean = false;
/** What of judging pairs is given: nothing until that is measured. A member judges meanwhile. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const ofJudging = <T>(...given: readonly T[]): readonly T[] => (IS_JUDGING_MEASURED ? given : []);

// ---- what only looks ----

/** Which ops the looks of each part are given: what that part needs, and no more, since each is told to the AI again at
 *  every call of a look. They tell how things of the record stand, as members and code wrote them. No count is among
 *  them, since it names nothing by which it could be told who may see it; nor what is answered to a member alone; nor
 *  what works something out by an AI's own recipe. What every one of a part's looks tells, with its web and its captures
 *  where it has them, is to be under three quarters of what its usual tokens leave each of its usual calls, at three
 *  bytes a token (`PART_BOUNDS` of `fleet/agent`), so that a quarter is left for the conversation itself: measure it
 *  before one is added. Counted in their texts on 2 January 2027, checking stands at 72 hundredths, writing a case's account
 *  and reading a document for what is in it at 70, asking at 69, looking into something at 64, and every other at 58 or less.
 *  What several looks say of one thing in the same way, one of them says whole and the others point to, where no work is
 *  given one without the other (`slice/run-kinds`). */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
const LOOKS_OF: { readonly [P in AiPart]?: readonly unknown[] } = {
  // A plain question, answered from what is held; and, for what a member asks to have made, what there is of it already.
  // What a law said on a day, and what a duty is in full, is for the part that explains a rule. A determination read has
  // how each question of its norms reads.
  ask: [
    ...[search, readText, readContent, heldDocument, subjectsNamed, readEntity, concerns, holderAt],
    ...[questions, readQuestion, strengthOf, readStance, readProject, alikeSteps, readAction, guidesInForce],
    ...[determinations, readDetermination, readNorm, bindsAt],
    ...[readEvent, workOutDeadline, readFact, moneyOf, registers, listCases, readCaseWords],
  ],
  // Words for a member's field, from what is held of what they write about.
  draft: [
    ...[search, readText, besideText, readContent, heldDocument, subjectsNamed, readEntity, concerns, holderAt],
    ...[questions, readQuestion, strengthOf, readStance, readProject, progressOf, selection, accounts, readStep],
    ...[determinations, readDetermination, readNorm, readProvision, readJudgment, readFact, readCalculation],
    ...[readEvent, timeline, readAction, correspondence, readOutgoing, readDraft, procedureGuides],
  ],
  // The text of a rule or a charge, whom it binds and since when.
  explain_rule: [
    ...[search, readText, readContent, heldDocument, readEntity],
    ...[
      readNorm,
      normsIn,
      inForceAt,
      bindsAt,
      laws,
      readProvision,
      readJudgment,
      judgmentsIn,
      readPolicy,
      readStandard,
    ],
    ...[readObligation, obligationsOf, workOutDeadline, readFact, readContract, readDetermination],
  ],
  // What is held of a question, a project, an act or a text, read for what doesn't fit or is missing.
  check: [
    ...[search, readText, readContent, heldDocument, compareCaptures, readEntity, holderAt, readEvent],
    ...[questions, readQuestion, restingOn, strengthOf, reevaluationOf, noticedFindings, readCandidate, comparisonFrom],
    ...[readStance, readProject, gapsOf, progressOf, steps, alikeSteps, readCalculation, readFact],
    ...[determinations, readDetermination, readNormAnswers, readNorm, normsIn, bindsAt, readProvision],
    ...[readObligation, occurrencesOf, workOutDeadline, readAction, correspondence, clocks, readOutgoing],
    ...[procedureGuides],
  ],
  // All that a project found and did, and what of it was published before.
  case_account: [
    ...[
      search,
      readText,
      readContent,
      contentOfDocument,
      readObservation,
      heldDocument,
      readEntity,
      holderAt,
      careerOf,
    ],
    ...[questions, readQuestion, restingOn, strengthOf, versionsOf, readVersion, stances, readStance, projectBar],
    ...[readProject, progressOf, gapsOf, selection, accounts, readLens, readDraft, readCandidate, reevaluationOf],
    ...[determinations, readDetermination, readNormAnswers, readNorm, bindsAt, readProvision, readJudgment],
    ...[readProceeding],
    ...[readObligation, occurrencesOf, readFact, readCalculation, calculationsOf, readEvent, timeline],
    ...[actions, readAction, correspondence, readOutgoing, listCases, readCaseWords, importedFindings],
  ],
  // Whatever may lead further, across the record, its registers and what is watched.
  investigate: [
    ...[search, readText, besideText, linksOf, readContent, heldDocument, compareCaptures],
    ...[subjectsNamed, readEntity, entityByIdentifier, concerns, namingDocuments, connectionsOf, themes, explore],
    ...[holderAt, linesOf, moneyOf, readFact, followFlow, readContract, readProceeding],
    ...[
      readEvent,
      whoWasSent,
      readNorm,
      normsIn,
      readPolicy,
      readStandard,
      readProvision,
      readObligation,
      readFrontier,
    ],
    ...[questions, readQuestion, versionsOf, hypotheses, alikeSteps, readStep, readProject, gapsOf],
    ...[registers, tablesHeld, readTable, ...ofRegisters<unknown>(searchRegisters, readRow)],
  ],
  // One document, whole, and what the record holds already of what it says.
  extract: [
    ...[readText, besideText, linksOf, contentOf, cellsIn, unreadOf, heldDocument, contentOfDocument, readContent],
    ...[findInThis, guidesInForce, search, questions, themes, listCases, readCaseWords],
    ...[subjectsNamed, readEntity, entityByIdentifier, holderAt, linesOf, readLine, personFactsOf],
    ...[factsFromPassage, readFact, readContract, datedFactsFor, eventsFor, readEvent],
    ...[readNorm, normsIn, inForceAt, readProvision, readObligation, obligationsOf, readPolicy, readStandard],
  ],
  // What lies around a question and nobody has noticed.
  explore: [
    ...[search, readText, readContent, heldDocument, findInThis, concerns, namingDocuments, connectionsOf, explore],
    ...[subjectsNamed, readEntity, linesOf, moneyOf, readFact, followFlow, readEvent],
    ...[questions, readQuestion, restingOn, hypotheses, noticedFindings, alikeSteps],
    ...[themes, readFrontier, registers, ...ofRegisters<unknown>(searchRegisters, readRow)],
  ],
};
/** What comes with one kind of work alone: what shows a judge its two sides, who sees nothing else; what tries a recipe,
 *  which tells more at every call than any other look; what tells lint, which that work alone explains; what tells what
 *  offices said of their acts, which the work that asks for that goes by; and what reads a plan, for which the part that checks has no room. What was proposed for one before is none of them, since an AI's words
 *  bear out nothing. */
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
const WITH_ITS_WORK: readonly unknown[] = [
  ...[...ofJudging<unknown>(pairsToJudge), trialEvaluation, readWorkbook, readOfficeActs],
  ...[readActionPlan, plans, planTimeline, legalBeside],
];
/** What no part has, so that no AI is offered it: the program itself goes through the list of documents by it, in a run that is
 *  asked as a job (`slice/assistant`). */
const BY_THE_PROGRAM: readonly unknown[] = [browse];
const partsOf = (op: unknown): readonly AiPart[] =>
  (Object.keys(LOOKS_OF) as AiPart[]).filter((part) => LOOKS_OF[part]?.includes(op));

/** The words of a published case, each part by the heading it stands under, and named by the case with its edition. Parts
 *  under one heading stay apart, since no more pages are counted than there are places (`slice/assistant`). One that is withdrawn has none of its own, so that nothing
 *  it says is quoted as so; and it is known for withdrawn by the answer itself. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
function wordsOfCase(answer: Json): ReturnType<ReadsOf>["own"] {
  const parts = listAt(answer, "parts").flatMap((part) => {
    const [address, words] = [textAt(part, "heading"), textAt(part, "words")];
    return address === null || words === null ? [] : [{ address, words }];
  });
  const document = textAt(answer, "id") as Id<string> | null;
  const isStanding = at(answer, "standing", "withdrawn") === false;
  return document === null || !isStanding || parts.length === 0 ? null : { document, parts };
}
/** What the team has published, which is of anybody, with the words that each gives of its own. */
const PUBLISHED: readonly (readonly [op: unknown, own: typeof wordsOfCase])[] = [
  [listCases, () => null],
  [readCaseWords, wordsOfCase],
];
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

/** What answers calculations, with the file of each that is a workbook, which it names by its digest alone: its words
 *  are of whichever document holds that too. */
// canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
const WITH_WORKBOOK: readonly (readonly [op: unknown, files: (answer: Json) => readonly (string | null)[]])[] = [
  [readWorkbook, (answer) => [textAt(answer, "capture")]],
  [readCalculation, (answer) => [textAt(answer, "workbook")]],
  [calculationsOf, (answer) => itemsOf(answer).map((one) => textAt(one, "workbook"))],
];

/** What looks for one thing of the registry through every document that this call may see, and at which level. By words,
 *  a run's search is no look, since the log keeps none of a run's words. */
// canon:arfq6z — What each level's looks record
const LOOKS: readonly (readonly [op: unknown, level: LookGiven["level"]])[] = [
  [concerns, "meaning"],
  [namingDocuments, "content"],
];
/** How an empty look stands that left out nothing but texts for members alone. */
const MEMBERS_ONLY: MembersOnlyUncounted = "members_only_uncounted";
/** The look one of them was, or `null` where nothing was found and more is still to be read. Every answer to an AI says
 *  that texts for members weren't counted, whether or not there is any: so that nothing was found is logged as what it
 *  is, with that condition, and never as "not there". */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
function lookOf(level: LookGiven["level"], now: () => Instant, args: Json, answer: Json): LookGiven | null {
  const entity = textAt(args, "entity");
  const isFound = itemsOf(answer).length > 0;
  const isWhole = at(args, "after") === null && at(answer, "next") === null;
  const isCounted = isFound || at(answer, "membersOnly") === null;
  if (entity === null || (!isFound && !isWhole)) return null;
  return {
    at: now(),
    level,
    // The run's own id takes the place of this one as the look is kept.
    authority: { kind: "run", act: "" as Id<string> },
    subject: { kind: "entity", entity: entity as Id<string> },
    // What was found is not named: a document limited to some projects would hide the look from everybody else.
    state: isFound ? "partial" : isCounted ? "looked_absent" : "looked_indeterminate",
    governed: false,
    condition: isCounted ? null : (MEMBERS_ONLY as string as ForeignCode),
    ...{ bound: null, result: null, change: null, detail: null },
  };
}

// ---- what proposes ----

/** Words in one spelling, as the owners that keep them in one do. */
const spelled = (words: string): string => words.replace(/\r\n?/gu, "\n").normalize("NFC").trim();
/** Whether something is held as it was sent: every field that both have reads the same, and one of them at least does.
 *  Its owner may keep it with fields of its own beside, in another spelling, or leave out what the call may not see. */
function isAlike(held: Json, sent: Json): boolean {
  if (typeof held === "string" && typeof sent === "string") return spelled(held) === spelled(sent);
  if (Array.isArray(held) && Array.isArray(sent))
    return held.length === sent.length && held.every((one, n) => isAlike(one, sent[n] as Json));
  if (isObject(held) && isObject(sent)) {
    const both = Object.keys(sent).filter((name) => name in held);
    const isEmpty = Object.keys(sent).length === 0 && Object.keys(held).length === 0;
    return isEmpty || (both.length > 0 && both.every((name) => isAlike(held[name] as Json, sent[name] as Json)));
  }
  // Where an AI may say nothing, its owner may hold that as none.
  return held === sent || [held, sent].every((one) => one === null || one === "");
}

/** What a comparison is of, as its owner answers one: a row that diverges reads otherwise there against a benchmark; a
 *  note may be withheld, and what is withheld is left out of what is compared; and a portion is spelled trimmed, as
 *  `isAlike` compares any words. */
// canon:rq3rct — Measuring conduct against a norm
const compared = (comparison: Json): Json => ({
  ...{
    event: at(comparison, "event"),
    office: at(comparison, "office"),
    unanswered: saidIn(listAt(comparison, "unanswered")),
  },
  norms: listAt(comparison, "norms").map((one) => ({
    ...{ norm: at(one, "norm"), portion: at(one, "portion") },
    rows: listAt(one, "rows").map((row) => ({
      ...{ requires: at(row, "requires"), did: at(row, "did") },
      reading: at(row, "reading") === "below_benchmark" ? "diverges" : at(row, "reading"),
      ...(at(row, "note") === null && at(comparison, "withheld") === true
        ? {}
        : { note: textAt(row, "note", "words") === "" ? null : at(row, "note") }),
    })),
  })),
});
/** Those of the texts that say something. */
const saidIn = (texts: readonly Json[]): readonly Json[] => texts.filter((one) => one !== "");

/** What of something proposed in analysis tells that it is the same: of a table's place in a file its headings go by how
 *  many they are, and the sheet, as that of a finding of lint, is left out, since each is held without a telephone number
 *  or a street address, and a finding's sheet by the name its workbook holds it under. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
const inAnalysis = (proposal: Json): Json => {
  const [structure, lint] = [at(proposal, "structure"), at(proposal, "lint")];
  if (structure !== null)
    return {
      structure: {
        ...{ capture: at(structure, "capture"), headings: listAt(structure, "header").length },
        ...{ whole: at(structure, "extent", "whole"), range: at(structure, "extent", "range") },
        said: at(structure, "said"),
      },
    };
  if (lint === null) return proposal;
  const { calculation, kind, cell, words } = lint as { readonly [name: string]: Json };
  return { lint: { calculation: calculation ?? null, kind: kind ?? null, cell: cell ?? null, words: words ?? null } };
};

/** The most that any owner lists at once. */
const PAGE = 200;
const proposalOf = (id: string | null): As => (id === null ? null : ({ proposal: id } as As));
const thingOf = (id: string | null): As => (id === null ? null : ({ thing: id } as As));
/** What an op answers that holds each proposal apart (`ProposalHeld` of `kernel/work`). */
const held: ProposesOf["made"] = (answer) => proposalOf(textAt(answer, "proposal"));

/** How a proposal is found among the open ones its owner lists, as `kernel/work` has every owner list them: the run's
 *  newest of the same content. `more` is what this owner asks besides, or otherwise; `of` is what of a proposal says
 *  which it is, where that is less than the whole. */
const listed = (
  op: unknown,
  more: (proposal: Json) => { readonly [name: string]: Json } = () => ({}),
  of: (proposal: Json) => Json = (proposal) => proposal,
): Open => ({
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
          isAlike(of(at(one, "proposal")), of(at(sent, "proposal"))) &&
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

type OfProject = NonNullable<ProposesOf["ofProject"]>;
/** Puts a project, or none, at one place of what is sent, where the form it is in has that place. */
const put = (value: Json, [name, ...within]: readonly string[], project: Json): Json => {
  if (name === undefined) return project;
  return isObject(value) && name in value ? { ...value, [name]: put(value[name] as Json, within, project) } : value;
};
/** Where a proposal names the project it is made for, which is its run's. A project that is only spoken of, as one whose
 *  conclusion is judged, is as it was sent. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const madeFor =
  (...place: readonly string[]): OfProject =>
  (sent, project) =>
    put(sent, ["proposal", ...place], project);
const forProject = madeFor("project");

/** Puts nothing in place of an act, or of a passage in a document, that the work wasn't asked about. */
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
function ofActsAsked(sent: Json, ask: Json): Json {
  const act = canonicalJson(at(sent, "proposal", "act"));
  const isAsked = listAt(ask, "acts").some((one) => canonicalJson(one) === act);
  const kept = isAsked ? sent : put(sent, ["proposal", "act"], null);
  return at(sent, "proposal", "cites", "document") === at(ask, "document")
    ? kept
    : put(kept, ["proposal", "cites"], null);
}

/** What was suggested of a held document; none where a member had taken it up already. */
const heldSuggested: ProposesOf["made"] = (answer) =>
  at(answer, "takenUp") === true ? null : thingOf(textAt(answer, "suggestion"));

/** How words are given so that the check lets them pass, told with each tool by which such words are proposed: what they
 *  name as known is held to what was read, and what nobody knows yet is said to be so. */
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
const AS_TASK =
  'Say what is to be done or looked for as an instruction: "Ask the clerk for any audit." Say "the audit" only of one you read about, else "any audit"; and where nothing you read says that a thing was done, "whether" it was.';
const AS_NAMED = "Give a name whole and as it is printed, no part of a longer one.";
const AS_REASON = 'Give a reason as what it may show: "It may show whether any rent was paid."';

type Proposal = readonly [
  op: unknown,
  use: Proposing["use"],
  open: Open | null,
  more?: {
    readonly made?: ProposesOf["made"];
    readonly ofProject?: OfProject;
    readonly quotes?: readonly string[];
    readonly repeats?: readonly string[];
    readonly cells?: readonly string[];
    readonly named?: readonly string[];
    readonly byAi?: NonNullable<ProposesOf["byAi"]>;
    readonly ofAsk?: NonNullable<ProposesOf["ofAsk"]>;
    readonly worded?: string;
    /** Where its owner says that the AI's own words stand, once it tells them by all that the run had read. */
    readonly free?: NonNullable<ProposesOf["free"]>;
    /** The parts it is offered to, where not to all that have its use: those given what names a thing it takes; or
     *  none, for one that is offered with the work alone that it receives. */
    readonly parts?: readonly AiPart[];
    /** The digest of a file it names by nothing else, `null` for none: it is of whichever document holds that. */
    readonly file?: (sent: Json) => string | null;
  },
];
/** Each op that proposes. Where `open` is `null` its owner holds one of a thing, and given the same again makes no
 *  second. What a document says is read out of it only for a member who asked for that. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
const PROPOSALS: readonly Proposal[] = [
  [
    proposeCitable,
    "propose_passage",
    null,
    // A passage that a member had marked is no proposal of a run's.
    {
      made: (answer) => (at(answer, "madeBy") === "assistant" ? thingOf(textAt(answer, "address")) : null),
      quotes: ["quote"],
      free: CITABLE_FREE_WORDS,
    },
  ],
  [proposeForTheme, "propose_connection", null, { free: THEME_FREE_WORDS }],
  [suggestHeldCapture, "propose_connection", null, { made: heldSuggested, free: SUGGESTION_FREE_WORDS }],
  // It names a published case and its edition.
  [
    suggestResponse,
    "propose_connection",
    listed(openSuggestedResponses),
    { parts: ["extract"], named: ["from.name"], free: RESPONSE_FREE_WORDS },
  ],
  [
    proposeReading,
    "propose_reading",
    listed(openReadingProposals, (reading) => ({ request: null, document: at(reading, "document") })),
    {
      ...{ parts: [], ofProject: madeFor("proposes", "for", "project"), quotes: ["quote"], cells: ["cells.text"] },
      named: ["names.key", "names.label", "of.name"],
      free: READING_FREE_WORDS,
      byAi: (sent, by) => put(sent, ["proposal", "machine"], { ...by }),
      worded: `${AS_NAMED} Give every cell of each row of a table, its figures too. As \`machine\` give anything: it is put in.`,
    },
  ],
  [
    proposeStatements,
    "propose_reading",
    listed(openStatementProposals),
    // The policy comes with the request and is no document held. What a member adopts of it they write themselves.
    {
      ...{
        parts: [],
        ofProject: forProject,
        repeats: ["title", "source.name", "statements.text", "bars", "doesNotEnforce"],
      },
      worded:
        "Give each statement, each sentence of `bars` and `doesNotEnforce`, where it isn't null, as the policy has it, whole, and its name as the title.",
    },
  ],
  [
    proposeToMoney,
    "propose_reading",
    listed(openMoneyProposals),
    { parts: [], quotes: ["words"], named: ["figure"], free: MONEY_FREE_WORDS },
  ],
  [
    proposeToNorms,
    "propose_reading",
    {
      ...listed(proposals),
      // They are listed by the project each was made for, which only a norm's own form says.
      args: (_sent, _run, project) => ({ project, state: "open", after: null, limit: PAGE }),
    },
    {
      parts: [],
      ofProject: madeFor("norm", "project"),
      named: ["issuer.name"],
      worded: AS_NAMED,
      free: NORMS_FREE_WORDS,
    },
  ],
  [
    proposeToObligations,
    "propose_reading",
    listed(openObligationsProposals),
    // An act that is owed is kept in the words of what makes it so, and what excuses it in those that state that.
    {
      ...{ parts: [], ofProject: madeFor("fields", "focus"), quotes: ["clause", "act", "exceptions.words"] },
      free: OBLIGATIONS_FREE_WORDS,
      worded:
        "Give the act in the clause's own words, and an exception in those of its passage, each as a whole sentence where a part of one would say something else.",
    },
  ],
  [
    proposeToOrganisations,
    "propose_reading",
    listed(openOrganisationsProposals),
    { parts: [], named: ["label"], worded: AS_NAMED, free: ORGANISATIONS_FREE_WORDS },
  ],
  // It names an act and a document, and only those that were asked about: the rest is sent as nothing, which its owner
  // refuses.
  [
    proposeToOfficeActs,
    "propose_reading",
    listed(openOfficeActsProposals),
    {
      ...{ parts: [], quotes: ["words"], ofAsk: ofActsAsked },
      worded: 'Say why as what the words show: "It says why the fee was waived."',
      free: OFFICE_ACTS_FREE_WORDS,
    },
  ],
  [proposeToTime, "propose_reading", listed(openTimeProposals), { parts: [] }],
  // It comes with its work alone, since a member who hasn't switched suggestions on is given none they didn't ask for, and no
  // run's call says whose it is (`handOverJudge`). Its owner has the project of the run itself.
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  [
    proposeToAnalysis,
    "propose_calculation",
    listed(openAnalysisProposals, undefined, inAnalysis),
    {
      parts: [],
      // Of what a source says of its data the words are its own; `words` of a finding of lint are the AI's.
      quotes: ["standing.words"],
      cells: ["header"],
      repeats: ["recipe.question", "terms.definition", "columns.name", "extent.sheet", "lint.sheet"],
      named: ["body"],
      worded:
        'Give the question as the member asked it, a column\'s name and a sheet\'s as they were read, and each heading as read_text has it. Name each input and each step of a recipe in one word. Say what counts as an instruction: "Count each payment." Explain a finding of lint as what may be so or what to look at: "It may leave out a row."',
      free: ANALYSIS_FREE_WORDS,
      file: (sent) => textAt(sent, "proposal", "structure", "capture"),
    },
  ],
  [
    surfaceQuestion,
    "propose_question",
    null,
    { made: (answer) => thingOf(textAt(answer, "question")), free: QUESTION_FREE_WORDS },
  ],
  // It names a finding by the key that `noticedFindings` answers.
  [
    surfaceNoticed,
    "propose_question",
    null,
    { parts: ["check", "explore"], made: (answer) => thingOf(textAt(answer, "question")) },
  ],
  [
    suggestVersion,
    "propose_version",
    listed(openSuggestedVersions, (proposal) => ({ question: at(proposal, "question") })),
    { free: VERSION_FREE_WORDS },
  ],
  [
    proposeHypothesis,
    "propose_hypothesis",
    listed(openHypothesisProposals, (proposal) => ({ question: at(proposal, "question") })),
    // Its owner has the project of the run itself, and refuses one that is named.
    { ofProject: (sent) => forProject(sent, null), free: HYPOTHESIS_FREE_WORDS },
  ],
  [
    proposeStep,
    "propose_step",
    listed(openStepProposals, (proposal) => ({ question: questionOfStep(proposal) })),
    { ofProject: madeFor("place", "project"), worded: `${AS_TASK} ${AS_REASON}`, free: STEP_FREE_WORDS },
  ],
  ...ofJudging<Proposal>(
    // Of a pair for members alone nothing is told but that; and a conflict that a member flagged came as no proposal.
    [proposeJudgment, "propose_judgment", null, { free: JUDGMENT_FREE_WORDS }],
    [recommendRespects, "propose_judgment", listed(openRecommendations), { free: RECOMMENDATION_FREE_WORDS }],
  ),
  // It comes with its work alone, for the plan that was asked about and no other: one of another project's, or of none,
  // may be seen by more than may see what this run read. A run's are listed by its plan and the run, and none cut off. An id
  // names each matter it serves and whatever it is reasoned from.
  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  [
    proposeOption,
    "propose_option",
    {
      op: optionProposals as unknown as Open["op"],
      args: (sent, run) => ({ plan: at(sent, "proposal", "plan"), run }),
      same: (answer, sent, run, isOurs) => {
        const found = listAt(answer, "proposals").find(
          (one) =>
            textAt(one, "run") === run &&
            isAlike(at(one, "states"), at(sent, "proposal")) &&
            isOurs(textAt(one, "proposal") ?? "", textAt(one, "by")),
        );
        return found === undefined ? null : { as: proposalOf(textAt(found, "proposal")) };
      },
    },
    {
      ...{ parts: [], named: ["to.role", "to.name"] },
      ofAsk: (sent, ask) => put(sent, ["proposal", "plan"], at(ask, "plan")),
      free: OPTION_FREE_WORDS,
      worded: `${AS_TASK} Say so too what is due on a date: "Send the letter." ${AS_REASON} ${AS_NAMED}`,
    },
  ],
  [
    proposeComparison,
    "propose_comparison",
    listed(openComparisons, undefined, compared),
    { ofProject: forProject, free: COMPARISON_FREE_WORDS },
  ],
  [
    proposeDrafting,
    "propose_account",
    listed(openDraftings, (drafting) => ({ project: at(drafting, "project") })),
    { ofProject: forProject, free: DRAFTING_FREE_WORDS },
  ],
  [proposeForAction, "propose_for_action", listed(openActionProposals), { free: ACTION_FREE_WORDS }],
  [
    proposeForFilings,
    "propose_for_filing",
    listed(openFilingsProposals),
    { repeats: ["sentence"], free: FILINGS_FREE_WORDS },
  ],
  [proposeTheory, "propose_for_filing", listed(openTheories), { ofProject: forProject, free: THEORY_FREE_WORDS }],
  [
    proposeStanding,
    "propose_standing",
    listed(openStandingProposals),
    { ofProject: forProject, worded: AS_REASON, free: STANDING_FREE_WORDS },
  ],
  [
    proposeFollow,
    "propose_standing",
    listed(openFollowProposals),
    { ofProject: forProject, worded: AS_REASON, free: FOLLOW_FREE_WORDS },
  ],
  ...ofRegisters<Proposal>([
    proposeForRegisters,
    "propose_standing",
    listed(openRegisterProposals),
    { ofProject: forProject, free: REGISTERS_FREE_WORDS },
  ]),
  [proposeGuide, "propose_guide", listed(openGuideProposals), { worded: AS_TASK, free: GUIDE_FREE_WORDS }],
  [
    flagForRedaction,
    "propose_redaction",
    null,
    // The places are in the document, and have no id of their own.
    {
      worded: 'Give a reason as what may be so, and nothing of what stands there: "It may be private."',
      free: FLAG_FREE_WORDS,
      made: (answer, sent) => (at(answer, "flagged") === 0 ? null : ({ within: textAt(sent, "document") } as As)),
    },
  ],
];

/** Takes what the root knows of an id and the clock, and returns the tools. */
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export function toolsGiven(known: Known, now: () => Instant): readonly ToolGiven[] {
  const ofRecord = named(known);
  const plainly =
    (of: typeof ofRecord): ReadsOf =>
    (args, answer) => ({ ...of(args, answer), own: null, look: null });
  const reads = (op: unknown, of: ReadsOf): ToolGiven => ({
    op: op as Of<"read">["op"],
    parts: partsOf(op),
    use: "read",
    reads: of,
    proposes: null,
  });
  const apart = new Set([
    importedFindings,
    ...[...PUBLISHED, ...OWN_WORDS, ...WITH_WORKBOOK, ...LOOKS].map(([op]) => op),
  ]);
  const holding = (file: string | null) => (file === null ? [] : known.holding(file as Sha256Hex));
  const plain = new Set(
    [...Object.values(LOOKS_OF).flat(), ...WITH_ITS_WORK, ...BY_THE_PROGRAM].filter((op) => !apart.has(op)),
  );
  return [
    ...[...plain].map((op) => reads(op, plainly(ofRecord))),
    ...PUBLISHED.map(([op, own]) => reads(op, (_args, answer) => ({ ...OF_ANYBODY, own: own(answer), look: null }))),
    reads(importedFindings, plainly(namedInImported(known))),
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
    ...WITH_WORKBOOK.map(([op, files]) =>
      reads(op, (args, answer) => plainly(ofRecord)(args, [answer, ...files(answer).flatMap(holding)])),
    ),
    ...LOOKS.map(([op, level]) =>
      reads(op, (args, answer) => ({
        ...ofRecord(args, answer),
        own: null,
        look: lookOf(level, now, args, answer),
      })),
    ),
    { op: searchWeb as unknown as Of<"web">["op"], parts: null, use: "web", reads: null, proposes: null },
    { op: readWebPage as unknown as Of<"web">["op"], parts: null, use: "web", reads: null, proposes: null },
    { op: requestCapture as unknown as Of<"capture">["op"], parts: null, use: "capture", reads: null, proposes: null },
    ...PROPOSALS.map(
      ([op, use, open, { made = held, ofProject = null, parts = null, file, ...worded } = {}]): ToolGiven => ({
        op: op as Proposing["op"],
        parts,
        use,
        reads: plainly(ofRecord),
        proposes: {
          ...{ ofProject, made, ...worded, open },
          names: (sent) => ofRecord(sent, holding(file?.(sent) ?? null)),
        },
      }),
    ),
  ];
}
