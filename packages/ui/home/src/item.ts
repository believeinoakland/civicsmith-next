// An item as a member meets it, on their queue and on the home alike: its kind, its words, what it rests on and how it was
// found, whose it is, its date, and what else it is under. What a member can do about it is given by whoever draws it.

import { codeWord, itemKindWords } from "@civicsmith/edge-words";
import {
  age,
  called,
  due,
  expunged,
  fold,
  hint,
  itemClass,
  layout,
  link,
  moment,
  origin,
  type Phrase,
  paragraph,
  type RowParts,
  said,
  tag,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { leadsTo } from "./acting.ts";
import type { Answer } from "./ops.ts";
import { daysWritten, joined, line, space, titled } from "./parts.ts";

export type Item = Answer<"readFeed">["items"][number];
export type Case = Pick<Item["homes"]["cases"][number], "kind" | "id" | "title" | "state">;
/** What an item's words turn on beside it: who reads them and in which language, and the clock. */
export type Reader = {
  readonly me: { readonly member: string } | null;
  readonly liking: { readonly language: string };
  readonly now: () => number;
};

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
  work_asked: ["words"],
  work_to_take: ["words"],
  ballot_open: ["reason"],
  join_asked: ["comment"],
};
/** What members wrote with an item, in their own words, and who passed it on where its sentence doesn't say. */
function writtenWith({ kind, summary, detail }: Item): ViewPart {
  const values = { ...summary.values, ...detail.values };
  const { from } = values;
  // canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  const isGone = /^(owner|administrator)_removal$/.test(summary.code) && values.reason === null;
  const words = (WRITTEN[kind] ?? [])
    .map((name) => values[name])
    .filter((one) => typeof one === "string" && one !== "");
  return [
    kind === "authority_undetermined" && typeof from === "string"
      ? said({ key: "screen.queue.passed-by", values: { member: from } })
      : null,
    ...words.map((one) => written(String(one))),
    isGone ? expunged : null,
  ];
}

// ---- how it was found ----

/** The most things named one by one of those an item rests on, or is about. */
const NAMED = 10;
type Ref = { readonly kind: string; readonly id: string };
/** A question or a project by its name, and that a question was raised by the assistant where nobody took it up. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export function caseNamed(one: Case): View | null {
  const [name, raised] = [titled(one), raisedByMachine(one)];
  return name === null || raised === null ? name : together(name, space, raised);
}
/** Several things by their names, and how many more there are. A title is known of what the item itself names. */
function named({ subject, instances, homes }: Item, refs: readonly Ref[]): View | null {
  const known = [subject, ...instances];
  const things = refs.map(({ kind, id }) => {
    const isIt = (one: Ref): boolean => one.kind === kind && one.id === id;
    const under = homes.cases.find(isIt);
    return under === undefined ? titled({ kind, id, title: known.find(isIt)?.title ?? null }) : caseNamed(under);
  });
  const shown = things.filter((one) => one !== null);
  const more = things.length - Math.min(shown.length, NAMED);
  return joined([
    ...shown.slice(0, NAMED),
    more === 0
      ? null
      : said({
          key: shown.length === 0 ? "screen.queue.with-no-name" : "screen.queue.and-more",
          values: { count: more },
        }),
  ]);
}

/** How what an item says was worked out, or why that can't be shown; `null` for one that asserts nothing. */
const derived = (reader: Reader, { kind, basis: { derivation } }: Item): View | null =>
  derivation === null
    ? null
    : derivation.shown
      ? sentence(reader, kind, derivation.how)
      : undetermined(said(wordsOf(kind)?.says(derivation.why) ?? "screen.queue.how-untold"));

/** The details that say of machine work that nobody has looked at it, which is no way of finding it. */
const UNLOOKED = ["no_member_acted", "unjudged"];
/** Whether the detail of something a machine noticed says how it was found, where no derivation comes with it. */
const tellsHow = ({ class: of, machineWork, basis, summary, detail }: Item): boolean =>
  of === "noticed" &&
  machineWork &&
  basis.derivation === null &&
  detail.code !== summary.code &&
  !UNLOOKED.includes(detail.code);
/** How a machine came to what an item says: by its derivation, else by its detail where that tells; else that this isn't
 *  told. */
// canon:wbfmzv — The queue's kinds are told apart by icon and word, not color, and only a date's mark turns rust as it nears
const machineFound = (reader: Reader, item: Item): View =>
  derived(reader, item) ??
  (tellsHow(item) ? sentence(reader, item.kind, item.detail) : null) ??
  undetermined(said("screen.queue.how-untold"));

/** What an item rests on and how it was worked out; of something noticed, that nobody has judged it by its standing here. */
// canon:6mjkke — Your queue
function found(reader: Reader, item: Item): View | null {
  const isNoticed = item.class === "noticed";
  const how = isNoticed && item.machineWork ? machineFound(reader, item) : derived(reader, item);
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
  !item.machineWork ? null : item.class === "noticed" ? hint(machineFound(reader, item)) : origin({ by: "machine" });
/** That a question was raised by the assistant and nobody took it up. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export const raisedByMachine = ({ kind, state }: Case): View | null =>
  kind === "question" && state === "surfaced"
    ? origin({ by: "machine", facts: said("screen.queue.not-taken-up") })
    : null;

// ---- whose it is, and by when ----

type Move = "ours" | "theirs" | "administrators" | "nobody";
/** Whose move an item is that is no to-do, where that follows from its kind or from what it says, and not from whom it is
 *  told to. */
const MOVES: Readonly<Record<string, Move>> = {
  "action_date_passed.no_reply_by": "theirs",
  "action_date_passed.ours_not_done": "ours",
  // Whether the reply brought what was due is for a member to say.
  "action_date_passed.reply_recorded": "ours",
  "action_date_passed.reply_recorded_undated": "ours",
  check_untaken: "nobody",
  milestone_overdue: "ours",
  // Its members are told too, and only an administrator can act.
  project_ownerless: "administrators",
  step_overdue: "ours",
  work_to_take: "nobody",
};
export const moveOf = ({ kind, summary }: Item): Move | null => MOVES[`${kind}.${summary.code}`] ?? MOVES[kind] ?? null;
/** The kinds of status that say of something that it waits for somebody. */
const UNFINISHED = [
  "action_dates_left",
  "check_untaken",
  "expertise_declared",
  "key_pending",
  "milestone_overdue",
  "project_ownerless",
  "step_overdue",
  "work_to_take",
];
/** Whether an item says that something waits for somebody, whoever is told of it: by its kind, its day or its words. */
export const waits = (item: Item): boolean =>
  UNFINISHED.includes(item.kind) || item.deadline !== null || moveOf(item) !== null;
type Named = Exclude<Item["addressed"], string>[number];
const membersOf = ({ addressed }: Item): readonly string[] =>
  typeof addressed === "string" ? [] : addressed.flatMap((one) => (one.to === "member" ? [one.member] : []));
/** Whether an item is told to this member by name. The feed gives one that is no to-do to all who may see it, so it may
 *  name others alone. */
export const isTold = (item: Item, me: Reader["me"]): boolean => me !== null && membersOf(item).includes(me.member);
/** The kinds whose day the team set, and no law. The day of a reminder is the member's own, and is none of these. */
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
const OWN_DAY = ["milestone_overdue", "milestone_reminder", "step_overdue"];

/** Whose move an item is that is no to-do: by its kind or its words, else that of each whom it is told to; nothing of one
 *  that asks nothing of anybody. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
function movesOn({ me }: Reader, item: Item): ViewPart {
  const { addressed } = item;
  const [move, isAsked] = [moveOf(item), leadsTo(item).length > 0 || waits(item)];
  if (move === "ours" || move === "theirs")
    return tag(move === "ours" ? "screen.queue.our-move" : "screen.queue.their-move", {
      as: move === "ours" ? "strong" : "faint",
    });
  if (move === "administrators") return said("screen.queue.move-administrators");
  // Work that anybody may take is whoever asked's until somebody does.
  const [asker] = item.kind === "work_to_take" ? membersOf(item) : [];
  if (asker !== undefined) return said({ key: "screen.shell.asked-until", values: { member: asker } });
  if (!isAsked && (item.class === "status" || membersOf(item).length > 0)) return null;
  if (move === "nobody" || typeof addressed === "string") return tag(codeWord("feed", "nobody_yet"));
  const isMine = isTold(item, me);
  return [
    isMine ? tag(codeWord("feed", "mine"), { as: "strong" }) : null,
    line(
      ...[...new Set(addressed.map(({ to }) => to))].map((to) =>
        to === "administrators"
          ? said("screen.queue.move-administrators")
          : to === "owners"
            ? said("screen.queue.move-owners")
            : null,
      ),
      ...membersOf(item)
        .filter((member) => member !== me?.member)
        .map((member) => said({ key: "screen.queue.move-member", values: { member } })),
      ...addressed.map(fieldAsked),
    ),
  ];
}
/** Whom an item asks by what they know, `null` for anybody else. */
const fieldAsked = (one: Named): View | null =>
  one.to === "expertise" ? said({ key: "screen.queue.asked-field", values: { expertise: one.label } }) : null;

/** Whose an item is: of a to-do, the member's, several members' or nobody's; of any other, whose move. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
function whose(reader: Reader, item: Item): ViewPart {
  const { whose: held, addressed } = item;
  if (held === null) return movesOn(reader, item);
  const others =
    held !== "shared" || typeof addressed === "string"
      ? []
      : addressed.map((one) =>
          one.to === "member"
            ? null
            : one.to === "expertise"
              ? fieldAsked(one)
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
const alsoUnder = ({ subject, homes }: Item, within: string | null): ViewPart => {
  const others = homes.cases.filter(({ id }) => id !== within && id !== subject.id);
  return [
    others.length === 0
      ? null
      : together(
          said(within === null ? "screen.queue.under" : "screen.queue.also-under"),
          space,
          joined(others.map(caseNamed)),
        ),
    ...homes.unknown.map((why) => said(codeWord("feed", why))),
  ];
};

/** Which values of an item name what it is about, by its kind, where that has no title of its own and its sentence doesn't
 *  hold the name; none where its values don't tell. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
const NAMED_BY: Readonly<Record<string, readonly string[]>> = {
  bringing_ended: ["team", "from"],
  bringing_paused: ["team", "from"],
  capture_ended: ["address"],
  capture_request_paused: ["address"],
  copy_left_behind: ["tool", "name"],
  follow_changed: [],
  hold_told: [],
  hold_unsaid: [],
  register_alert_came: ["docket", "host"],
  register_alerts_unread: ["host"],
  register_import_ended: ["register"],
  register_standing_paused: ["of"],
  source_moved: ["address"],
  source_unwatched: ["address"],
};
/** What a litigation hold is called that has no name of its own, by what its item says it is on. */
const HOLD_ON: Readonly<Record<string, Phrase>> = {
  action: "screen.queue.hold-on-action",
  case: "screen.queue.hold-on-case",
  entry: "screen.queue.hold-on-action",
  project: "screen.queue.hold-on-project",
};
function holdCalled({ subject: { kind, id }, summary }: Item): View | null {
  const name = kind === "litigation_hold" ? HOLD_ON[String(summary.values.on)] : undefined;
  return name === undefined ? null : thing({ kind, id, name: said(name), card: [said(name)] });
}
/** What an item says of something that has no page, and that its sentence names. */
const NAMES_IT = ["brought_nothing"];
/** What an item is about, beside its sentence: by its title, what its kind is called, or the name its values hold, or that
 *  this isn't told; `null` where its sentence names it, or where it is the case it stands under already. */
function subjectOf(item: Item, within: string | null): View | null {
  const { kind, subject, homes, summary, detail } = item;
  if (subject.id === within || NAMES_IT.includes(summary.code)) return null;
  const hold = subject.title === null ? holdCalled(item) : null;
  if (hold !== null) return hold;
  const named = NAMED_BY[kind];
  if (named === undefined || subject.title !== null) {
    const under = homes.cases.find(({ kind: of, id }) => of === subject.kind && id === subject.id);
    return under === undefined ? titled(subject) : caseNamed({ ...under, title: subject.title ?? under.title });
  }
  const names = named
    .map((name) => summary.values[name] ?? detail.values[name])
    .filter((name) => typeof name === "string" && name !== "")
    .map(String);
  // A document without a title is called by its address, and leads to its page as one with a title does.
  if (subject.kind === "document" && names[0] !== undefined) return titled({ ...subject, title: names[0] });
  return joined(names.map((name) => called(name))) ?? titled(subject) ?? said("screen.queue.unnamed");
}
/** The kinds of thing that have no page: one whose title the sentence holds is named by that alone. */
const PAGELESS = [
  "ai",
  "ai_account",
  "engine",
  "jurisdiction_profile",
  "milestone",
  "security_tool",
  "team_domain",
  "wait",
];

/** What an item is called where it is spoken of apart from its row, such as in a refusal. */
export const itemNamed = (reader: Reader, item: Item): View =>
  joined([sentence(reader, item.kind, item.summary) ?? kindNamed(item.kind), subjectOf(item, null)], " ") ??
  kindNamed(item.kind);

/** Why it isn't known since when an item stands, as its kind says it; that alone where the kind only says there again what
 *  the item says. */
function sinceUntold(reader: Reader, { kind, summary, detail, raisedUnknown: why }: Item): View {
  const isSaid = why === null || why === summary.code || why === detail.code;
  const values = { ...summary.values, ...detail.values };
  return undetermined(
    (isSaid ? null : sentence(reader, kind, { code: why, values })) ?? said("screen.queue.since-untold"),
  );
}

/** The kinds that tell on what day something came about, where others say how long they have waited. */
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
const DATED = ["administrator_ended"];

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
  // A detail that says how a machine found it stands with its hint, and isn't said again beside it.
  const more = detail.code === summary.code || tellsHow(item) ? null : sentence(reader, kind, detail);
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
      about === null || (isSaid ? PAGELESS.includes(subject.kind) : subject.title !== null)
        ? null
        : together(said("screen.queue.about"), space, about),
      ...[whose(reader, item)].flat(),
      OWN_DAY.includes(kind)
        ? said(wordsOf("action_date_passed")?.says("own_window") ?? "screen.queue.how-untold")
        : null,
      ...[alsoUnder(item, within)].flat(),
      item.raised === null ? sinceUntold(reader, item) : (DATED.includes(kind) ? moment : age)(item.raised),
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
