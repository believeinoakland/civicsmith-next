// What members are told: that the machine raised a question, that the day of a wait has come, and what they asked to be
// reminded of. Each is worked out at every reading, under the caller's own sight.
import type { Instant } from "@civicsmith/kernel-grammar";
import { parseId } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec, type ItemSubject } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type HeldQuestion,
  type HeldWait,
  heldQuestion,
  INQUIRY_ID,
  type QuestionId,
  questionsFrom,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { isUnasked } from "./asking.ts";
import { startOf, today } from "./days.ts";
import {
  answerWait,
  PACKAGE_NAME,
  remindMeOfWait,
  setQuestionAside,
  takeUpForTeam,
  takeUpQuestion,
} from "./declare.ts";
import { drawnRefused } from "./drawings.ts";
import type { State } from "./state.ts";
import { REMINDER } from "./tables.ts";
import { accept, must } from "./values.ts";
import { standsAt } from "./waits.ts";

// An id is never given to another kind: what members did with items is kept under it. `inquiry-2` was the kind of a cited
// passage that moved, which is `slice/citing`'s now.
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
const SURFACED = must(
  declareItemKind<C.SurfacedCode>({
    owner: PACKAGE_NAME,
    name: "question_surfaced",
    id: "inquiry-1",
    class: "noticed",
    setAside: true,
    aboutBody: false,
    machineWork: true,
    says: ["surfaced", "unjudged"],
  }),
  "the kind of item for a question raised",
);
const WAIT_DUE = must(
  declareItemKind<C.WaitDueCode>({
    owner: PACKAGE_NAME,
    name: "wait_due",
    id: "inquiry-3",
    class: "to_do",
    resolves: [answerWait, remindMeOfWait],
    aboutBody: false,
    machineWork: false,
    says: ["due", "reminder"],
  }),
  "the kind of item for a wait",
);
export const INQUIRY_ITEMS: typeof C.INQUIRY_ITEMS = Object.freeze([SURFACED, WAIT_DUE] as const);

const AT_ONCE = 200;
type Asked = Partial<Parameters<typeof questionsFrom>[1]>;
/** Every question the caller sees that meets what is asked. */
function* seenFrom(state: State, ctx: CallContext, asked: Asked): Generator<HeldQuestion> {
  const any = { states: null, about: null, askedIn: null, norm: null, opened: null, awaitedBy: null };
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof questionsFrom> = questionsFrom(
      state.given.held,
      { ...any, ...asked },
      after,
      AT_ONCE,
    );
    for (const id of page.questions) {
      const question = heldQuestion(state.given.held, ctx, id);
      if (question.ok) yield question.value;
    }
    if (page.next === null) return;
    after = page.next;
  }
}

const refTo = (question: QuestionId) => ({ kind: "question", id: question });

/** One of the things a question was raised from, by its id alone, since nothing given to this package reads a title. */
const instanceOf = (id: string): ItemSubject => ({
  kind: parseId(INQUIRY_ID, id).ok ? "question" : "record",
  id,
  title: null,
});

/** An act is offered only where it wouldn't be refused for how the question stands. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
function surfacedItem(state: State, ctx: CallContext, question: HeldQuestion): Item<C.SurfacedCode> {
  const { id, words, at, origin, limitedTo, ownMatter, published } = question;
  const raised = origin.from === "machine" ? origin : origin.from === "package" ? origin.raised : null;
  const on = refTo(id);
  const isKept = published !== "never" || drawnRefused(state, ctx, id) !== null;
  return {
    kind: SURFACED,
    key: id,
    subject: { ...on, title: words },
    instances: (raised?.instances ?? []).map(instanceOf),
    case: { kind: "question", id },
    summary: { code: "surfaced", values: { words } },
    detail: { code: "unjudged", values: { words } },
    basis: { rests: [on], derivation: null },
    door: [{ op: limitedTo === null || ownMatter ? takeUpQuestion : takeUpForTeam, on }],
    options: isKept ? [] : [{ op: setQuestionAside, on }],
    raised: { at },
    deadline: null,
    addressed: "all_who_see",
  };
}

/** A wait's item. The day is part of its key, so that one told again on a new day is another item, which nobody muted. */
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
function waitItem(
  ctx: CallContext,
  { id }: HeldQuestion,
  { wait, what, by }: HeldWait,
  code: C.WaitDueCode,
  { day, from }: { readonly day: string; readonly from: Instant },
): Item<C.WaitDueCode> {
  const subject = { kind: "wait", id: wait };
  return {
    kind: WAIT_DUE,
    key: `${wait}:${code}:${day}`,
    subject: { ...subject, title: what },
    instances: [],
    case: { kind: "question", id },
    summary: { code, values: { what } },
    detail: { code, values: { what } },
    basis: { rests: [refTo(id)], derivation: null },
    door: [{ op: code === "due" ? answerWait : remindMeOfWait, on: subject }],
    options: [],
    raised: { at: from },
    deadline: { day: by },
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** Every item that stands for the caller. */
function* itemsFor(state: State, ctx: CallContext): Generator<Item> {
  for (const question of seenFrom(state, ctx, { states: ["surfaced"] }))
    if (isUnasked(question)) yield surfacedItem(state, ctx, question) as unknown as Item;
  const now = today(state);
  const since = (day: string) => ({ day, from: startOf(state, day) });
  for (const question of seenFrom(state, ctx, { awaitedBy: now }))
    for (const wait of question.waits)
      if (wait.setBy === ctx.caller && standsAt(state, wait) === "due")
        yield waitItem(ctx, question, wait, "due", since(wait.by)) as unknown as Item;
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  for (const row of state.rows(sql`SELECT * FROM ${REMINDER} WHERE member = ${ctx.caller} AND day <= ${now}`)) {
    const question = heldQuestion(state.given.held, ctx, row.question);
    const wait = question.ok ? question.value.waits.find((one) => one.wait === row.wait) : undefined;
    if (question.ok && wait !== undefined && wait.ended === null)
      yield waitItem(ctx, question.value, wait, "reminder", since(String(row.day))) as unknown as Item;
  }
}

/** Its place in the one order that every reading keeps, made of nothing but what the item itself tells its reader. */
const placeOf = ({ kind, raised, key }: Item): string => `${kind.description.id} ${raised.at} ${key}`;

export const producer = (state: State): ItemProducerSpec => ({
  name: "inquiry",
  raises: INQUIRY_ITEMS as unknown as ItemProducerSpec["raises"],
  async read(ctx, after, limit) {
    const found = [...itemsFor(state, ctx)]
      .map((item) => ({ item, place: placeOf(item) }))
      .filter(({ place }) => after === null || place > after)
      .sort((a, b) => (a.place < b.place ? -1 : 1));
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit ? (page.at(-1)?.place ?? null) : null,
    });
  },
});
