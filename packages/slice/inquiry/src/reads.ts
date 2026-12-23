// A question as its page and a list read it, its history, and what rests on a thing.
import { asideActsOf } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type LegRole, type LegTarget, readLegTarget } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type Answer, editionsIn } from "./acting.ts";
import { isUntaken } from "./asking.ts";
import { resolveChain } from "./chain.ts";
import { conclusionMade } from "./life.ts";
import { INQUIRY_PAGE_MAX, INSTANCES_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { batches, orderAt, pageOf } from "./positions.ts";
import { isLimited, legKey, type Question, questionOf, seenAs, siblingsOf } from "./question.ts";
import { basisShown, Look } from "./shown.ts";
import { Eyes, startedBy } from "./sight.ts";
import { type InquiryState, mayLearnOf, sees } from "./state.ts";
import { ACT, ASKED_IN, DRAWING, INSTANCE, LEG, QUESTION, SUBJECT, SUGGESTION, SURFACED } from "./tables.ts";
import { json, limitOf, plain, textOrNull } from "./values.ts";
import { seesSuggestion, suggestedOf } from "./versions.ts";
import { waitsOf } from "./waits.ts";

// ---- how it came to be ----

/** The project a question was asked in, where the call may learn of it. */
export function askedIn(state: InquiryState, ctx: CallContext, question: string): Id<string> | null {
  const project = textOrNull<Id<string>>(
    state.row(sql`SELECT project FROM ${ASKED_IN} WHERE question = ${question}`)?.project,
  );
  return project !== null && mayLearnOf(state, ctx, project) ? project : null;
}

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export function originOf(state: InquiryState, ctx: CallContext, question: Question): C.QuestionOrigin {
  const { origin, takenUp } = question.extras;
  switch (origin.from) {
    case "member":
      return { from: "member" };
    case "package":
      return { from: "package", package: origin.package, of: origin.of };
    case "division": {
      const parent = questionOf(state, ctx, origin.parent);
      const siblings = siblingsOf(parent, question.id).filter((one) => questionOf(state, ctx, one) !== null);
      return { from: "division", parent: parent?.id ?? null, siblings };
    }
    case "machine": {
      const instances = instancesSeen(state, ctx, question.id);
      return {
        from: "machine",
        ...surfacedTold(state, ctx, question.id),
        instances: instances.slice(0, INSTANCES_MAX),
        more: instances.length > INSTANCES_MAX,
        takenUp,
      };
    }
  }
}

/** The run that surfaced a question and why, each `null` for a call that may not learn of the project the run was over. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function surfacedTold(
  state: InquiryState,
  ctx: CallContext,
  id: string,
): { readonly run: RunId | null; readonly why: string | null } {
  const row = state.row(sql`SELECT * FROM ${SURFACED} WHERE question = ${id}`);
  const project = textOrNull(state.row(sql`SELECT project FROM ${ASKED_IN} WHERE question = ${id}`)?.project);
  const isTold = project === null ? Number(row?.fenced ?? 0) === 0 : mayLearnOf(state, ctx, project);
  return isTold ? { run: textOrNull<RunId>(row?.run), why: textOrNull(row?.why) } : { run: null, why: null };
}

/** What a question rose from that the call may see, the newest first, and one more than are answered. */
export function instancesSeen(state: InquiryState, ctx: CallContext, question: string): readonly Id<string>[] {
  const eyes = new Eyes(state, ctx);
  const found: Id<string>[] = [];
  const rows = batches(
    Number.MAX_SAFE_INTEGER,
    (row: Row) => Number(row.n),
    (before) =>
      state.rows(
        sql`SELECT * FROM ${INSTANCE} WHERE question = ${question} AND n < ${before} ORDER BY n DESC LIMIT 200`,
      ),
  );
  for (const row of rows) {
    if (eyes.held(String(row.instance))) found.push(String(row.instance) as Id<string>);
    if (found.length > INSTANCES_MAX) break;
  }
  return found;
}

export const subjectsSeen = (state: InquiryState, ctx: CallContext, question: Question): readonly C.Subject[] => {
  const eyes = new Eyes(state, ctx);
  return question.extras.about.map((one) => one.subject).filter((one) => eyes.seesSubject(one));
};

/** A question as it is listed. Nobody is named its asker before a member's act asked it. */
export function questionListed(state: InquiryState, ctx: CallContext, question: Question): C.QuestionListed {
  const { id, words, state: stands, extras } = question;
  return {
    question: id,
    words,
    state: stands,
    origin: originOf(state, ctx, question),
    askedBy: isUntaken(question) ? null : extras.askedBy,
    at: extras.at,
    limited: isLimited(question),
    about: subjectsSeen(state, ctx, question),
    claim: conclusionMade(question)?.claim ?? null,
    published: editionsIn(state, id).length > 0,
  };
}

// ---- its page ----

/** What has become of what the legs of a question's own conclusion name, of those the call may see. */
export async function conclusionConditions(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
): Promise<C.OwnConclusion["conditions"]> {
  const conclusion = conclusionMade(question);
  if (conclusion === null) return [];
  const chain = await resolveChain(state, question, conclusion.version);
  if (!chain.findings.has(question.id)) return [];
  const look = new Look(chain, ctx);
  return basisShown(look, question.id).legs.flatMap(({ leg, conditions }) =>
    conditions.length === 0 ? [] : [{ leg, conditions }],
  );
}

// canon:vcecev — Question
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export async function readRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string },
): Answer<C.QuestionShown, C.QuestionUnknown> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  const { id, extras } = question;
  const look = new Look(await resolveChain(state, question, null), ctx);
  const basis = basisShown(look, id);
  const eyes = look.eyes;
  const made = conclusionMade(question);
  const requirement = extras.requirement;
  const last = lastAside(state, question);
  return accept({
    ...questionListed(state, ctx, question),
    seen: seenAs(state, question),
    askedIn: askedIn(state, ctx, id),
    requirement: requirement !== null && eyes.held(requirement.norm) ? requirement : null,
    drafted: extras.drafted,
    basis,
    structure: extras.structure,
    conclusion: made === null ? null : { ...made, conditions: await conclusionConditions(state, ctx, question) },
    aside: last,
    dividedInto: extras.dividedInto.filter((one) => questionOf(state, ctx, one) !== null),
    waits: waitsOf(state, ctx, id),
    documentsAside: asideNow(asideActs(state, ctx, id)),
    publishedIn: editionsIn(state, id).map(({ at, standing }) => ({ ...at, deleted: standing.deletedBy !== null })),
    hunches: basis.legs.filter((leg) => leg.hunch).map((leg) => leg.leg),
    hunchesCleared: extras.cleared
      .filter(({ target, event }) => eyes.seesTarget(target, event))
      .map(({ event: _, ...one }) => ({ ...one, target: plain(one.target) })),
  });
}

/** Why a question stands aside: a member's act, or nobody's where it was deferred for want of one. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
function lastAside(state: InquiryState, { id, state: stands }: Question): C.QuestionShown["aside"] {
  if (stands !== "deferred" && stands !== "dismissed") return null;
  const row = state.row(sql`SELECT * FROM ${ACT} WHERE question = ${id} AND did = 'set_aside' ORDER BY n DESC LIMIT 1`);
  if (row === null) return null;
  return {
    by: textOrNull<Actor>(row.by_actor),
    at: String(row.at) as Instant,
    reason: textOrNull(row.reason) ?? "",
  };
}

type Aside = C.QuestionShown["documentsAside"][number];
/** Every setting aside and restoring of a document captured for a question, oldest first, that the call may see. */
function asideActs(state: InquiryState, ctx: CallContext, question: string): readonly Aside[] {
  const acts: Aside[] = [];
  let after: string | null = null;
  do {
    const page = asideActsOf(state.given.capturing, ctx, question as Id<string>, after, 200);
    if (!page.ok) return acts;
    acts.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return acts;
}
/** The documents still set aside, each by the act that did it last. */
const asideNow = (acts: readonly Aside[]): readonly Aside[] => {
  const last = new Map(acts.map((one) => [one.document, one]));
  return [...last.values()].filter((one) => one.act === "set_aside");
};

// ---- the list ----

// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export async function listRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly states: readonly C.QuestionState[] | null;
    readonly about: C.SubjectAsked | null;
    readonly project: { readonly project: string; readonly how: "draws" | "asked_in" } | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.InquiryPage<C.QuestionListed>, C.PositionMalformed> {
  const { states, about, project } = args;
  const list = ["questions", plain(states), plain(about), plain(project)];
  const after = orderAt(state, list, args.after);
  if (!after.ok) return after;
  if (project !== null && !sees(ctx, project.project)) return accept({ items: [], next: null });
  const asked = JSON.stringify(states ?? []);
  const subject = about === null ? null : "entity" in about ? about.entity : about.document;
  if (about !== null && !new Eyes(state, ctx).seesSubject(about as C.Subject)) return accept({ items: [], next: null });
  const drawn = project?.how === "draws" ? project.project : null;
  const asker = project?.how === "asked_in" ? project.project : null;
  const rows = batches(
    after.value ?? Number.MAX_SAFE_INTEGER,
    (row: Row) => Number(row.seq),
    (before) =>
      state.rows(
        sql`SELECT q.seq, q.question FROM ${QUESTION} q WHERE q.seq < ${before} AND (${states === null ? 1 : 0} = 1 OR q.state IN (SELECT value FROM json_each(${asked}))) AND (${subject} IS NULL OR EXISTS (SELECT 1 FROM ${SUBJECT} s WHERE s.question = q.question AND s.subject = ${subject})) AND (${drawn} IS NULL OR EXISTS (SELECT 1 FROM ${DRAWING} d WHERE d.question = q.question AND d.project = ${drawn} AND d.draws = 1)) AND (${asker} IS NULL OR EXISTS (SELECT 1 FROM ${ASKED_IN} a WHERE a.question = q.question AND a.project = ${asker})) ORDER BY q.seq DESC LIMIT 100`,
      ),
  );
  return accept(
    pageOf(state, list, rows, limitOf(args.limit, INQUIRY_PAGE_MAX), (row) => {
      const question = questionOf(state, ctx, row.question);
      return question === null ? null : { order: Number(row.seq), item: questionListed(state, ctx, question) };
    }),
  );
}

// ---- its history ----

/** One act on a question as the call may read it, `null` for one it may not: on a leg, a suggestion or a document it
 *  does not see. */
export function actShown(state: InquiryState, ctx: CallContext, eyes: Eyes, row: Row): C.QuestionAct | null {
  const target = textOrNull(row.target);
  if (target !== null) {
    const read = readLegTarget(json(target));
    if (!read.ok || !eyes.seesTarget(read.value, textOrNull<Id<string>>(row.event))) return null;
  }
  const proposal = textOrNull(row.proposal);
  if (proposal !== null && row.did === "suggestion_set_aside") {
    const held = state.row(sql`SELECT * FROM ${SUGGESTION} WHERE proposal = ${proposal}`);
    if (held !== null && !seesSuggestion(state, ctx, suggestedOf(held))) return null;
  }
  return {
    did: String(row.did) as C.QuestionAct["did"],
    by: textOrNull<Actor>(row.by_actor),
    at: String(row.at) as Instant,
    reason: textOrNull(row.reason),
    leg: textOrNull<C.LegKey>(row.leg),
    version: textOrNull(row.version) ?? (row.did === "suggestion_set_aside" ? proposal : null),
    words: textOrNull(row.words),
    wait: textOrNull<C.WaitId>(row.wait),
    document: null,
  };
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function historyRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly after: string | null; readonly limit: number },
): Answer<C.InquiryPage<C.QuestionAct>, C.QuestionUnknown | C.PositionMalformed> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  const list = ["history", question.id];
  const after = orderAt(state, list, args.after);
  if (!after.ok) return after;
  const eyes = new Eyes(state, ctx);
  const own = state.rows(sql`SELECT * FROM ${ACT} WHERE question = ${question.id} ORDER BY n`).map((row, i) => ({
    at: Date.parse(String(row.at)),
    place: i,
    act: actShown(state, ctx, eyes, row),
  }));
  const documents = asideActs(state, ctx, question.id).map((one, i) => ({
    at: Date.parse(one.at),
    place: i,
    act: {
      did: one.act === "set_aside" ? ("document_set_aside" as const) : ("document_restored" as const),
      by: one.by,
      at: one.at,
      reason: one.reason,
      leg: null,
      version: null,
      words: null,
      wait: null,
      document: one.document as Id<string>,
    },
  }));
  // Both lists only grow, so an act keeps the place that the instant and its own list give it.
  const all = [...own.map((one) => ({ ...one, of: 0 })), ...documents.map((one) => ({ ...one, of: 1 }))]
    .map((one) => ({ ...one, order: (one.at % 2 ** 42) * 512 + ((one.place * 2 + one.of) % 512) }))
    .sort((one, other) => other.order - one.order);
  const from = after.value === null ? all : all.filter((one) => one.order < (after.value ?? 0));
  return accept(
    pageOf(state, list, from, limitOf(args.limit, INQUIRY_PAGE_MAX), ({ act, order }) =>
      act === null ? null : { order, item: act },
    ),
  );
}

// ---- what rests on a thing ----

/** Whether a leg's row still counts as resting where it does. */
const isLive = (row: Row): boolean => row.stands === "live" || row.stands === "accepted";

export function legRow(row: Row): C.RestingLeg {
  return {
    question: String(row.question) as C.QuestionId,
    version: row.version === "" ? null : String(row.version),
    leg: String(row.leg) as C.LegKey,
    role: String(row.role) as LegRole,
    live: isLive(row),
  };
}

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export async function restingRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly on: string; readonly after: string | null; readonly limit: number },
): Answer<C.InquiryPage<C.RestingLeg>, C.PositionMalformed> {
  const list = ["resting", args.on];
  const after = orderAt(state, list, args.after);
  if (!after.ok) return after;
  const eyes = new Eyes(state, ctx);
  type Known = { readonly question: Question; readonly event: ReturnType<typeof startedBy> };
  const known = new Map<string, Known | null>();
  const knownOf = (id: string): Known | null => {
    const question = questionOf(state, ctx, id);
    return question === null ? null : { question, event: startedBy(state, question.id) };
  };
  const rows = batches(
    after.value ?? 0,
    (row: Row) => Number(row.n),
    (from) =>
      state.rows(
        sql`SELECT * FROM ${LEG} WHERE (target = ${args.on} OR (kind = 'published_case' AND address = ${args.on})) AND n > ${from} ORDER BY n LIMIT 200`,
      ),
  );
  return accept(
    pageOf(state, list, rows, limitOf(args.limit, INQUIRY_PAGE_MAX), (row) => {
      const id = String(row.question);
      if (!known.has(id)) known.set(id, knownOf(id));
      const held = known.get(id) ?? null;
      const target = held === null ? null : targetOf(held.question, row);
      const event = held?.event(textOrNull(row.version), String(row.leg)) ?? null;
      if (target === null || !eyes.seesTarget(target, event)) return null;
      return { order: Number(row.n), item: legRow(row) };
    }),
  );
}

/** What the leg a row is of rests on, from the question that holds it. */
export function targetOf(question: Question, row: Row): LegTarget | null {
  const { live, extras, versions } = question;
  const legs =
    row.version === ""
      ? [...live.legs, ...extras.withdrawn.map((one) => one.leg)]
      : (versions.find((one) => one.name === row.version)?.legs ?? []);
  return legs.find((leg) => legKey(leg) === row.leg)?.target ?? null;
}
