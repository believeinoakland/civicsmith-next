// What a project, or a member outside any, makes of something noticed: adopted, made a question, deferred or set aside,
// each kept with what the finding said then. One project's decision is told to no other.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type OpenedFor, openFor, type QuestionId, type Subject, type SubjectAsked } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { ActRefused } from "./hypotheses.ts";
import { drawn, newAct } from "./ids.ts";
import { SHOWN_MOST, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import {
  dated,
  type Finding,
  findingOf,
  findingRead,
  formOf,
  keyOf,
  markOf,
  mayShow,
  type Noticed,
  noticedNow,
  nowOf,
  shownInstances,
  sourcesFor,
} from "./noticed.ts";
import { type Answer, accept, type Items, type Judged, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, runIn, tell, UnderstandingState } from "./state.ts";
import { ASKED, DECISION, SAID } from "./tables.ts";
import { type Under, underOf } from "./under.ts";
import { compared, idOf, json, limitOf, plain, textOrNull } from "./values.ts";
import { keepWords, wordingOrLeft, writtenOrNone } from "./wording.ts";

// ---- a decision, as it is read ----

/** Whether a check found more than it had when somebody decided on it. */
const foundSince = (row: Row, noticed: Noticed | null): boolean => {
  if (noticed === null) return false;
  const then = new Set(json<readonly string[]>(row.found));
  return noticed.instances.some((instance) => !then.has(markOf(instance)));
};
const decisionOf = (eyes: Eyes, row: Row, noticed: Noticed | null): C.NoticedDecision => {
  const question = textOrNull<QuestionId>(row.question);
  return {
    did: String(row.did) as C.NoticedDecision["did"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    why: writtenOrNone(eyes.state, row.act, "why"),
    question: question !== null && eyes.question(question) !== null ? question : null,
    foundSince: foundSince(row, noticed),
  };
};
/** The last decision a project made on a finding, or that was made outside any. */
const lastOn = (state: UnderstandingState, form: string, project: string | null): Row | null =>
  state.row(sql`SELECT * FROM ${DECISION} WHERE finding = ${form} AND project IS ${project} ORDER BY n DESC LIMIT 1`);

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function findingShown(eyes: Eyes, noticed: Noticed, project: string | null): C.NoticedFinding {
  const { of, derivation, denominator, falseAlarms, grade, level } = noticed;
  const last = lastOn(eyes.state, formOf(of), project);
  return {
    finding: keyOf(eyes.state, of),
    source: of.source,
    check: of.check,
    version: of.version,
    project: of.project as Id<string> | null,
    ...shownInstances(noticed),
    ...{ derivation, denominator, falseAlarms, grade, level },
    decision: last === null ? null : decisionOf(eyes, last, noticed),
  };
}
/** Whether a finding still waits for a decision. */
export const isOpen = ({ decision }: C.NoticedFinding): boolean => decision === null || decision.foundSince;

/** What is noticed for a project, with what belongs to none and that it decided on; or, for none, what belongs to
 *  none. */
export async function noticedFor(
  eyes: Eyes,
  project: string | null,
): Promise<{ readonly findings: readonly C.NoticedFinding[]; readonly unread: readonly C.NoticedSource[] }> {
  const read = [...(await sourcesFor(eyes, project))];
  const decided = new Set(
    project === null
      ? []
      : eyes.state
          .rows(sql`SELECT DISTINCT finding FROM ${DECISION} WHERE project = ${project}`)
          .map((row) => String(row.finding))
          .filter((form) => findingRead(form).project === null),
  );
  if (decided.size > 0)
    for (const { source, found } of await sourcesFor(eyes, null))
      read.push({ source, found: found?.filter(({ of }) => decided.has(formOf(of))) ?? null });
  const unread = new Map(
    read.filter(({ found }) => found === null).map(({ source }) => [JSON.stringify(source), source]),
  );
  const findings = read.flatMap(({ found }) => found ?? []).map((one) => findingShown(eyes, one, project));
  return { findings, unread: [...unread.values()] };
}

type Order = readonly [string, string];
const inOrder = ([a, x]: Order, [b, y]: Order): number => compared(b, a) || compared(x, y);
const orderOf = ({ instances, finding }: C.NoticedFinding): Order => [dated(instances[0]?.at ?? null), finding];

// ---- the reads ----

// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:srb8az — A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it
// canon:kgchn4 — A goal may direct what is sought, and never filters what is recorded, kept or shown
export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly states: readonly C.NoticedState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  C.UnderstandingPage<C.NoticedFinding> & { readonly unread: readonly C.NoticedSource[] },
  PositionCode | C.PositionMalformed
> {
  const { project, states } = args;
  const refused = positionRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const list = ["noticed_findings", project, states === null ? null : [...states]];
  const from = readAfter<Order>(state, list, args.after);
  if (!from.ok) return from;
  const { findings, unread } = await noticedFor(new Eyes(state, ctx), project);
  const isAsked = (one: C.NoticedFinding): boolean =>
    states === null ||
    (isOpen(one) && states.includes("open")) ||
    (one.decision !== null && states.includes(one.decision.did));
  const rest = findings
    .filter((one) => isAsked(one) && (from.value === null || inOrder(orderOf(one), from.value) > 0))
    .sort((a, b) => inOrder(orderOf(a), orderOf(b)));
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  return accept({
    ...(await pageOf(
      state,
      list,
      rest,
      most,
      (one) => plain(orderOf(one)),
      (one) => one,
    )),
    unread,
  });
}

// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export async function readRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly finding: string;
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  { readonly finding: C.NoticedFinding; readonly instances: C.UnderstandingPage<C.NoticedInstance> },
  PositionCode | C.NoticedUnknown | C.NoticedUnread | C.PositionMalformed
> {
  const refused = positionRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const noticed = await noticedNow(eyes, args.finding);
  if (noticed === "unread") return refuse("noticed_unread");
  if (noticed === "no_longer") return refuse("noticed_unknown");
  const list = ["instances", formOf(noticed.of)];
  const from = readAfter<Order>(state, list, args.after);
  if (!from.ok) return from;
  const place = (one: C.NoticedInstance): Order => [dated(one.at), markOf(one)];
  const rest = noticed.instances.filter((one) => from.value === null || inOrder(place(one), from.value) > 0);
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const instances = await pageOf(
    state,
    list,
    rest,
    most,
    (one) => plain(place(one)),
    (one) => one,
  );
  return accept({ finding: findingShown(eyes, noticed, args.project), instances });
}

/** What a finding said when it was decided on; `null` once a thing it rested on is held no longer, or is not the
 *  call's to see, and while its check may not be shown. */
async function saidOf(eyes: Eyes, act: unknown, finding: Finding): Promise<C.NoticedDecided["said"]> {
  const row = eyes.state.row(sql`SELECT * FROM ${SAID} WHERE act = ${String(act)}`);
  if (row === null || !json<readonly string[]>(row.rests).every((id) => eyes.held(id))) return null;
  return (await mayShow(eyes, finding)) ? json(row.said) : null;
}
// canon:bwp4zd — Setting a finding aside is recorded with its reason
async function decidedOf(eyes: Eyes, row: Row): Promise<C.NoticedDecided> {
  const { state } = eyes;
  const finding = findingRead(row.finding);
  const now = await nowOf(eyes, finding);
  const noticed = typeof now === "object" ? now : null;
  return {
    finding: keyOf(state, finding),
    source: finding.source,
    check: finding.check,
    version: finding.version,
    project: finding.project as Id<string> | null,
    said: await saidOf(eyes, row.act, finding),
    now: typeof now === "object" ? "noticed" : now,
    decision: decisionOf(eyes, row, noticed),
    last: lastOn(state, String(row.finding), textOrNull(row.project))?.n === row.n,
  };
}

export async function decisionsRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly finding: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.UnderstandingPage<C.NoticedDecided>, PositionCode | C.PositionMalformed> {
  const refused = positionRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const named = args.finding === null ? null : findingOf(state, args.finding);
  if (args.finding !== null && named === null) return accept({ items: [], next: null });
  const form = named === null ? null : formOf(named);
  return decisionsIn(state, ctx, ["decisions", args.project, form], args, form, () => true);
}
async function decisionsIn(
  state: UnderstandingState,
  ctx: CallContext,
  list: readonly (string | null)[],
  { project, after, limit }: { readonly project: string | null; readonly after: string | null; readonly limit: number },
  form: string | null,
  isAsked: (row: Row) => boolean,
): Promise<Judged<C.UnderstandingPage<C.NoticedDecided>, C.PositionMalformed>> {
  const from = readAfter<number>(state, [...list], after);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = state.rows(
    sql`SELECT * FROM ${DECISION} WHERE project IS ${project} AND (${form} IS NULL OR finding = ${form}) AND n < ${from.value ?? Number.MAX_SAFE_INTEGER} ORDER BY n DESC`,
  );
  const most = limitOf(limit, UNDERSTANDING_PAGE_MAX);
  return accept(
    await pageOf(
      state,
      [...list],
      rows,
      most,
      ({ n }) => Number(n),
      (row) => (isAsked(row) ? decidedOf(eyes, row) : null),
    ),
  );
}

// canon:t2phg0 — From aspiration to finding
export async function adoptedInto(
  understanding: C.Understanding,
  ctx: CallContext,
  project: unknown,
  after: string | null,
  limit: number,
): Promise<Judged<C.UnderstandingPage<C.NoticedDecided>, PositionCode | C.PositionMalformed>> {
  const state = UnderstandingState.of(understanding);
  if (typeof project !== "string") return refuse("project_absent");
  const refused = positionRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const isStanding = (row: Row): boolean =>
    row.did === "adopted" && lastOn(state, String(row.finding), project)?.n === row.n;
  return decisionsIn(state, ctx, ["adopted", project], { project, after, limit }, null, isStanding);
}

// ---- deciding ----

/** What is noticed under a key, for a project, or a member outside any, that would decide on it. */
async function decidable(
  eyes: Eyes,
  key: string,
  project: string | null,
): Promise<Judged<Noticed, C.NoticedUnknown | C.ForAnotherProject>> {
  const noticed = await noticedNow(eyes, key);
  if (typeof noticed !== "object") return refuse("noticed_unknown");
  if (noticed.of.project !== null && noticed.of.project !== project) return refuse("for_another_project");
  return accept(noticed);
}

type Deciding = {
  readonly noticed: Noticed;
  readonly under: Under;
  readonly project: string | null;
  readonly did: C.NoticedDecision["did"];
  readonly why: C.Wording | null;
  readonly question: string | null;
};
/** Everything the instances shown with a finding name. */
const namedIn = (noticed: Noticed): readonly string[] => [
  ...new Set(
    shownInstances(noticed).instances.flatMap(({ subject, rests }) => [
      ...(subject === null ? [] : [subject]),
      ...rests,
    ]),
  ),
];
/** Keeps a decision with what the finding said then. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
function keepDecision(eyes: Eyes, tx: Transaction, { noticed, under, project, did, why, question }: Deciding): Row {
  const { state, ctx } = eyes;
  const act = newAct(state);
  const { of, derivation, denominator, falseAlarms, grade, level } = noticed;
  const found = canonicalJson(noticed.instances.map(markOf));
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${DECISION} (act, finding, project, did, by_actor, at, question, found) VALUES (${act}, ${formOf(of)}, ${project}, ${did}, ${ctx.caller}, ${state.instant()}, ${question}, ${found}) RETURNING *`,
  );
  const shown = shownInstances(noticed);
  const said = { ...shown, derivation, denominator, falseAlarms, grade, level };
  // An id the record does not know can be told of by nobody, so what it stands for never goes with a document here.
  const rests = namedIn(noticed).filter((id) => eyes.held(id));
  runIn(
    tx,
    sql`INSERT INTO ${SAID} (act, project, said, rests, under) VALUES (${act}, ${project}, ${canonicalJson(plain(said))}, ${canonicalJson(rests)}, ${canonicalJson(under)})`,
  );
  if (why !== null) keepWords(tx, { act, field: "why", kind: "decision", thing: null, bundle: project }, why);
  tell(state, tx, { did: "noticed_decided", by: ctx.caller, project, question });
  if (row === undefined) throw new TypeError("understanding: a decision just written is not held");
  return row;
}

export async function decideRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly finding: string;
    readonly project: string | null;
    readonly decide: "adopted" | "deferred" | "set_aside";
    readonly reason: C.Wording | null;
  },
): Answer<
  { readonly decision: C.NoticedDecision },
  | ActRefused
  | PositionCode
  | C.NoticedUnknown
  | C.ProjectMissing
  | C.ForAnotherProject
  | C.ReasonMissing
  | C.TextMalformed
> {
  const { project, decide } = args;
  const barred = () => actRefused(state, ctx) ?? positionRefused(state, ctx, project);
  const refused = barred();
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const noticed = await decidable(eyes, args.finding, project);
  if (!noticed.ok) return noticed;
  if (decide === "adopted" && project === null) return refuse("project_missing");
  if (decide !== "adopted" && args.reason === null) return refuse("reason_missing");
  const why = wordingOrLeft(args.reason, TEXT_MAX.reason);
  if (why === undefined) return refuse("text_malformed");
  const under = await underOf(eyes, namedIn(noticed.value));
  return state.transact(ctx, (tx) => {
    const again = barred();
    if (again !== null) return refuse(again);
    const row = keepDecision(eyes, tx, { noticed: noticed.value, under, project, did: decide, why, question: null });
    return accept({ decision: decisionOf(eyes, row, noticed.value) });
  });
}

// ---- making a question of it ----

/** The question made already of a finding for a project, or for none, that the call may see, with the name its origin
 *  gives. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
function askedOf(
  eyes: Eyes,
  form: string,
  project: string | null,
): { readonly name: string; readonly question: QuestionId } | null {
  const rows = eyes.state.rows(
    sql`SELECT name, question FROM ${ASKED} WHERE finding = ${form} AND project IS ${project} ORDER BY question`,
  );
  const seen = rows.find((row) => eyes.question(String(row.question)) !== null);
  return seen === undefined ? null : { name: String(seen.name), question: idOf(seen.question) as QuestionId };
}
type Opened = { readonly question: QuestionId; readonly already: boolean };
/** Opens the question under a name that tells of no project, and keeps what that name stands for. */
function openIn(
  { state, ctx }: Eyes,
  tx: Transaction,
  form: string,
  project: string | null,
  name: string,
  asked: Omit<OpenedFor, "of" | "legs" | "concludesItself">,
): Judged<Opened, PositionCode | "subject_unknown" | "person_unacknowledged" | C.TextMalformed> {
  const opened = openFor(state.given.opener, tx, ctx, { ...asked, of: name, legs: null, concludesItself: false });
  if (!opened.ok) {
    const { code } = opened;
    switch (code) {
      case "project_absent":
      case "not_a_participant":
      case "not_joined":
      case "subject_unknown":
      case "person_unacknowledged":
      case "text_malformed":
        return opened as Extract<Outcome<never, typeof code, Items>, { readonly ok: false }>;
      default:
        throw new TypeError(`understanding: a question of something noticed was refused (${code})`);
    }
  }
  runIn(
    tx,
    sql`INSERT OR IGNORE INTO ${ASKED} (name, finding, project, question) VALUES (${name}, ${form}, ${project}, ${opened.value.question})`,
  );
  return accept(opened.value);
}

// canon:19phqh — Discovery loop
export async function askRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly finding: string;
    readonly words: C.Wording;
    readonly about: readonly SubjectAsked[];
    readonly project: string | null;
    readonly acknowledged: readonly string[];
  },
): Answer<
  Opened,
  | ActRefused
  | PositionCode
  | C.NoticedUnknown
  | C.ForAnotherProject
  | "subject_unknown"
  | "person_unacknowledged"
  | C.TextMalformed
> {
  const { project, about, acknowledged, words } = args;
  const barred = () => actRefused(state, ctx) ?? positionRefused(state, ctx, project);
  const refused = barred();
  if (refused !== null) return refuse(refused);
  const before = new Eyes(state, ctx);
  const noticed = await decidable(before, args.finding, project);
  if (!noticed.ok) return noticed;
  const form = formOf(noticed.value.of);
  const under = await underOf(before, namedIn(noticed.value));
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof askRun>> => {
    const again = barred();
    if (again !== null) return refuse(again);
    const eyes = new Eyes(state, ctx);
    const asked = askedOf(eyes, form, project);
    if (asked !== null) return accept({ question: asked.question, already: true });
    const opened = openIn(eyes, tx, form, project, drawn(state.given.randomness), {
      words: words.words,
      drafted: words.drafted,
      project: project as Id<string> | null,
      about: about as readonly Subject[],
      acknowledged,
      surfaced: null,
    });
    if (!opened.ok) return opened;
    keepDecision(eyes, tx, {
      noticed: noticed.value,
      under,
      project,
      did: "asked",
      why: null,
      question: opened.value.question,
    });
    return opened;
  });
}

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export async function surfaceRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly finding: string; readonly words: string; readonly about: readonly SubjectAsked[] },
): Answer<Opened, C.OutsideARun | C.NoticedUnknown | "subject_unknown" | C.TextMalformed> {
  if (ctx.run === null) return refuse("outside_a_run");
  const project = ctx.run.context.kind === "project" ? ctx.run.context.item : null;
  const noticed = await decidable(new Eyes(state, ctx), args.finding, project);
  if (!noticed.ok) return refuse("noticed_unknown");
  const { of, instances } = noticed.value;
  const form = formOf(of);
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof surfaceRun>> => {
    const eyes = new Eyes(state, ctx);
    const named = instances.flatMap(({ subject, rests }) => {
      const id = [...(subject === null ? [] : [subject]), ...rests].find((one) => eyes.thing(one));
      return id === undefined ? [] : [id];
    });
    // Nothing the record holds stands for it, so there is nothing a question could rise from.
    if (named.length === 0) return refuse("noticed_unknown");
    const name = askedOf(eyes, form, project)?.name ?? drawn(state.given.randomness);
    const opened = openIn(eyes, tx, form, project, name, {
      words: args.words,
      drafted: null,
      project: null,
      about: args.about as readonly Subject[],
      acknowledged: [],
      surfaced: { instances: [...new Set(named)].slice(0, SHOWN_MOST), why: of.check },
    });
    if (opened.ok || opened.code === "subject_unknown" || opened.code === "text_malformed")
      return opened as Awaited<ReturnType<typeof surfaceRun>>;
    throw new TypeError(`understanding: a surfaced question was refused (${opened.code})`);
  });
}
