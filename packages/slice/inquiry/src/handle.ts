// What the packages above ask of questions by the handle, the readers the composition root hands on, and the slots
// others fill.
import type { PurposeWordsReader } from "@civicsmith/intake-acquisition";
import type { RestingReader } from "@civicsmith/intake-capture";
import type { QuestionCheck } from "@civicsmith/kernel-credentials";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Author, type BasisVersion, compositionDigest, type Leg } from "@civicsmith/slice-basis";
import type { CitedReader } from "@civicsmith/slice-content";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Finding, groundsShown, originsShown, resolveChain } from "./chain.ts";
import { hiddenIn, hunchesIn } from "./citing.ts";
import { type Items, uncitableAgain } from "./judge.ts";
import { conclusionMade } from "./life.ts";
import { FEED_MOST, INQUIRY_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { personsIn } from "./persons.ts";
import { orderAt, pageOf } from "./positions.ts";
import {
  heldOf,
  isLimited,
  legKey,
  type Question,
  questionOf as readQuestion,
  siblingsOf,
  type VersionHeld,
  versionOf,
} from "./question.ts";
import { actShown, originOf, subjectsSeen, targetOf } from "./reads.ts";
import { Look } from "./shown.ts";
import { Eyes, stoodOf } from "./sight.ts";
import { actRefused, InquiryState } from "./state.ts";
import { ACT, CHANGED, LEG, QUESTION, SUBJECT } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";
import { asQuestion, moveTo } from "./versions.ts";

// ---- a question, and its versions ----

export function questionOf(
  inquiries: C.Inquiries,
  ctx: CallContext,
  id: unknown,
): Outcome<C.Question, C.QuestionUnknown> {
  const state = InquiryState.of(inquiries);
  const question = readQuestion(state, ctx, id);
  if (question === null) return refuse("question_unknown");
  return accept({
    id: question.id,
    words: question.words,
    state: question.state,
    origin: originOf(state, ctx, question),
    about: subjectsSeen(state, ctx, question),
    conclusion: conclusionMade(question),
    limitedTo: question.view.restrictedTo,
  });
}

/** A version as whoever would stand on it is given it. */
function standing(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  { version, held }: { readonly version: BasisVersion; readonly held: VersionHeld },
): C.VersionStanding {
  const hidden = hiddenIn(state, ctx, question, version.name);
  return {
    state: held.state,
    by: version.by,
    claim: version.claim,
    legs: version.legs.length - hidden.size,
    withheld: hidden.size > 0,
    legLeftBehind: held.legLeftBehind,
    digest: compositionDigest(version),
  };
}

export function versionStanding(
  inquiries: C.Inquiries,
  ctx: CallContext,
  id: Id<string>,
  name: string,
): Outcome<C.VersionStanding, C.QuestionUnknown | C.VersionUnknown> {
  const state = InquiryState.of(inquiries);
  const question = readQuestion(state, ctx, id);
  if (question === null) return refuse("question_unknown");
  const asked = asQuestion(state, ctx, question, name);
  const found = asked === null ? null : versionOf(asked.question, name);
  return asked === null || found === null
    ? refuse("version_unknown")
    : accept(standing(state, ctx, asked.question, found));
}

// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
export function acceptOwnVersion(
  inquiries: C.Inquiries,
  open: Transaction | null,
  ctx: CallContext,
  id: Id<string>,
  name: string,
): Outcome<
  C.VersionStanding,
  | C.QuestionUnknown
  | C.QuestionDivided
  | C.VersionUnknown
  | C.VersionNotAccepted
  | C.LegUncitable
  | "not_a_session"
  | "capability_missing",
  Items
> {
  const state = InquiryState.of(inquiries);
  const accepting = (tx: Transaction): ReturnType<typeof acceptOwnVersion> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const question = readQuestion(state, ctx, id);
    if (question === null) return refuse("question_unknown");
    if (question.state === "divided") return refuse("question_divided");
    const found = versionOf(question, name);
    if (found === null)
      return refuse(asQuestion(state, ctx, question, name) === null ? "version_unknown" : "version_not_accepted");
    const { version, held } = found;
    if (held.state === "accepted") return accept(standing(state, ctx, question, found));
    if (version.by.by !== "member" || version.by.member !== ctx.caller) return refuse("version_not_accepted");
    const again = uncitableAgain(state, ctx, question, name, version.legs);
    if (!again.ok) return again;
    const made = moveTo(state, tx, ctx, question, name, "accepted", null);
    return accept(standing(state, ctx, made, { version, held: heldOf(made, name) ?? held }));
  };
  return open === null ? state.transact(ctx, accepting) : accepting(state.join(open));
}

// canon:zj8j2j — The obligation is derived on read from facts about the target
export function basesHeld(
  inquiries: C.Inquiries,
  ctx: CallContext,
  id: Id<string>,
  after: string | null,
  limit: number,
): Outcome<C.InquiryPage<C.BasisHeld>, C.QuestionUnknown | C.PositionMalformed> {
  const state = InquiryState.of(inquiries);
  const question = readQuestion(state, ctx, id);
  if (question === null) return refuse("question_unknown");
  const list = ["bases", question.id];
  const from = orderAt(state, list, after);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const stood = stoodOf(state, question.id);
  const legs = (version: string | null, of: readonly Leg[]): C.BasisHeld["legs"] =>
    of.map((leg) => {
      const was = stood(version, legKey(leg));
      const { target, role, hunch } = leg;
      return {
        leg: legKey(leg),
        target,
        role,
        hunch,
        at: leg.at as Instant,
        cited: was?.cited ?? null,
        seen: eyes.seesTarget(target, was?.event ?? null),
      };
    });
  const accepted = question.versions
    .filter((one) => heldOf(question, one.name)?.state === "accepted" && !heldOf(question, one.name)?.expunged)
    .map((one) => ({
      version: one.name,
      digest: compositionDigest(one),
      hidden: heldOf(question, one.name)?.hidden ?? false,
      claim: one.claim,
      by: one.by,
      at: one.at,
      legs: () => legs(one.name, one.legs),
    }));
  const live = {
    version: null,
    digest: null,
    hidden: false,
    claim: null,
    ...lastTouched(state, ctx, eyes, question),
    legs: () => legs(null, question.live.legs),
  };
  // Versions are only added at the end, so each keeps its place; the live basis is the first.
  const all = [live, ...accepted].map((one, i) => ({ one, order: i + 1 }));
  return accept(
    pageOf(
      state,
      list,
      all.filter(({ order }) => order > (from.value ?? 0)),
      limitOf(limit, INQUIRY_PAGE_MAX),
      ({ one, order }) => ({ order, item: { ...one, legs: one.legs() } }),
    ),
  );
}

/** The acts that change a question's live basis. */
const ON_BASIS =
  "leg_cited leg_changed leg_withdrawn leg_restored leg_narrowed newer_copy_adopted statement_applied hunch_cleared legs_grouped";

/** Who changed a live basis last, and when, as the call's own history of the question has it; else who asked. */
function lastTouched(
  state: InquiryState,
  ctx: CallContext,
  eyes: Eyes,
  question: Question,
): { readonly by: Author; readonly at: Instant } {
  const rows = state.rows(sql`SELECT * FROM ${ACT} WHERE question = ${question.id} ORDER BY n DESC`);
  for (const row of rows) {
    // One made in a version left the live basis as it was, and so did a statement recorded with the claim.
    const isOfClaim = row.did === "statement_applied" && row.leg === null;
    if (!ON_BASIS.split(" ").includes(String(row.did)) || row.version !== null || isOfClaim) continue;
    const act = actShown(state, ctx, eyes, row);
    if (act !== null && act.by !== null) return { by: { by: "member", member: act.by }, at: act.at };
  }
  const { askedBy, at } = question.extras;
  return { by: askedBy === null ? { by: "machine" } : { by: "member", member: askedBy }, at };
}

// ---- the chain ----

// canon:xndp3h — Strength is derived, never stated
export async function chainOf(
  inquiries: C.Inquiries,
  ctx: CallContext,
  asked: C.ChainAsked,
): Promise<Outcome<C.Chain, C.QuestionUnknown | C.VersionUnknown>> {
  const state = InquiryState.of(inquiries);
  const question = readQuestion(state, ctx, asked.question);
  if (question === null) return refuse("question_unknown");
  const { version } = asked;
  const read = version === null ? { question } : asQuestion(state, ctx, question, version);
  if (read === null) return refuse("version_unknown");
  const resolved = await resolveChain(state, read.question, version, asked);
  const look = new Look(resolved, ctx);
  const { hunches, whole } = hunchesIn(look);
  const findings = new Map(
    [...resolved.findings].map(([id, finding]) => [id, resolvedFinding(state, ctx, look, id, finding)]),
  );
  return accept({ facts: resolved.facts, findings, hunches, whole, seen: look.whole });
}

// canon:7xjzw9 — A published child names its parent and its siblings
function resolvedFinding(
  state: InquiryState,
  ctx: CallContext,
  look: Look,
  id: string,
  { question, version, basis, legs }: Finding,
): C.FindingResolved {
  const seen = look.legs(id);
  const { origin } = question.extras;
  const claim =
    version === null
      ? (conclusionMade(question)?.claim ?? null)
      : (versionOf(question, version)?.version.claim ?? null);
  return {
    question: question.id,
    words: question.words,
    version,
    claim,
    seen: look.sees(id),
    legs: legs.map(({ key, leg, read }, i) => ({
      leg: key,
      target: leg.target,
      by: leg.by,
      seen: seen[i] === true,
      conditions: look.conditions(read),
    })),
    grounds: groundsShown(question, version, basis),
    origins: originsShown(
      look.resolved,
      id,
      (place) => seen[place] === true,
      (thing) => look.eyes.hides(thing),
    ),
    dividedFrom:
      origin.from === "division"
        ? {
            parent: origin.parent,
            siblings: siblingsOf(readQuestion(state, state.given.whole(), origin.parent), question.id),
          }
        : null,
  };
}

// ---- persons ----

export const personsNamedIn = async (
  inquiries: C.Inquiries,
  ctx: CallContext,
  text: string,
  subjects: readonly C.SubjectAsked[],
) => personsIn(InquiryState.of(inquiries), ctx, text, subjects);

// canon:h4q6j7 — The assistant gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run
// canon:02pqdd — The system gathers about a person only once a member has tied that person to the question, and only up to a fixed amount per run
export function personTied(inquiries: C.Inquiries, ctx: CallContext, id: Id<string>, person: EntityId): boolean {
  const question = readQuestion(InquiryState.of(inquiries), ctx, id);
  // One the machine tied as it surfaced the question names no member.
  return (
    question?.extras.about.some(
      ({ subject, by }) => "entity" in subject && subject.entity === person && (by !== null || isTaken(question)),
    ) ?? false
  );
}
/** Whether a member's act asked a question the machine raised, its subjects with it. */
const isTaken = ({ extras }: Question): boolean => extras.takenUp !== null;

// ---- the feed ----

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function questionsChangedAfter(inquiries: C.Inquiries, after: C.QuestionPosition | null, limit: number) {
  const rows = InquiryState.of(inquiries).rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const changes = rows.map(
    (row): C.QuestionChanged => ({
      position: Number(row.position) as C.QuestionPosition,
      question: String(row.question) as C.QuestionId,
      what: String(row.what) as C.QuestionChanged["what"],
      version: textOrNull(row.version),
      at: String(row.at) as Instant,
    }),
  );
  return { changes, next: changes.at(-1)?.position ?? after };
}

// ---- the slots ----

export function registerWorkOrder(inquiries: C.Inquiries, order: C.WorkOrder): Outcome<true, C.WorkOrderRegistered> {
  const state = InquiryState.of(inquiries);
  if (state.order !== null) return refuse("work_order_registered");
  state.order = order;
  return accept(true);
}

export function registerAcceptedFindings(
  inquiries: C.Inquiries,
  reader: C.AcceptedFindingReader,
): Outcome<true, C.AcceptedFindingsRegistered> {
  const state = InquiryState.of(inquiries);
  if (state.accepted !== null) return refuse("accepted_findings_registered");
  state.accepted = reader;
  return accept(true);
}

// ---- the readers the root hands on ----

// canon:m3nb22 — A count is a disclosure
export const citedReader = (inquiries: C.Inquiries): CitedReader => {
  const state = InquiryState.of(inquiries);
  return (ctx, pieces) => {
    const known = new Map<string, Question | null>();
    return pieces.map(({ document, address }) =>
      state
        .rows(
          sql`SELECT * FROM ${LEG} WHERE kind = 'content' AND target = ${document} AND address = ${address} AND stands NOT IN ('withdrawn', 'rejected')`,
        )
        .some((row: Row) => {
          const id = String(row.question);
          if (!known.has(id)) known.set(id, readQuestion(state, ctx, id));
          const question = known.get(id) ?? null;
          return question !== null && targetOf(question, row) !== null;
        }),
    );
  };
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader = (inquiries: C.Inquiries): RestingReader => {
  const state = InquiryState.of(inquiries);
  return (documents, within) => {
    const asked = JSON.stringify(documents);
    const resting = state.rows(
      sql`SELECT DISTINCT s.question, q.limited FROM ${SUBJECT} s JOIN ${QUESTION} q ON q.question = s.question WHERE s.subject IN (SELECT value FROM json_each(${asked})) ORDER BY s.question`,
    );
    return resting.flatMap((row): Id<string>[] => {
      const id = String(row.question) as Id<string>;
      const question = readQuestion(state, state.given.whole(), id);
      if (question === null) return [];
      // What the machine suggested a question is about rests on nothing until a member's act.
      const isTied = question.extras.about.some(
        ({ subject, by }) =>
          "document" in subject && documents.includes(subject.document) && (by !== null || isTaken(question)),
      );
      if (!isTied) return [];
      const limitedTo = isLimited(question) ? wholeRestriction(state.given.record, id) : null;
      const isInside = limitedTo?.every((project) => within.includes(project)) ?? false;
      return isInside ? [] : [id];
    });
  };
};

export const purposeWordsReader = (inquiries: C.Inquiries): PurposeWordsReader => {
  const state = InquiryState.of(inquiries);
  return (ctx, purpose) => {
    const question = purpose.question === null ? null : readQuestion(state, ctx, purpose.question);
    return question === null ? null : [question.words];
  };
};

// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export const questionCheck = (inquiries: C.Inquiries): QuestionCheck => {
  const state = InquiryState.of(inquiries);
  return async (ctx, item) => {
    const question = readQuestion(state, ctx, item);
    return question !== null && !isLimited(question);
  };
};
