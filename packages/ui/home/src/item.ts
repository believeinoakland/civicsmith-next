// An item as a member meets it, on their queue and on the home alike: its kind, its words, what it rests on and how it was
// found, whose it is, its date, and what else it is under. What a member can do about it is given by whoever draws it.

import { codeWord, itemKindWords } from "@civicsmith/edge-words";
import {
  age,
  due,
  fold,
  hint,
  itemClass,
  layout,
  link,
  origin,
  paragraph,
  type RowParts,
  said,
  tag,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { daysWritten, joined, line, space, titled } from "./parts.ts";

export type Item = Answer<"readFeed">["items"][number];
export type Case = Pick<Item["homes"]["cases"][number], "kind" | "id" | "title" | "state">;
/** What an item's words turn on beside it: the member's language, and the clock. */
export type Reader = { readonly liking: { readonly language: string }; readonly now: () => number };

// ---- its words ----

const wordsOf = (kind: string) => itemKindWords({ name: kind as never, says: [] });
/** What a kind of item is called. */
export const kindNamed = (kind: string): View => said(wordsOf(kind)?.name ?? "screen.queue.unworded");

/** A sentence of an item, `null` where its kind has none for the code. */
function sentence({ liking }: Reader, kind: string, { code, values }: Item["summary"]): View | null {
  const key = wordsOf(kind)?.says(code) ?? null;
  return key === null ? null : said({ key, values: daysWritten(values, liking.language) });
}

/** Which values of an item are words a member wrote with it, which its sentences don't hold. */
const WRITTEN: Readonly<Record<string, readonly string[]>> = {
  authority_undetermined: ["note"],
  check_asked: ["note", "said"],
  join_asked: ["comment"],
};
/** What members wrote with an item, in their own words, and who passed it on where its sentence doesn't say. */
function writtenWith({ kind, summary, detail }: Item): ViewPart {
  const values = { ...summary.values, ...detail.values };
  const { from } = values;
  const words = (WRITTEN[kind] ?? [])
    .map((name) => values[name])
    .filter((one) => typeof one === "string" && one !== "");
  return [
    kind === "authority_undetermined" && typeof from === "string"
      ? said({ key: "screen.queue.passed-by", values: { member: from } })
      : null,
    ...words.map((one) => written(String(one))),
  ];
}

// ---- how it was found ----

/** The most things named one by one of those an item rests on, or is about. */
const NAMED = 10;
type Ref = { readonly kind: string; readonly id: string };
/** Several things by their names, and how many more there are. A title is known of what the item itself names. */
function named({ subject, instances, homes }: Item, refs: readonly Ref[]): View | null {
  const known = [subject, ...instances, ...homes.cases];
  const things = refs.map(({ kind, id }) =>
    titled({ kind, id, title: known.find((one) => one.kind === kind && one.id === id)?.title ?? null }),
  );
  const shown = things.filter((one) => one !== null);
  const more = things.length - Math.min(shown.length, NAMED);
  return joined([
    ...shown.slice(0, NAMED),
    more === 0 ? null : said({ key: "screen.queue.and-more", values: { count: more } }),
  ]);
}

/** How what an item says was worked out, or why that can't be shown; `null` for one that asserts nothing. */
const derived = (reader: Reader, { kind, basis: { derivation } }: Item): View | null =>
  derivation === null
    ? null
    : derivation.shown
      ? sentence(reader, kind, derivation.how)
      : undetermined(said(wordsOf(kind)?.says(derivation.why) ?? "screen.queue.how-untold"));

/** What an item rests on and how it was worked out; of something noticed, that nobody has judged it by its standing here. */
// canon:6mjkke — Your queue
function found(reader: Reader, item: Item): View | null {
  const isNoticed = item.class === "noticed";
  const how = derived(reader, item);
  const rests = item.basis.rests.filter(({ kind, id }) => kind !== item.subject.kind || id !== item.subject.id);
  const on = named(item, rests);
  if (!isNoticed && how === null && on === null) return null;
  return fold(
    `found-${item.id}`,
    isNoticed ? "screen.queue.how-found" : "screen.queue.rests-on",
    together(
      how === null ? null : paragraph(how),
      on === null ? null : paragraph(said("screen.queue.it-rests-on"), space, on),
      isNoticed ? paragraph(said("screen.queue.nobody-judged")) : null,
    ),
  );
}

/** That something is machine work: noticed by a machine, it is a hint, with how it was found. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
const madeByMachine = (reader: Reader, item: Item): View | null =>
  !item.machineWork
    ? null
    : item.class === "noticed"
      ? hint(derived(reader, item) ?? sentence(reader, item.kind, item.detail) ?? said("screen.queue.how-untold"))
      : origin({ by: "machine" });
/** That a question was raised by the assistant and nobody took it up. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export const raisedByMachine = ({ kind, state }: Case): View | null =>
  kind === "question" && state === "surfaced"
    ? origin({ by: "machine", facts: said("screen.queue.not-taken-up") })
    : null;

// ---- whose it is, and by when ----

/** Whose move something is that has a day, where its own sentence says so: by its kind and what it says. */
const MOVES: Readonly<Record<string, "ours" | "theirs">> = {
  "action_date_passed.no_reply_by": "theirs",
  "action_date_passed.ours_not_done": "ours",
};
/** Whose move an item with a day is, the team's or the other side's; `null` where its sentence says neither. */
export const moveOf = ({ kind, summary }: Item): "ours" | "theirs" | null => MOVES[`${kind}.${summary.code}`] ?? null;
/** The kinds whose day the team or the member set, and no law. */
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
const OWN_DAY = ["milestone_overdue", "milestone_reminder", "step_overdue", "step_reminder"];

/** Whose an item is: of a to-do, the member's, several members' or nobody's; else whose move its date waits for. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
function whose(item: Item): ViewPart {
  const { whose: held, addressed } = item;
  const move = moveOf(item);
  if (held === null)
    return move === null
      ? null
      : tag(move === "ours" ? "screen.queue.our-move" : "screen.queue.their-move", {
          as: move === "ours" ? "strong" : "faint",
        });
  const others =
    held !== "shared" || typeof addressed === "string"
      ? []
      : addressed.map((one) =>
          one.to === "member"
            ? null
            : one.to === "expertise"
              ? said({ key: "screen.queue.asked-field", values: { expertise: one.label } })
              : said(one.to === "owners" ? "screen.queue.asked-owners" : "screen.queue.asked-administrators"),
        );
  return [tag(codeWord("feed", held), held === "mine" ? { as: "strong" } : {}), line(...others)];
}

const SOON = 3 * 86_400_000;
const timeOf = (deadline: NonNullable<Item["deadline"]>): number =>
  Date.parse("day" in deadline ? deadline.day : deadline.at);
/** Whether an item has a day that is near or passed. */
export const isNear = ({ now }: Pick<Reader, "now">, { deadline }: Item): boolean =>
  deadline !== null && timeOf(deadline) - now() <= SOON;
/** When what an item asks is due. As the day comes near its look changes and nothing else: that a day has passed is said
 *  by an item of its own, and never here. */
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export function dueOf(reader: Reader, item: Item): View | null {
  const { deadline } = item;
  if (deadline === null) return null;
  return due(deadline, isNear(reader, item) ? "near" : "ahead", derived(reader, item));
}

// ---- the row ----

/** The other questions and projects an item is under, and why there may be more. */
// canon:kv0wer — An ancestor walk that cannot be completed is stated as undetermined, never silently shortened
const alsoUnder = ({ homes }: Item, within: string | null): ViewPart => {
  const others = homes.cases.filter(({ id }) => id !== within);
  return [
    others.length === 0
      ? null
      : together(
          said(within === null ? "screen.queue.under" : "screen.queue.also-under"),
          space,
          joined(others.map(titled)),
        ),
    ...homes.unknown.map((why) => said(codeWord("feed", why))),
  ];
};

/** What an item is about, beside its sentence; `null` where it is the case it stands under already. */
const subjectOf = ({ subject }: Item, within: string | null): View | null =>
  subject.id === within ? null : titled(subject);

/** What an item is called where it is spoken of apart from its row, such as in a refusal. */
export const itemNamed = (reader: Reader, item: Item): View =>
  joined([sentence(reader, item.kind, item.summary) ?? kindNamed(item.kind), subjectOf(item, null)], " ") ??
  kindNamed(item.kind);

export type ItemDrawn = {
  /** The question or project the row stands under, which it then doesn't name again. */
  readonly within: string | null;
  /** What the member can do about it, and what follows from there. */
  readonly acts?: ViewPart;
  /** What quiets it, in the member's own list. */
  readonly less?: ViewPart;
};
/** An item, as a row. */
// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
// canon:wbfmzv — The queue's kinds are told apart by icon and word, not color, and only a date's mark turns rust as it nears
export function itemRow(
  reader: Reader,
  item: Item,
  { within, acts, less }: ItemDrawn,
): RowParts & { readonly key: string } {
  const { kind, summary, detail, subject, instances } = item;
  const says = sentence(reader, kind, summary) ?? kindNamed(kind);
  const more = detail.code === summary.code ? null : sentence(reader, kind, detail);
  // A sentence that holds the title already isn't followed by it: the thing is then led to from beneath.
  const isSaid = subject.title !== null && Object.values(summary.values).includes(subject.title);
  const about = subjectOf(item, within);
  const date = dueOf(reader, item);
  return {
    key: item.id,
    mark: itemClass(item.class),
    words: [
      says,
      item.new ? [space, tag("screen.queue.new", { as: "strong", means: "screen.queue.new-means" })] : null,
      about === null || isSaid || subject.title === null ? null : layout("stack", about),
    ],
    ...(date !== null && { end: date }),
    beneath: [
      madeByMachine(reader, item),
      more,
      ...[writtenWith(item)].flat(),
      about === null || !(isSaid || subject.title === null) ? null : together(said("screen.queue.about"), space, about),
      ...[whose(item)].flat(),
      OWN_DAY.includes(kind)
        ? said(wordsOf("action_date_passed")?.says("own_window") ?? "screen.queue.how-untold")
        : null,
      ...[alsoUnder(item, within)].flat(),
      item.raised === null
        ? undetermined(said(wordsOf(kind)?.says(item.raisedUnknown ?? "") ?? "screen.queue.since-untold"))
        : age(item.raised),
    ],
    says: [
      acts ?? null,
      kind === "security_level_high"
        ? layout("links", link("/app/security", withIcon("status", said("screen.queue.open-security"))))
        : null,
      instances.length === 0
        ? null
        : fold(
            `of-${item.id}`,
            { key: "screen.queue.instances", values: { count: instances.length } },
            paragraph(named(item, instances)),
          ),
      found(reader, item),
      less ?? null,
    ],
  };
}
