// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./runs.ts";
import { isObject, isText } from "./values.ts";

type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

const text: Check = isText;
const number: Check = (value) => typeof value === "number" && !Number.isNaN(value);
const yesOrNo: Check = (value) => typeof value === "boolean";
const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object holding exactly the fields named. */
const record =
  (fields: Fields): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A value that travels as JSON, whose own form another package judges. */
const json: Check = (value) =>
  value === null ||
  isText(value) ||
  typeof value === "boolean" ||
  (typeof value === "number" && Number.isFinite(value)) ||
  (Array.isArray(value) ? value.every(json) : isObject(value) && Object.values(value).every(json));

const mark: Check = (value) => value === null || parseDraftMark(value).ok;
const wording = record({ words: text, drafted: mark });
const letter = word("A", "B", "C", "D");
const captureLetter = word("A", "B", "C");
const bar = either(
  record({ capture: captureLetter, connection: orNull(letter) }),
  record({ capture: (value) => value === null, connection: letter }),
);
const scope = record({ about: list(text), from: orNull(text), to: orNull(text) });
const amount = record({
  min: orNull(text),
  max: orNull(text),
  currency: text,
  kind: orNull(text),
  phase: orNull(text),
  from: orNull(text),
  to: orNull(text),
});
const flow = {
  needs: word("flow"),
  progression: text,
  of: text,
  through: orNull(word("proxy_for", "member_of", "overlaps")),
  ofKind: orNull(text),
  amount: orNull(amount),
  stages: list(text),
  letter: orNull(text),
  share: number,
};
const evidence = { needs: word("evidence"), question: text, capture: orNull(text), connection: orNull(text) };
// A need read back may be sent as it was given, its name beside it.
const need = either(record(flow), record(evidence), record({ ...flow, key: text }), record({ ...evidence, key: text }));
const selected = either(record({ record: text }), record({ piece: record({ document: text, address: text }) }));
const waitsFor = either(record({ question: text }), record({ step: text }));
const effect = either(
  record({ did: word("lowered"), axis: word("capture", "connection", "testimony"), to: letter }),
  record({ did: word("excluded", "inference_refused") }),
);
const interviewQuestion = word(
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
);
const states = word("open", "concluded", "deferred", "dismissed", "left");
/** A ground of one of the four forms, each with its own fields alone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

export type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
/** A parser for arguments of the given fields: an object holding each and nothing else. */
function parser<A>(fields: Fields): Parser<A> {
  const isShaped = record(fields);
  return (input) => (isShaped(input) ? { ok: true, value: input as A } : { ok: false, code: "arguments_malformed" });
}

const project = text;
const paged = { after: orNull(text), limit: number };
const onStance = { project, question: text, was: text };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  closeProject: parser<ArgsOf<typeof C.closeProject>>({
    project,
    as: word("resolved", "superseded", "abandoned"),
    why: orNull(text),
    supersededBy: orNull(text),
  }),
  reopenProject: parser<ArgsOf<typeof C.reopenProject>>({ project, reason: text }),
  projectLife: parser<ArgsOf<typeof C.projectLife>>({ project, ...paged }),
  projectStage: parser<ArgsOf<typeof C.projectStage>>({ project }),
  caseReadiness: parser<ArgsOf<typeof C.caseReadiness>>({ project, ...paged }),
  stateObjective: parser<ArgsOf<typeof C.stateObjective>>({
    project,
    statement: wording,
    scope,
    reason: orNull(text),
    acknowledged: list(text),
    was: orNull(text),
  }),
  setCondition: parser<ArgsOf<typeof C.setCondition>>({
    project,
    needs: list(need),
    reason: text,
    acknowledged: list(text),
    was: orNull(text),
  }),
  objectiveHistory: parser<ArgsOf<typeof C.objectiveHistory>>({ project, ...paged }),
  progressOf: parser<ArgsOf<typeof C.progressOf>>({ project }),
  instancesOf: parser<ArgsOf<typeof C.instancesOf>>({
    project,
    need: text,
    state: orNull(word("meets", "short", "undetermined")),
    ...paged,
  }),
  gapsOf: parser<ArgsOf<typeof C.gapsOf>>({ project, ...paged }),
  declareBar: parser<ArgsOf<typeof C.declareBar>>({ project, bar: orNull(bar), reason: text, was: orNull(text) }),
  projectBar: parser<ArgsOf<typeof C.projectBar>>({ project, ...paged }),
  drawOn: parser<ArgsOf<typeof C.drawOn>>({ project, question: text }),
  setStance: parser<ArgsOf<typeof C.setStance>>({
    ...onStance,
    to: word("open", "deferred", "dismissed", "left"),
    reason: text,
  }),
  standOn: parser<ArgsOf<typeof C.standOn>>({ ...onStance, version: orNull(text), reason: text }),
  conclude: parser<ArgsOf<typeof C.conclude>>({
    ...onStance,
    version: text,
    falsifier: either(record({ stated: text }), record({ none: (value) => value === true })),
    falsifierDrafted: mark,
    comment: orNull(wording),
  }),
  withdrawConclusion: parser<ArgsOf<typeof C.withdrawConclusion>>({ ...onStance, reason: text }),
  lookedAgain: parser<ArgsOf<typeof C.lookedAgain>>({ ...onStance, note: wording }),
  applyInProject: parser<ArgsOf<typeof C.applyInProject>>({
    ...onStance,
    leg: orNull(text),
    statement: record({ set: text, statement: text }),
    effect: orNull(effect),
  }),
  stances: parser<ArgsOf<typeof C.stances>>({ project, states: orNull(list(states)), ...paged }),
  readStance: parser<ArgsOf<typeof C.readStance>>({ project, question: text, ...paged }),
  whereEvidenceStands: parser<ArgsOf<typeof C.whereEvidenceStands>>({ project, ...paged }),
  flagsOn: parser<ArgsOf<typeof C.flagsOn>>({ project, ...paged }),
  lookedAtFlag: parser<ArgsOf<typeof C.lookedAtFlag>>({ project, on: text, note: wording, seen: text }),
  changeSelection: parser<ArgsOf<typeof C.changeSelection>>({
    project,
    add: either(list(selected), record({ held: text, thoughMoved: yesOrNo })),
    remove: list(selected),
    why: orNull(text),
  }),
  undoSelection: parser<ArgsOf<typeof C.undoSelection>>({ project, change: text }),
  selection: parser<ArgsOf<typeof C.selection>>({ project, ...paged }),
  selectionHistory: parser<ArgsOf<typeof C.selectionHistory>>({ project, ...paged }),
  projectSkeleton: parser<ArgsOf<typeof C.projectSkeleton>>({ project, ...paged }),
  setMilestone: parser<ArgsOf<typeof C.setMilestone>>({
    project,
    milestone: orNull(text),
    name: wording,
    day: text,
    waitsFor: list(waitsFor),
    reason: orNull(text),
    was: orNull(text),
  }),
  takeOffMilestone: parser<ArgsOf<typeof C.takeOffMilestone>>({
    project,
    milestone: text,
    item: orNull(waitsFor),
    reason: text,
    was: text,
  }),
  remindMeOfMilestone: parser<ArgsOf<typeof C.remindMeOfMilestone>>({ project, milestone: text, on: orNull(text) }),
  milestones: parser<ArgsOf<typeof C.milestones>>({ project, ...paged }),
  draftReport: parser<ArgsOf<typeof C.draftReport>>({ project, question: orNull(text), ...paged }),
  keepReport: parser<ArgsOf<typeof C.keepReport>>({
    project,
    question: orNull(text),
    text: wording,
    rests: list(text),
    corrects: orNull(text),
  }),
  reports: parser<ArgsOf<typeof C.reports>>({ project, question: orNull(text), ...paged }),
  keepInterview: parser<ArgsOf<typeof C.keepInterview>>({
    project,
    answers: list(record({ to: interviewQuestion, answer: wording })),
    step: orNull(text),
    corrects: orNull(text),
    acknowledged: list(text),
  }),
  shareNote: parser<ArgsOf<typeof C.shareNote>>({ project, note: text, acknowledged: list(text) }),
  recordClaim: parser<ArgsOf<typeof C.recordClaim>>({
    project,
    text: wording,
    from: orNull(text),
    body: orNull(text),
    acknowledged: list(text),
  }),
  tieToClaim: parser<ArgsOf<typeof C.tieToClaim>>({
    project,
    claim: text,
    tie: either(record({ step: text }), record({ found: orNull(selected) })),
  }),
  withdrawAccount: parser<ArgsOf<typeof C.withdrawAccount>>({ project, account: text }),
  accounts: parser<ArgsOf<typeof C.accounts>>({
    project,
    kinds: orNull(list(word("interview", "shared_note", "claim"))),
    ...paged,
  }),
  keepOwnWords: parser<ArgsOf<typeof C.keepOwnWords>>({
    project,
    words: text,
    marks: list(record({ sentence: text, as: word("fact", "opinion", "question", "own_doing"), cites: list(json) })),
    language: text,
  }),
  ownWords: parser<ArgsOf<typeof C.ownWords>>({ project, ...paged }),
  watchWork: parser<ArgsOf<typeof C.watchWork>>({ project, watched: yesOrNo, reason: text }),
  readProject: parser<ArgsOf<typeof C.readProject>>({ project }),
  startFrom: parser<ArgsOf<typeof C.startFrom>>({ project, from: text, reason: text }),
  ifTheyLeave: parser<ArgsOf<typeof C.ifTheyLeave>>({ project, member: orNull(text) }),
  projectWordsKept: parser<ArgsOf<typeof C.projectWordsKept>>({ project, ...paged }),
  expungeFromProject: parser<ArgsOf<typeof C.expungeFromProject>>({ project, acts: list(text), ground, reason: text }),
};
