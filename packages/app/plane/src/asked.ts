// What is told of the work that members ask for: of each kind, which sentence says it, what it names, what it is about,
// and whether it can still be done. A new kind that members ask for gets a row in `ASKED`; one that no member can ask
// for stands in `UNASKED`. A kind with neither stops the start.
import { type FileSafety, useOf } from "@civicsmith/intake-file-safety";
import { READING_WORK } from "@civicsmith/intake-interpretation";
import type { ActiveProjectReader } from "@civicsmith/kernel-authority";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { admitCaller, type CallContext, call, describeOp, type PackageOps } from "@civicsmith/kernel-ops";
import { expungedAt, heldAndVisible, type RecordHold, wholeRestriction } from "@civicsmith/kernel-record";
import type { WorkKind } from "@civicsmith/kernel-work";
import { ACTION_WORK } from "@civicsmith/slice-action-dates";
import { actionOf, type HeldActions } from "@civicsmith/slice-action-keeping";
import { myAi } from "@civicsmith/slice-ai-use";
import { runOfRequest, runProgress } from "@civicsmith/slice-assistant";
import { POLICY_STATEMENTS_WORK } from "@civicsmith/slice-bias";
import { type CaseDrafts, DRAFTING_WORK, draftReached } from "@civicsmith/slice-case-drafts";
import { VERSION_WORK } from "@civicsmith/slice-citing";
import { readCandidate, type SideShown } from "@civicsmith/slice-contradiction";
import { JUDGMENT_WORK, type PairAsked, pairsToJudge, RECOMMENDATION_WORK } from "@civicsmith/slice-contradiction-acts";
import { type PacketMatterAsked, THEORIES_WORK } from "@civicsmith/slice-counsel-packets";
import { COMPARISON_WORK, type Determinations, determinationSight } from "@civicsmith/slice-determinations";
import { RESPONSE_WORK } from "@civicsmith/slice-docket-inbox";
import { actionOfFiling, FILINGS_WORK, type Filings, textsOfAction } from "@civicsmith/slice-filings";
import { FOLLOW_WORK } from "@civicsmith/slice-following";
import { GUIDE_WORK_KINDS } from "@civicsmith/slice-guides";
import { type Inquiries, type InstanceNamer, projectsDrawing, questionOf } from "@civicsmith/slice-inquiry";
import { PLAN_WORK } from "@civicsmith/slice-plan-replies";
import { type Plans, planAt, planMarkable } from "@civicsmith/slice-plans";
import { editionsOf, type Publication } from "@civicsmith/slice-publication";
import { REGISTER_WORK } from "@civicsmith/slice-register-imports";
import { STEP_WORK } from "@civicsmith/slice-steps";
import { STANDING_WORK } from "@civicsmith/slice-sweeps";
import { HYPOTHESIS_WORK } from "@civicsmith/slice-understanding";
import { readScript, SCRIPT_WORK } from "@civicsmith/slice-wizard-scripts";
import { type Analysis, gradeFactsOf } from "@civicsmith/substrate-analysis";
import {
  ANALYSIS_WORK_KINDS,
  type AnalysisProposals,
  type AnalysisWork,
  analysisWorkStands,
} from "@civicsmith/substrate-analysis-proposals";
import { countedOf, type Datasets } from "@civicsmith/substrate-datasets";
import { factOf, MONEY_WORK_KINDS, type Money } from "@civicsmith/substrate-money";
import { NORMS_WORK_KIND } from "@civicsmith/substrate-norm-binding";
import { type Norms, normOf } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_WORK_KINDS } from "@civicsmith/substrate-obligations";
import { OFFICE_ACTS_WORK_KIND } from "@civicsmith/substrate-office-acts";
import { ORGANISATIONS_WORK_KINDS } from "@civicsmith/substrate-organisations";
import { THEME_PLACEMENT_WORK } from "@civicsmith/substrate-ties";
import { TIME_WORK_KIND } from "@civicsmith/substrate-time";
import type { AskedOver, AskedReader, AskedSays, MayBeAskedReader, SharedWithReader } from "@civicsmith/ui-feed";
import { PLANE_PACKAGE } from "./own.ts";

type Reads = {
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly activeProject: ActiveProjectReader;
  readonly instanceNamed: InstanceNamer;
  readonly inquiries: Inquiries;
  readonly norms: Norms;
  readonly datasets: Datasets;
  readonly money: Money;
  readonly analysis: Analysis;
  readonly analysisProposals: AnalysisProposals;
  readonly safety: FileSafety;
  readonly drafts: CaseDrafts;
  readonly publication: Publication;
  readonly actions: HeldActions;
  readonly filings: Filings;
  readonly determinations: Determinations;
  readonly plans: Plans;
  /** What a power lets its office do, as the call reads it today; `null` where it can't. */
  readonly powerNamed: (ctx: CallContext, id: string) => string | null;
};
/** A thing a request names, by what it is to be looked up as. */
type Thing = { readonly is: keyof typeof SEES; readonly id: string };
type Over = AskedOver | "hidden" | null;
type Row<Q> = {
  readonly says: AskedSays | ((ask: Q) => AskedSays);
  /** What it names, what it is about first; none where it names nothing. */
  readonly names: (ask: Q) => readonly Thing[];
  /** Under what a thing with no page of its own is found, or what stands for one that names nothing. */
  readonly about?: { readonly kind: string };
  /** The project of what it is about, where the request names none: told to a call that sees that project alone. */
  readonly within?: (reads: Reads, ctx: CallContext, ask: Q) => string | null;
  /** The title of what it is about, where the record gives it none. */
  readonly titled?: (reads: Reads, ctx: CallContext, ask: Q) => string | null;
  readonly words?: (ask: Q) => string;
  /** Whether it stays with whoever asked, whatever it concerns: a search of the public registers, and what rests on a
   *  setting of their own; and options for a plan that a recorded reply began. */
  readonly alone?: true | ((ask: Q) => boolean);
  /** What it names besides, that only a look tells of; `null` where that can't tell who else may see it, so that it stays
   *  with whoever asked. */
  readonly behind?: (
    reads: Reads,
    ctx: CallContext,
    ask: Q,
    project: Id<string> | null,
  ) => Promise<readonly Thing[] | null>;
  /** Whether a member may see what is judged where the row says whether it can still be done. */
  readonly seen?: (reads: Reads, ctx: CallContext, ask: Q) => boolean;
  /** Whether it can still be done, once all it names is seen; `hidden` where that shows that it is not. */
  readonly over?: (reads: Reads, ctx: CallContext, ask: Q, project: Id<string> | null) => Promise<Over> | Over;
};

/** Every op that is asked here and in `asked-runs.ts`, for the start to hold against the packages the root names. */
const LOOKS = [myAi, pairsToJudge, readCandidate, readScript, runOfRequest, runProgress].map((op) =>
  describeOp(op as Parameters<typeof describeOp>[0]),
);
/** What another package's op answers this call. That the root doesn't name the package among those it depends on is a
 *  defect of its own, and never read as something hidden. */
export const told: typeof call = async (ops, ctx, op, args) => {
  const answer = await call(ops, ctx, op, args);
  if (!answer.ok && answer.code === "not_a_dependency")
    throw new TypeError(`app/plane: ${describeOp(op).name} is asked of a package that own.ts doesn't name`);
  return answer;
};

const seesProject = ({ sight }: CallContext, id: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(id);

/** How each sort of thing is seen by a call. */
const SEES = {
  /** Whatever the record tells of by its id: a question, a document, an event, an entity, a fact, a calculation. */
  record: ({ record }: Reads, ctx: CallContext, id: string) => heldAndVisible(record, ctx, id as Id<string>).ok,
  /** The same, told apart since it has a page of its own. */
  power: ({ record }: Reads, ctx: CallContext, id: string) => heldAndVisible(record, ctx, id as Id<string>).ok,
  project: (_: Reads, ctx: CallContext, id: string) => seesProject(ctx, id),
  norm: ({ norms }: Reads, ctx: CallContext, id: string) => normOf(norms, ctx, id as never).ok,
  table: ({ datasets }: Reads, ctx: CallContext, id: string) => countedOf(datasets, ctx, { table: id as never }).ok,
  action: ({ actions }: Reads, ctx: CallContext, id: string) => actionOf(actions, ctx, id).ok,
  /** A text prepared for an action is seen as the action is. */
  text: ({ actions, filings }: Reads, ctx: CallContext, id: string) => {
    const action = actionOfFiling(filings, id as Id<string>);
    return action !== null && actionOf(actions, ctx, action).ok;
  },
  determination: ({ determinations }: Reads, ctx: CallContext, id: string) =>
    determinationSight(determinations, ctx, id) !== null,
  case: ({ publication }: Reads, _: CallContext, id: string) => editionsOf(publication, id as Id<"CASE">).length > 0,
  /** Every member may read any, so none is asked of for one who isn't calling, for whom no op answers. */
  script: async ({ ops }: Reads, ctx: CallContext, script: string) =>
    ctx.away || (await told(ops, ctx, readScript, { script, version: null })).ok,
  plan: ({ plans }: Reads, ctx: CallContext, id: string) => planAt(plans, ctx, id).ok,
  /** Judged where the row says whether it can still be done, which tells both in one answer. */
  judged: () => true,
} as const satisfies Record<string, (reads: Reads, ctx: CallContext, id: string) => boolean | Promise<boolean>>;

const as =
  (is: Thing["is"]) =>
  (id: string): Thing => ({ is, id });
const maybe = (is: Thing["is"], id: string | null | undefined): readonly Thing[] =>
  id === null || id === undefined ? [] : [{ is, id }];

const questionOver = ({ inquiries }: Reads, ctx: CallContext, id: string): Over => {
  const read = questionOf(inquiries, ctx, id);
  if (!read.ok) return "hidden";
  return read.value.state === "divided" ? "question_divided" : null;
};
const actionOver = ({ actions }: Reads, ctx: CallContext, id: string | null): Over => {
  const read = id === null ? null : actionOf(actions, ctx, id);
  if (read === null || !read.ok) return "hidden";
  return read.value.state === "resolved" || read.value.state === "abandoned" ? "action_closed" : null;
};
const documentOver = ({ safety }: Reads, ctx: CallContext, document: string): Over => {
  const use = useOf(safety, ctx, document as Id<string>, null);
  return use.ok && use.value.use === "held" ? "file_waits" : null;
};
const analysisOver: Row<AnalysisWork>["over"] = async ({ analysisProposals }, ctx, ask, project) =>
  (await analysisWorkStands(analysisProposals, ctx, project, ask)) ? null : "file_waits";

/** The things a side of a pair names. A payment's row, or a passage of a document, is of the record. */
function ofSide(side: PairAsked["a"]): readonly Thing[] {
  if ("claim" in side) return [as("record")(side.claim.question)];
  if ("conclusion" in side) return [as("record")(side.conclusion.question), as("project")(side.conclusion.project)];
  if ("rule" in side) return [as("norm")(side.rule.norm)];
  if ("amount" in side) return [as("record")(side.amount)];
  return [as("record")(side.passage.document)];
}
/** The same of a side as a candidate shows it. */
const ofShown = ({ side }: SideShown): readonly Thing[] => ofSide(side as unknown as PairAsked["a"]);
const ofMatter = (matter: PacketMatterAsked): Thing =>
  "question" in matter ? as("record")(matter.question) : as("determination")(matter.determination);

/** A row for a kind, typed by what that kind asks. */
const row = <Q extends JsonValue, P extends JsonValue>(
  kind: WorkKind<Q, P>,
  is: Row<Q>,
): readonly [string, Row<JsonValue>] => [kind.name, is as unknown as Row<JsonValue>];
const analysisRow = (kind: { readonly name: string }, is: Row<AnalysisWork>): readonly [string, Row<JsonValue>] => [
  kind.name,
  is as unknown as Row<JsonValue>,
];
const [RECIPE_WORK, TABLE_WORK, LINT_WORK] = ANALYSIS_WORK_KINDS;

/** The kinds that members ask for. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
const ASKED: ReadonlyMap<string, Row<JsonValue>> = new Map([
  row(STEP_WORK, {
    says: "next_step",
    names: ({ over, id }) => [{ is: over === "project" ? "project" : "record", id }],
    over: (reads, ctx, { over, id }) => (over === "project" ? null : questionOver(reads, ctx, id)),
  }),
  row(HYPOTHESIS_WORK, {
    says: "hypotheses",
    names: ({ question }) => [as("record")(question)],
    over: (reads, ctx, { question }) => questionOver(reads, ctx, question),
  }),
  row(VERSION_WORK, {
    says: "versions",
    names: ({ question }) => [as("record")(question)],
    over: (reads, ctx, { question }) => questionOver(reads, ctx, question),
  }),
  row(COMPARISON_WORK, {
    says: "comparison",
    names: ({ project, event, office, norms }) => [
      ...[as("record")(event), as("record")(office), as("project")(project)],
      ...norms.map(({ norm }) => as("norm")(norm)),
    ],
  }),
  analysisRow(RECIPE_WORK, {
    alone: true,
    says: "recipe",
    names: (ask) => {
      if (!("recipe" in ask)) return [];
      const { tables, documents, facts, calculations } = ask.recipe;
      return [...[...documents, ...facts, ...calculations].map(as("record")), ...tables.map(as("table"))];
    },
    words: (ask) => ("recipe" in ask ? ask.recipe.question : ""),
    over: analysisOver,
  }),
  analysisRow(TABLE_WORK, {
    alone: true,
    says: "table",
    names: (ask) => {
      if ("structure" in ask) return [as("record")(ask.structure.document)];
      return "types" in ask ? [...maybe("record", ask.types.document), as("table")(ask.types.table)] : [];
    },
    over: analysisOver,
  }),
  analysisRow(LINT_WORK, {
    alone: true,
    says: "lint",
    names: (ask) => ("lint" in ask ? [as("record")(ask.lint.calculation), ...maybe("record", ask.lint.document)] : []),
    over: analysisOver,
  }),
  row(RECOMMENDATION_WORK, {
    says: "respects",
    names: ({ candidate }) => [as("judged")(candidate)],
    about: { kind: "contradiction" },
    // Whether a member may see it is judged by its sides, and by the project that the request names. One that only a
    // hidden project's members see yet needs that project, so where none is named it stays with whoever asked.
    // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
    behind: async ({ ops }, ctx, { candidate }, project) => {
      const read = await told(ops, ctx, readCandidate, { candidate });
      if (!read.ok || (read.value.firstActOpens && project === null)) return null;
      return [...ofShown(read.value.a), ...ofShown(read.value.b)];
    },
    over: async ({ ops }, ctx, { candidate }) => {
      const read = await told(ops, ctx, readCandidate, { candidate });
      if (!read.ok) return "hidden";
      const { state, takenUp, held } = read.value;
      const isOpen = takenUp === null && state !== "dismissed" && state !== "resolved" && held.a && held.b;
      return isOpen ? null : "sides_changed";
    },
  }),
  row(JUDGMENT_WORK, {
    says: "judgments",
    names: ({ pairs }) => pairs.flatMap(({ a, b }) => [...ofSide(a), ...ofSide(b)]),
    over: async ({ ops }, ctx, { pairs }) => {
      const read = await told(ops, ctx, pairsToJudge, { pairs });
      return read.ok && !read.value.includes(null) ? null : "sides_changed";
    },
  }),
  row(DRAFTING_WORK, {
    says: "drafting",
    names: ({ draft, project }) => [as("judged")(draft), as("project")(project)],
    about: { kind: "case_draft" },
    seen: ({ drafts }, ctx, { project, draft }) => draftReached(drafts, ctx, project, draft).ok,
    titled: ({ drafts }, ctx, { project, draft }) => {
      const read = draftReached(drafts, ctx, project, draft);
      return read.ok ? read.value.parts.title.words : null;
    },
    over: ({ drafts }, ctx, { project, draft }) => {
      const read = draftReached(drafts, ctx, project, draft);
      if (!read.ok) return "hidden";
      return read.value.aside || read.value.stands.as === "published" ? "draft_closed" : null;
    },
  }),
  row(RESPONSE_WORK, { says: "responses", names: (ask) => [as("case")(ask.case)] }),
  row(POLICY_STATEMENTS_WORK, {
    says: "policy",
    names: ({ project }) => maybe("project", project),
    about: { kind: "bias" },
    words: ({ source }) => source.name,
  }),
  row(READING_WORK, {
    says: "reading",
    names: ({ document, for: purpose }) => [
      ...[as("record")(document), ...maybe("record", purpose?.question), ...maybe("project", purpose?.project)],
    ],
    over: (reads, ctx, { document }) => documentOver(reads, ctx, document),
  }),
  row(OFFICE_ACTS_WORK_KIND, {
    says: "office_acts",
    // The power first: what comes back is decided on its page.
    names: ({ document, acts }) => [
      ...acts.flatMap((act) =>
        "power" in act ? [as("power")(act.power), as("record")(act.event)] : [as("record")(act.obligation)],
      ),
      as("record")(document),
    ],
    about: { kind: "power" },
    titled: ({ powerNamed }, ctx, { acts: [first] }) =>
      first !== undefined && "power" in first ? powerNamed(ctx, first.power) : null,
    over: (reads, ctx, { document }) => documentOver(reads, ctx, document),
  }),
  row(FOLLOW_WORK, {
    says: "follow",
    names: ({ project }) => maybe("project", project),
    about: { kind: "follow" },
    words: ({ want }) => want,
  }),
  row(STANDING_WORK, {
    says: "gathering",
    names: ({ project }) => maybe("project", project),
    about: { kind: "standing_request" },
    words: ({ gather }) => gather,
  }),
  row(ACTION_WORK, {
    says: "action",
    names: ({ action }) => [as("action")(action)],
    over: (reads, ctx, { action }) => actionOver(reads, ctx, action),
  }),
  row(FILINGS_WORK, {
    says: "filings",
    names: ({ text }) => [as("text")(text)],
    over: (reads, ctx, { text }) => {
      const action = actionOfFiling(reads.filings, text as Id<string>);
      const over = actionOver(reads, ctx, action);
      if (over !== null || action === null) return over;
      const held = textsOfAction(reads.filings, ctx, action).find((one) => one.text === text);
      return held !== undefined && held.sent !== null ? "text_sent" : null;
    },
  }),
  row(THEORIES_WORK, {
    says: "theories",
    names: ({ project, about }) => [...maybe("project", project), ...about.map(ofMatter)],
  }),
  row(SCRIPT_WORK[0], {
    says: "script",
    names: ({ from }) => maybe("script", from?.script),
    about: { kind: "wizard_script" },
    words: ({ wish }) => wish,
  }),
  row(REGISTER_WORK, {
    says: "registers",
    // What is sought for a project is its members' to do; a search is told to whoever made it alone.
    alone: ({ want }) => want === "search",
    names: (ask) => (ask.want === "search" ? [] : maybe("project", ask.project)),
    about: { kind: "register" },
    words: (ask) => (ask.want === "search" ? ask.words : ""),
  }),
  row(PLAN_WORK, {
    // One that a recorded reply began was pressed by nobody.
    says: ({ reply }) => (reply === null ? "plan_options" : "plan_options_reply"),
    alone: ({ reply }) => reply !== null,
    names: ({ plan, reply }) => [as("plan")(plan), ...maybe("action", reply?.action)],
    about: { kind: "plan" },
    within: ({ plans }, ctx, { plan }) => {
      const at = planAt(plans, ctx, plan);
      return at.ok ? at.value.project : null;
    },
    titled: ({ plans }, ctx, { plan }) => {
      const title = planMarkable(plans).titled(ctx, plan as Id<string>);
      return title.ok ? title.value : null;
    },
    over: ({ plans }, ctx, { plan }) => {
      const at = planAt(plans, ctx, plan);
      if (!at.ok) return "hidden";
      return at.value.state === "closed" ? "plan_closed" : null;
    },
  }),
]);

/** The kinds that no member can ask for by an act. A run of their part has the tools of themes and guides; those of money,
 *  norms, time, obligations and organisations can't be asked for yet, and nothing proposes them (notice nn913fa1k). The one
 *  of organisations that holds two people's records against each other is never asked of an AI (src/assisting.ts). */
const UNASKED: ReadonlySet<string> = new Set(
  [
    ...[...MONEY_WORK_KINDS, NORMS_WORK_KIND, TIME_WORK_KIND, THEME_PLACEMENT_WORK],
    ...[...OBLIGATIONS_WORK_KINDS, ...ORGANISATIONS_WORK_KINDS, ...GUIDE_WORK_KINDS],
  ].map(({ name }) => name),
);

/** Throws where a kind of work is bound that nothing is told of here, or where a look that tells of one is another
 *  package's that the root doesn't name, naming it. */
export function assertAsked(kinds: readonly string[]): void {
  const untold = kinds.filter((kind) => !ASKED.has(kind) && !UNASKED.has(kind));
  if (untold.length > 0) throw new TypeError(`app/plane: no row in src/asked.ts for the work ${untold.join(", ")}`);
  const unnamed = LOOKS.filter(({ owner }) => !PLANE_PACKAGE.dependsOn.includes(owner));
  if (unnamed.length > 0)
    throw new TypeError(`app/plane: own.ts doesn't name the packages of ${unnamed.map(({ name }) => name).join(", ")}`);
}

/** The documents that a thing named was read from or rests on: a table's, a payment's, a calculation's. Such a thing goes
 *  with its document and is never expunged itself, so the document is named too, and the request goes with that. One
 *  expunged before the asking is not: what is still held of the thing stands without it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function behind(reads: Reads, ctx: CallContext, thing: Thing): readonly string[] {
  return documentsOf(reads, ctx, thing).filter((one) => expungedAt(reads.record, one as Id<string>) === null);
}
function documentsOf(reads: Reads, ctx: CallContext, { is, id }: Thing): readonly string[] {
  if (is === "table") {
    const table = countedOf(reads.datasets, ctx, { table: id as never });
    return table.ok ? maybe("record", table.value.document).map((one) => one.id) : [];
  }
  if (is !== "record") return [];
  const fact = factOf(reads.money, ctx, id);
  if (fact.ok) {
    const { source } = fact.value;
    if ("passage" in source) return [source.passage.document];
    return documentsOf(reads, ctx, "fact" in source ? as("record")(source.fact) : as("table")(source.tableRow.table));
  }
  const calculation = gradeFactsOf(reads.analysis, ctx, id);
  return calculation.ok ? calculation.value.restsOn().flatMap(({ documents }) => documents) : [];
}

type AskedNow = Parameters<AskedReader>[1];
const rowOf = (kind: string): Row<JsonValue> => {
  const row = ASKED.get(kind);
  if (row === undefined) throw new TypeError(`app/plane: nothing is told of the work ${kind}`);
  return row;
};
/** What a request names, what it is about first, and what it concerns with it, which what is asked doesn't always name. */
function namedBy(reads: Reads, ctx: CallContext, { kind, ask, subject }: AskedNow): readonly Thing[] {
  const named = rowOf(kind).names(ask);
  if (subject === null || named.some(({ id }) => id === subject)) return named;
  return [...named, as(SEES.record(reads, ctx, String(subject)) ? "record" : "project")(String(subject))];
}

/** The projects a request concerns: those it names; else the one whose work it is about; else those that draw on a question
 *  it names, and those that a question or a document it names is limited to. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
function projectsOf(
  reads: Reads,
  ctx: CallContext,
  things: readonly Thing[],
  within: string | null,
): readonly Id<string>[] {
  const { actions, filings, determinations, inquiries, record } = reads;
  const named = things.flatMap(({ is, id }) => (is === "project" ? [id as Id<string>] : []));
  if (named.length > 0) return [...new Set(named)];
  if (within !== null) return [within as Id<string>];
  const whose = things.flatMap(({ is, id }): readonly Id<string>[] => {
    if (is === "determination") {
      const seen = determinationSight(determinations, ctx, id);
      return seen === null ? [] : [seen.gate.project];
    }
    if (is !== "action" && is !== "text") return [];
    const action = actionOf(actions, ctx, is === "text" ? actionOfFiling(filings, id as Id<string>) : id);
    return action.ok && action.value.project !== null ? [action.value.project] : [];
  });
  if (whose.length > 0) return [...new Set(whose)];
  const beside = things.flatMap(({ is, id: named }) => {
    const id = named as Id<string>;
    if (is !== "record") return [];
    const drawing = questionOf(inquiries, ctx, id).ok ? projectsDrawing(inquiries, id) : [];
    return [...drawing.map(({ project }) => project), ...(wholeRestriction(record, id) ?? [])];
  });
  return [...new Set(beside)];
}

/** Whether a member may see all that a request names, judged by their own sight as it stands (`awayCredentials` of
 *  `kernel/credentials`). What it names is found by the call that asks, which sees it all. One who has left sees nothing. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const mayBeAskedReader = (
  reads: Reads,
  ops: Parameters<typeof admitCaller>[0],
  away: AwayCredentials,
): MayBeAskedReader => {
  // A call's own sight is made once, as it begins; so is another's within it, for one list asks of the same few members
  // for each request. It goes with the call.
  const made = new WeakMap<CallContext, Map<string, Promise<CallContext | null>>>();
  const sightOf = (ctx: CallContext, member: Parameters<AwayCredentials>[0]) => {
    const held = made.get(ctx) ?? new Map<string, Promise<CallContext | null>>();
    made.set(ctx, held);
    const theirs = held.get(member) ?? admitCaller(ops, away(member)).then((one) => (one.ok ? one.value : null));
    held.set(member, theirs);
    return theirs;
  };
  return async (ctx, member, request) => {
    const theirs = await sightOf(ctx, member);
    if (theirs === null) return false;
    const row = rowOf(request.kind);
    const besides = row.behind === undefined ? [] : await row.behind(reads, ctx, request.ask, request.subject);
    if (besides === null) return false;
    const things = [...namedBy(reads, ctx, request), ...besides];
    for (const { is, id } of things) if (!(await SEES[is](reads, theirs, id))) return false;
    return row.seen?.(reads, theirs, request.ask) ?? true;
  };
};

/** The projects a request concerns, or `null` where it stays with whoever asked. It looks up no title and judges nothing
 *  else, since the feed asks it of every open request of the team, and of most of them asks no more. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const sharedWithReader =
  (reads: Reads): SharedWithReader =>
  async (ctx, request) => {
    const { kind, ask, subject } = request;
    const row = rowOf(kind);
    if (typeof row.alone === "function" ? row.alone(ask) : row.alone === true) return null;
    const besides = row.behind === undefined ? [] : await row.behind(reads, ctx, ask, subject);
    if (besides === null) return null;
    return projectsOf(reads, ctx, [...namedBy(reads, ctx, request), ...besides], row.within?.(reads, ctx, ask) ?? null);
  };

/** What a request is of, as the feed is told it for a call. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const askedReader =
  (reads: Reads): AskedReader =>
  async (ctx, request) => {
    const { kind, ask, subject } = request;
    const row = rowOf(kind);
    const { activeProject, instanceNamed, actions, filings } = reads;
    const things = namedBy(reads, ctx, request);
    const action = things.flatMap(({ is, id }) =>
      is === "text" ? [actionOfFiling(filings, id as Id<string>)] : [],
    )[0];
    const within = row.within?.(reads, ctx, ask) ?? null;
    const project =
      things.find(({ is }) => is === "project")?.id ?? (within !== null && seesProject(ctx, within) ? within : null);
    const [first = null] = things;
    const of = await subjectOf();
    if (of === null) return null;
    const over = (await row.over?.(reads, ctx, ask, subject)) ?? null;
    if (over === "hidden") return null;
    // Last, once nothing more is waited for but another package's look at a script.
    for (const { is, id } of things) if (!(await SEES[is](reads, ctx, id))) return null;
    const words = row.words?.(ask) ?? "";
    return {
      says: typeof row.says === "function" ? row.says(ask) : row.says,
      subject: of,
      case:
        project !== null
          ? { kind: "project", id: project as Id<string> }
          : of.kind === "question"
            ? { kind: "question", id: of.id as Id<string> }
            : null,
      words: words === "" ? null : words,
      // Read as the request is taken, and at no look: what stands behind many things is much to find.
      get names() {
        const documents = things.flatMap((one) => behind(reads, ctx, one));
        return [...things.map(({ id }) => id), ...documents, ...(action == null ? [] : [action])];
      },
      over: project !== null && activeProject(project as Id<string>) === false ? "project_closed" : over,
    };

    /** What it is about, with its title; `null` where the call may not see that. */
    async function subjectOf() {
      const from = first?.is === "table" ? behind(reads, ctx, first)[0] : undefined;
      if (from !== undefined)
        return { kind: "document", id: from, title: (await instanceNamed(ctx, from))?.title ?? null };
      const on = first?.is === "table" ? null : first;
      // It names nothing that has a page.
      if (on === null) return { kind: row?.about?.kind ?? kind, id: kind, title: null };
      if (on.is === "action" || on.is === "text") {
        const read = actionOf(actions, ctx, action ?? on.id);
        return read.ok ? { kind: "action", id: read.value.action, title: read.value.name.words } : null;
      }
      if (on.is === "determination") return { kind: "determination", id: on.id, title: null };
      if (row?.about !== undefined && on.is !== "project" && on.is !== "record")
        return { ...row.about, id: on.id, title: row.titled?.(reads, ctx, ask) ?? null };
      const called = await instanceNamed(ctx, on.id);
      // The docket, where responses are filed, opens a case by that name.
      return called === null ? null : { ...called, ...(on.is === "case" && { kind: "case" }), id: on.id };
    }
  };
