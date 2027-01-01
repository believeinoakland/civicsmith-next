// What members are told: that the machine raised a question, that the day of a wait has come, and what they asked to be
// reminded of. Each is worked out at every reading, under the caller's own sight.
import type { Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec, type ItemSubject } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type HeldQuestion,
  type HeldWait,
  heldQuestion,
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

// What members did with items is kept under a kind's id, so none is given to another kind. `inquiry-2` is
// `cited_passage_moved`, which `slice/citing` declares.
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
    says: ["surfaced", "unjudged", "at_request"],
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

/** What a question was raised from, each named as the caller may read it; one that nothing names for them is left out. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
async function instancesOf(state: State, ctx: CallContext, ids: readonly string[]): Promise<readonly ItemSubject[]> {
  const named = async (id: string): Promise<readonly ItemSubject[]> => {
    const question = heldQuestion(state.given.held, ctx, id);
    if (question.ok) return [{ kind: "question", id, title: question.value.words }];
    const found = await state.given.named(ctx, id);
    return found === null ? [] : [{ kind: found.kind, id, title: found.title }];
  };
  return (await Promise.all(ids.map(named))).flat();
}

/** An item, and the ids of its instances, which are named only for the page that is answered. */
type Told = { readonly item: Item; readonly from: readonly string[] };

/** An act is offered only where it wouldn't be refused for how the question stands. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
function surfacedItem(state: State, ctx: CallContext, question: HeldQuestion): Told {
  const { id, words, at, origin, limitedTo, ownMatter, published } = question;
  const raised = origin.from === "machine" ? origin : origin.from === "package" ? origin.raised : null;
  const on = refTo(id);
  const member = raised?.askedBy ?? null;
  const isKept = published !== "never" || drawnRefused(state, ctx, id) !== null;
  const item: Item<C.SurfacedCode> = {
    kind: SURFACED,
    key: id,
    subject: { ...on, title: words },
    instances: [],
    case: { kind: "question", id },
    summary: { code: "surfaced", values: { words } },
    detail:
      member === null ? { code: "unjudged", values: { words } } : { code: "at_request", values: { words, member } },
    basis: { rests: [on], derivation: null },
    door: [{ op: limitedTo === null || ownMatter ? takeUpQuestion : takeUpForTeam, on }],
    options: isKept ? [] : [{ op: setQuestionAside, on }],
    raised: { at },
    deadline: null,
    addressed: "all_who_see",
  };
  return { item: item as unknown as Item, from: raised?.instances ?? [] };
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
function* itemsFor(state: State, ctx: CallContext): Generator<Told> {
  for (const question of seenFrom(state, ctx, { states: ["surfaced"] }))
    if (isUnasked(question)) yield surfacedItem(state, ctx, question);
  const now = today(state);
  const alone = (item: Item<C.WaitDueCode>): Told => ({ item: item as unknown as Item, from: [] });
  const since = (day: string) => ({ day, from: startOf(state, day) });
  for (const question of seenFrom(state, ctx, { awaitedBy: now }))
    for (const wait of question.waits)
      if (wait.setBy === ctx.caller && standsAt(state, question.id, wait) === "due")
        yield alone(waitItem(ctx, question, wait, "due", since(wait.by)));
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  for (const row of state.rows(sql`SELECT * FROM ${REMINDER} WHERE member = ${ctx.caller} AND day <= ${now}`)) {
    const question = heldQuestion(state.given.held, ctx, row.question);
    const wait = question.ok ? question.value.waits.find((one) => one.wait === row.wait) : undefined;
    if (question.ok && wait !== undefined && wait.ended === null)
      yield alone(waitItem(ctx, question.value, wait, "reminder", since(String(row.day))));
  }
}

/** Its place in the one order that every reading keeps, made of nothing but what the item itself tells its reader. */
const placeOf = ({ kind, raised, key }: Item): string => `${kind.description.id} ${raised.at} ${key}`;

export const producer = (state: State): ItemProducerSpec => ({
  name: "inquiry",
  raises: INQUIRY_ITEMS as unknown as ItemProducerSpec["raises"],
  async read(ctx, after, limit) {
    const found = [...itemsFor(state, ctx)]
      .map((told) => ({ ...told, place: placeOf(told.item) }))
      .filter(({ place }) => after === null || place > after)
      .sort((a, b) => (a.place < b.place ? -1 : 1));
    const page = found.slice(0, limit);
    const named = page.map(async ({ item, from }) => ({ ...item, instances: await instancesOf(state, ctx, from) }));
    return accept({
      items: await Promise.all(named),
      next: found.length > limit ? (page.at(-1)?.place ?? null) : null,
    });
  },
});
