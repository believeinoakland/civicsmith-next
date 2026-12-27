// A question as it is listed and as its page reads it, the list of questions, and how many name somebody.
import { type AsideAct, asideActsOf } from "@civicsmith/intake-review";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { questionsDrawnOn, waitsOf } from "@civicsmith/slice-inquiry";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import {
  type HeldQuestion,
  heldQuestion,
  type QuestionId,
  type QuestionUnknown,
  questionsFrom,
  type Subject,
  type SubjectAsked,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { INQUIRY_PAGE_MAX, NAMING_MAX } from "./declare.ts";
import { readsThinking } from "./drawings.ts";
import { Look } from "./earns.ts";
import { structureSeen } from "./history.ts";
import { FOR_THE_TEAM } from "./legs.ts";
import { basisShown, legsSeen } from "./show.ts";
import { pageOf, placeAfter, positionAt, State } from "./state.ts";
import { conclusionRead } from "./strength.ts";
import { accept, digestOf, must, refuse } from "./values.ts";
import { walk } from "./walk.ts";

/** Of questions held, which the call may see, in the order given. */
export const questionsSeen = (state: State, ctx: CallContext, ids: readonly QuestionId[]): readonly boolean[] =>
  targetsSeen(
    state.given.held,
    ctx,
    ids.map((inquiry) => ({ target: { kind: "inquiry", inquiry }, stood: null })),
  ).map((one) => one === "seen");

/** Whether the machine raised a question, here or through the package that opened it. */
export const raisedByMachine = ({ origin }: HeldQuestion): boolean =>
  origin.from === "machine" || (origin.from === "package" && origin.raised !== null);

// ---- what is said of one question ----

// canon:9vqw6c — Finding
const listed = (question: HeldQuestion): C.QuestionListed => ({
  question: question.id,
  words: question.words,
  state: question.state,
  origin: question.origin,
  askedBy: question.askedBy,
  at: question.at,
  limited: question.limitedTo !== null,
  about: question.about.flatMap((one) => (one.seen ? [one.subject] : [])),
  claim: question.conclusion?.claim ?? null,
  published: question.published !== "never",
});

/** Every set-aside and restore of a document captured for the question that the call may see, oldest first. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export function asideActs(state: State, ctx: CallContext, question: QuestionId): readonly AsideAct[] {
  const all: AsideAct[] = [];
  for (let after: string | null = null; ; ) {
    const page: { readonly items: readonly AsideAct[]; readonly next: string | null } = must(
      asideActsOf(state.given.reviewing, ctx, question, after, INQUIRY_PAGE_MAX),
      "what became of the documents captured for a question that the call may see",
    );
    all.push(...page.items);
    if (page.next === null) return all;
    after = page.next;
  }
}
function publishedIn(state: State, question: QuestionId): C.QuestionShown["publishedIn"] {
  const all: { readonly case: Id<"CASE">; readonly edition: number }[] = [];
  type Page = ReturnType<typeof editionsOfFinding>;
  for (let after: Page["next"] = null; ; ) {
    const page: Page = editionsOfFinding(state.given.publication, question, null, after, INQUIRY_PAGE_MAX);
    all.push(...page.items.map(({ at }) => ({ case: at.case, edition: at.edition })));
    if (page.next === null) return all;
    after = page.next;
  }
}

// canon:vcecev — Question
export async function questionRun(
  state: State,
  ctx: CallContext,
  asked: { readonly question: string },
): Promise<Outcome<C.QuestionShown, QuestionUnknown>> {
  const held = heldQuestion(state.given.held, ctx, asked.question);
  if (!held.ok) return held;
  const question = held.value;
  const { live, requirement, cleared } = question;
  const walked = await walk(new Look(state), {
    ...FOR_THE_TEAM,
    question,
    version: null,
    basis: live,
    stands: new Map(),
  });
  const seen = legsSeen(state, ctx, live.legs);
  const clearedSeen = legsSeen(
    state,
    ctx,
    cleared.map((one) => one.leg),
  );
  const parts = question.dividedInto.map((one) => one.question);
  const partsSeen = questionsSeen(state, ctx, parts);
  // The last act on each document says how it stands.
  const last = new Map(asideActs(state, ctx, question.id).map((act) => [act.document, act]));
  const handle = state as unknown as C.QuestionReading;
  return accept({
    ...listed(question),
    seen: question.seen,
    askedIn: question.askedIn,
    requirement: requirement !== null && normOf(state.given.norms, ctx, requirement.norm).ok ? requirement : null,
    drafted: question.drafted,
    basis: await basisShown(state, ctx, question, walked, live),
    structure: structureSeen(state, ctx, question),
    conclusion: question.conclusion === null ? null : await conclusionRead(handle, ctx, question),
    aside: question.aside,
    dividedInto: parts.filter((_, place) => partsSeen[place]),
    waits: must(waitsOf(state.given.inquiries, ctx, question.id), "the waits of a question that the call may see"),
    documentsAside: [...last.values()].filter((one) => one.act === "set_aside"),
    publishedIn: publishedIn(state, question.id),
    hunches: live.legs.flatMap((one, place) => (one.hunch && seen[place] ? [one.leg] : [])),
    // canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
    hunchesCleared: cleared
      .flatMap(({ leg, how, by, at, reason }, place) =>
        clearedSeen[place]
          ? [{ leg: leg.leg, target: leg.target as C.HunchClearedShown["target"], how, by, at, reason }]
          : [],
      )
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
  });
}

// ---- a page of what a call may see, over a read that applies no sight ----

/** Reads on from a place, by a read of what lies beneath that answers those the call may see among the next few, until
 *  a page is full; and says from where the next is read, `null` where nothing more that the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export function pageThrough<T>(
  limit: number,
  after: number | null,
  beneath: (after: number | null, limit: number) => { readonly items: readonly T[]; readonly next: number | null },
): { readonly items: readonly T[]; readonly next: number | null } {
  const items: T[] = [];
  let place = after;
  while (items.length < limit) {
    const got = beneath(place, limit - items.length);
    items.push(...got.items);
    if (got.next === null) return { items, next: null };
    place = got.next;
  }
  for (let probe = place; ; ) {
    const got = beneath(probe, INQUIRY_PAGE_MAX);
    if (got.items.length > 0) return { items, next: place };
    if (got.next === null) return { items, next: null };
    probe = got.next;
  }
}

// ---- the list ----

type Asked = {
  readonly states: readonly C.QuestionListed["state"][] | null;
  readonly about: SubjectAsked | null;
  readonly project: { readonly project: string; readonly how: "draws" | "asked_in" } | null;
  readonly after: string | null;
  readonly limit: number;
};
const sameSubject = (one: Subject, asked: SubjectAsked): boolean =>
  "entity" in asked
    ? "entity" in one && String(one.entity) === asked.entity
    : "document" in one && String(one.document) === asked.document;
/** Whether the call sees that the question is about this: of a document that it may not see, it doesn't. */
const isAbout = (question: HeldQuestion, asked: SubjectAsked): boolean =>
  question.about.some((one) => one.seen && sameSubject(one.subject, asked));

// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export async function questionsRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<C.InquiryPage<C.QuestionListed>, C.PositionMalformed>> {
  const { states, about, project, limit } = asked;
  const list = `questions:${digestOf(JSON.stringify([states, about, project]))}`;
  const after = placeAfter(state, list, asked.after);
  if (!after.ok) return after;
  if (project !== null && !readsThinking(ctx, project.project as Id<string>)) return accept({ items: [], next: null });
  const drawnOn = project?.how === "draws" ? (project.project as Id<string>) : null;
  const beneath = (from: number | null, most: number) =>
    drawnOn !== null
      ? questionsDrawnOn(state.given.inquiries, drawnOn, from, most)
      : questionsFrom(
          state.given.held,
          {
            states,
            about: about as Subject | null,
            askedIn: project === null ? null : (project.project as Id<string>),
            norm: null,
            opened: null,
            awaitedBy: null,
          },
          from,
          most,
        );
  const page = pageThrough(pageOf(limit, INQUIRY_PAGE_MAX), after.value as number | null, (from, most) => {
    const { questions, next } = beneath(from, most);
    const items = questions.flatMap((id) => {
      const held = heldQuestion(state.given.held, ctx, id);
      if (!held.ok) return [];
      const fits =
        (states === null || states.includes(held.value.state)) && (about === null || isAbout(held.value, about));
      return fits ? [listed(held.value)] : [];
    });
    return { items, next };
  });
  return accept({ items: page.items, next: page.next === null ? null : positionAt(state, list, page.next) });
}

// ---- how many name somebody ----

/** What is said of one thing asked about. */
type NamingCounted = {
  readonly questions: number;
  readonly more: boolean;
  readonly newest: HeldQuestion["at"] | null;
};
/** How far the questions about one thing are counted. */
const COUNTED = 1000;

// canon:3j471j — People
// canon:m3nb22 — A count is a disclosure
export async function namingRun(
  state: State,
  ctx: CallContext,
  asked: { readonly about: readonly SubjectAsked[] },
): Promise<Outcome<readonly NamingCounted[], "arguments_malformed">> {
  if (asked.about.length > NAMING_MAX) return refuse("arguments_malformed");
  return accept(asked.about.map((one) => namingOf(state, ctx, one)));
}
function namingOf(state: State, ctx: CallContext, about: SubjectAsked): NamingCounted {
  const asked = { states: null, about: about as Subject, askedIn: null, norm: null, opened: null, awaitedBy: null };
  let questions = 0;
  let newest: NamingCounted["newest"] = null;
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof questionsFrom> = questionsFrom(state.given.held, asked, after, INQUIRY_PAGE_MAX);
    const seen = questionsSeen(state, ctx, page.questions);
    for (const id of page.questions.filter((_, place) => seen[place])) {
      if (newest === null) {
        const first = must(heldQuestion(state.given.held, ctx, id), "a question that the call may see");
        // To a call that may not see a document, no question is about it.
        if (!isAbout(first, about)) return { questions: 0, more: false, newest: null };
        newest = first.at;
      }
      if (questions === COUNTED) return { questions, more: true, newest };
      questions += 1;
    }
    if (page.next === null) return { questions, more: false, newest };
    after = page.next;
  }
}

/** What a question says of itself, and that no project does here. */
export const purposeWordsReader: typeof C.purposeWordsReader = (reading) => {
  const state = State.of(reading);
  return (ctx, purpose) => {
    if (purpose.question === null) return null;
    const held = heldQuestion(state.given.held, ctx, purpose.question);
    return held.ok ? [held.value.words] : null;
  };
};
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
// canon:388sqf — A run's context kind must match the item it names
export const questionCheck: typeof C.questionCheck = (reading) => {
  const state = State.of(reading);
  return async (ctx, item) => {
    const held = heldQuestion(state.given.held, ctx, item);
    return held.ok && held.value.limitedTo === null;
  };
};
