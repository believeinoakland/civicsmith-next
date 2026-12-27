// How what supports the question belongs together. The member is asked for each thing whether the answer would still hold
// were it wrong; the sets of reasons are worked out from the answers, read back, and kept as the member's word.

import { say } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
  paragraph,
  press,
  said,
  section,
  strong,
  type View,
} from "@civicsmith/ui-shell";
import { courtOver, isLive, isWorked, mayDo, told, typedIn } from "./acting.ts";
import { OPS } from "./ops.ts";
import { joined, valueIn } from "./parts.ts";
import { type Question, type QuestionView, type Shown, shownOf } from "./seen.ts";
import { type Leg, saidOf } from "./targets.ts";

/** What a member answered of one thing cited: `null` where the answer falls without it, else what would hold it up. */
export type Answered = { readonly leg: string; readonly holds: readonly string[] | null };

/** The sets of reasons that the answers come to, each enough by itself; or what is missing of them. Two things stand in
 *  one set where neither holds the answer up without the other. Answers that no grouping can bear out are not guessed at:
 *  the member is told, and answers again. What a needed thing holds up says nothing, since every set needs it. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export function setsOf(answers: readonly Answered[]): readonly (readonly string[])[] | Missing {
  const free = answers.flatMap(({ leg, holds }) => (holds === null ? [] : [{ leg, holds }]));
  const withEach = free.map(({ leg, holds }) =>
    free.map((one) => one.leg).filter((other) => other === leg || !holds.includes(other)),
  );
  const keys = withEach.map((set) => JSON.stringify(set));
  if (withEach.some((set) => set.length === free.length)) return { missing: "screen.question.sets-none-hold" };
  const doFit = free.every(({ leg }, at) => {
    const mates = withEach[at] ?? [];
    return free.every(
      (other, there) => !mates.includes(other.leg) || (keys[there] === keys[at] && mates.includes(leg)),
    );
  });
  return doFit
    ? [...new Set(keys)].map((key) => JSON.parse(key) as readonly string[])
    : { missing: "screen.question.sets-unfit" };
}

/** Whether nobody has said yet how what is cited belongs together, by which no reason is asked for saying it. */
const isUnstated = ({ strength }: Shown): boolean => valueIn(strength)?.structure === "not_stated";

/** A name to begin with for a set of reasons, there to be seen and changed: none of those that are kept (`taken`). The
 *  record keeps it, so it is a text by then, and no word that each member reads in their own language. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
const nameOf = (at: number, taken: readonly string[]): string =>
  Array.from({ length: at + taken.length + 1 }, (_one, n) =>
    say({ key: "screen.question.set-n", values: { number: n + 1 } }),
  ).filter((name) => !taken.includes(name))[at] ?? "";

/** The sets of reasons read back, each with its name and why it is enough by itself, and the act that keeps them. */
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
function readBack(
  view: QuestionView,
  question: Question,
  legs: readonly Leg[],
  shown: Shown,
  sets: readonly (readonly string[])[],
): View {
  const { memory, remember } = view;
  const named = (key: string): View => {
    const leg = legs.find((one) => one.leg === key);
    return leg === undefined
      ? said("screen.question.something-withheld")
      : saidOf(leg, shown.known, question.question).name;
  };
  const needed = legs.filter(({ leg }) => !sets.some((set) => set.includes(leg)));
  const of = (part: string, at: number): string => `set-${part}-${at}-${memory.done}`;
  const held = (set: readonly string[]) =>
    question.basis.grounds.find(({ label }) => {
      const now = question.basis.legs.filter(({ ground }) => ground === label).map(({ leg }) => leg as string);
      return now.length === set.length && now.every((leg) => set.includes(leg));
    });
  const isFirst = isUnstated(shown);
  const taken = sets.flatMap((set) => held(set)?.label ?? []);
  return layout(
    "box",
    paragraph(strong(said("screen.question.read-back"))),
    needed.length === 0 ? null : layout("small", said("screen.question.fails-if-any")),
    ...needed.map(({ leg }) => layout("small", called("· "), named(leg))),
    sets.length === 0 ? null : layout("small", said("screen.question.fails-if-all")),
    ...sets.map((set, at) => {
      const now = held(set);
      return layout(
        "stack",
        layout("small", called("· "), joined(set.map(named))),
        field({
          name: of("name", at),
          label: "screen.question.set-name",
          help: "screen.question.set-name-help",
          takes: "line",
          most: 48,
          starts: now?.label ?? nameOf(at, taken),
        }),
        field({
          name: of("why", at),
          label: "screen.question.set-why",
          takes: "lines",
          ownWords: true,
          starts: now?.statement ?? "",
        }),
      );
    }),
    layout(
      "acts",
      act(OPS.groupLegs, {
        label: "screen.question.sets-keep",
        tone: "primary",
        ...(isFirst && { reason: "none" as const }),
        args: (given: Given) => {
          const labels = sets.map((_set, at) => typedIn(given, of("name", at)));
          if (labels.some((label) => label === null)) return { missing: "screen.question.set-name-needed" };
          return {
            question: question.question,
            seen: question.seen,
            grounds: sets.map((set, at) => {
              const statement = typedIn(given, of("why", at));
              const now = held(set);
              return {
                label: labels[at] ?? "",
                legs: set,
                statement,
                drafted: now?.drafted != null && statement === now.statement ? now.drafted : null,
              };
            }),
            reason: isFirst ? null : given.reason,
          };
        },
        ...told(view, OPS.groupLegs),
        then: () => remember({ sets: null, regrouping: false, done: memory.done + 1 }),
      }),
      press({
        key: "sets",
        label: "screen.question.sets-again",
        means: "screen.question.sets-again-means",
        tone: "quiet",
        does: () => remember({ sets: null }),
      }),
    ),
  );
}

/** What each thing that supports the answer carries, asked for one by one: where nobody has said it yet, before any grade
 *  is shown; else once the member wants to change it. `null` where it isn't asked. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export function grouping(view: QuestionView, question: Question, shown: Shown): View | null {
  const { memory, remember } = view;
  const legs = question.basis.legs.filter(({ role }) => role === "supports");
  const isFirst = isUnstated(shown);
  if (!isLive(shown) || !isWorked(question) || legs.length === 0 || !mayDo(view, OPS.groupLegs)) return null;
  if (!isFirst && !memory.regrouping) return null;
  // Each has to be answered for, so all of them are read first.
  if (question.basis.legs.length > shownOf(question.basis.legs, memory.every).length)
    return layout(
      "acts",
      press({
        key: "carries-all",
        label: "screen.question.carries-each",
        means: "screen.question.carries-each-means",
        does: () => remember({ every: true }),
      }),
    );
  if (memory.sets !== null) return readBack(view, question, legs, shown, memory.sets);
  const of = (part: string, leg: string): string => `carries-${part}-${leg}-${memory.done}`;
  const name = (leg: Leg): View => saidOf(leg, shown.known, question.question).name;
  return section(
    "screen.question.carries-each",
    form(
      courtOver(view, OPS.groupLegs),
      ...legs.map((leg) => {
        const { words, from } = saidOf(leg, shown.known, question.question);
        const others = legs.filter((one) => one !== leg);
        return layout(
          "box",
          words,
          layout("small", joined(from, " · ")),
          field({
            name: of("falls", leg.leg),
            label: "screen.question.still-holds",
            takes: {
              one: [
                { value: "no", words: said("screen.question.still-holds-no") },
                { value: "yes", words: said("screen.question.still-holds-yes") },
              ],
            },
            choices: "plain",
          }),
          others.length === 0
            ? null
            : field({
                name: of("by", leg.leg),
                label: "screen.question.held-up-by",
                help: "screen.question.held-up-by-help",
                takes: { any: others.map((other) => ({ value: other.leg, words: name(other) })) },
              }),
        );
      }),
      memory.unfit === null ? null : layout("note", said(memory.unfit)),
      layout(
        "acts",
        press({
          key: "read-back",
          label: "screen.question.sets-read",
          means: "screen.question.sets-read-means",
          tone: "primary",
          does: ({ chosen, ticked }) => {
            const answers = legs.map(({ leg }) => {
              const says = chosen(of("falls", leg));
              return says === null ? null : { leg: leg as string, holds: says === "no" ? null : ticked(of("by", leg)) };
            });
            const all = answers.flatMap((one) => (one === null ? [] : [one]));
            const sets: ReturnType<typeof setsOf> =
              all.length < legs.length ? { missing: "screen.question.sets-unanswered" } : setsOf(all);
            remember("missing" in sets ? { unfit: sets.missing } : { sets, unfit: null });
          },
        }),
        isFirst
          ? null
          : press({
              key: "regroup",
              label: "screen.shell.cancel",
              means: "screen.question.sets-leave",
              tone: "quiet",
              does: () => remember({ regrouping: false, unfit: null }),
            }),
      ),
    ),
    { means: "screen.question.carries-each-means" },
  );
}

/** The button that begins it again, under what the answer rests on. */
export function regrouping(view: QuestionView, question: Question, shown: Shown): View | null {
  const canChange =
    isLive(shown) &&
    isWorked(question) &&
    mayDo(view, OPS.groupLegs) &&
    valueIn(shown.strength)?.structure === "stated";
  return !canChange || view.memory.regrouping
    ? null
    : layout(
        "acts",
        press({
          label: "screen.question.regroup",
          means: "screen.question.regroup-means",
          does: () => view.remember({ regrouping: true, sets: null }),
        }),
      );
}
