// The acts on an item that take something from the member first: words, a day, one of several, another member, or a look
// at what it is about.

import { codeWord } from "@civicsmith/edge-words";
import { personsToTick } from "@civicsmith/ui-apart";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  origin,
  type Phrase,
  press,
  type Reading,
  said,
  sideBySide,
  state,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import {
  type ActsMemory,
  type ActsView,
  asksWhom,
  leadsTo,
  type Named,
  nameOf,
  passagesIn,
  placeIn,
  projectOf,
  toldOf,
  type Words,
} from "./acting.ts";
import type { Item } from "./item.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, joined, line, orNull, space, titled, wentFrom } from "./parts.ts";

/** An act on an item, drawn: `on` is the id of what the item says it acts on. */
export type Drawn = (view: ActsView, item: Item, on: string) => View | null;

/** Words as an act takes a member's own. */
const worded = (words: string) => ({ words, drafted: null });
const note = (name: string, label: Phrase, help: Phrase = "screen.document.optional"): View =>
  field({ name, label, help, takes: "lines", ownWords: true });

// ---- another member ----

/** A member's handle, with those that begin as was typed. */
export function handleField({ memory, readings, remember }: ActsView, name: string): View {
  const handles = asked(readings.handles);
  return field({
    name,
    label: "screen.project.handle",
    help: "screen.project.handle-help",
    takes: "line",
    paused: (handle) => remember({ handle: handle.trim() || null }),
    ...(memory.handle !== null &&
      handles.is === "read" && {
        suggests: handles.value.members.map((member) => ({ value: member, words: called(member) })),
      }),
  });
}

/** Passing a task to somebody better placed to do it. */
// canon:tktqav — A task can be forwarded to a member better placed to attest, and declared expertise is only a hint
export const forwarding: Drawn = (view, item, task) => {
  const [to, why] = [`to-${nameOf(item)}`, `to-why-${nameOf(item)}`];
  return fold(
    `forward-${nameOf(item)}`,
    "screen.queue.pass-on",
    form(
      handleField(view, to),
      note(why, "screen.queue.pass-on-note"),
      act(OPS.forwardTask, {
        on: task,
        args: ({ typed }) => {
          const member = orNull(typed(to));
          return member === null
            ? { missing: "screen.project.member-needed" }
            : { task, to: member, note: orNull(typed(why)) };
        },
        ...toldOf(view, OPS.forwardTask),
        then: () => view.remember({ handle: null }),
      }),
    ),
  );
};

/** Passing on work that was asked for. No note goes with it, which would be one more thing to remove with its words. */
// canon:6mjkke — Your queue
export const passingOn: Drawn = (view, item) => {
  const to = `to-${nameOf(item)}`;
  return fold(
    `forward-${nameOf(item)}`,
    "screen.queue.pass-on",
    form(
      handleField(view, to),
      act(OPS.forwardAsked, {
        on: item.id,
        args: ({ typed }) => {
          const member = orNull(typed(to));
          return member === null ? { missing: "screen.project.member-needed" } : { item: item.id, to: member };
        },
        then: () => view.remember({ handle: null }),
      }),
    ),
  );
};

// ---- a check ----

const SAYS = ["holds", "concern"] as const;
/** What a member who took a check found, in their own words. */
export const recording: Drawn = (view, item, task) => {
  const [says, words] = [`says-${nameOf(item)}`, `found-${nameOf(item)}-words`];
  return fold(
    `check-${nameOf(item)}`,
    "screen.queue.check-say",
    form(
      field({
        name: says,
        label: "screen.queue.check-says",
        takes: { one: SAYS.map((value) => ({ value, words: said(codeWord("feed", value)) })) },
        choices: "plain",
      }),
      note(words, "screen.queue.check-words", "screen.queue.check-words-help"),
      act(OPS.recordCheck, {
        on: task,
        reason: "own",
        args: ({ chosen, typed }) => {
          const [came, looked] = [chosen(says), orNull(typed(words))];
          if (came === null) return { missing: "screen.queue.check-says-needed" };
          return looked === null ? { missing: "screen.queue.check-words-needed" } : { task, says: came, words: looked };
        },
        ...toldOf(view, OPS.recordCheck),
      }),
    ),
  );
};

// ---- who issued a document ----

/** Saying who issued a document, or that it can't be told and what else it may come from. Which capture that is said of
 *  is read as the act is sent: an item names the document alone. */
// canon:20yswe — Declare where a document came from and whether its route can be shown
export const issuing: Drawn = (view, item, document) => {
  const [issuer, others] = [`issuer-${nameOf(item)}`, `origins-${nameOf(item)}`];
  return fold(
    `authority-${nameOf(item)}`,
    "screen.document.authority",
    form(
      layout("note", said("screen.document.authority-says")),
      field({ name: issuer, label: "screen.document.issuer", help: "screen.document.issuer-help", takes: "line" }),
      field({
        name: others,
        label: "screen.document.other-origins",
        help: "screen.document.other-origins-help",
        takes: "lines",
      }),
      act(OPS.determineAuthority, {
        label: "screen.document.authority-act",
        args: ({ typed }) => {
          const named = typed(issuer).trim();
          const otherOrigins = typed(others)
            .split("\n")
            .map((one) => one.trim())
            .filter((one) => one !== "");
          if (named !== "" && otherOrigins.length > 0) return { missing: "screen.document.authority-one" };
          if (named !== "") return { capture: "", document, outcome: { status: "determined" as const, issuer: named } };
          return otherOrigins.length === 0
            ? { missing: "screen.document.authority-needed" }
            : { capture: "", document, outcome: { status: "undetermined" as const, otherOrigins } };
        },
        first: async (args, _given, send) => {
          const { capture } = await send(OPS.heldDocument, { document });
          return capture === null ? { missing: "screen.queue.no-capture" } : { ...args, capture };
        },
        ...toldOf(view, OPS.determineAuthority),
      }),
    ),
  );
};

// ---- days ----

/** A day of the member's, in a field of an item's own; else what is missing. */
const dayIn = (name: string, { typed }: Given): string | { readonly missing: Phrase } =>
  orNull(typed(name)) ?? { missing: "screen.queue.until-needed" };

type Reminder = "remindMe" | "remindMeOfMilestone" | "remindMeOfStep" | "remindMeOfWait";
/** Answering a reminder that came: another on a later day, or none. `asks` gives what the act says of what it reminds. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
export const reminding =
  <Name extends Reminder>(name: Name, asks: (item: Item, on: string) => object | null): Drawn =>
  (_, item, on) => {
    const about = asks(item, on);
    if (about === null) return null;
    const day = `again-${nameOf(item)}`;
    const op = OPS[name] as typeof OPS.remindMe;
    const given = (at: string | null) => ({ ...about, on: at }) as unknown as Taken<"remindMe">;
    return form(
      field({ name: day, label: "screen.queue.again-on", takes: "day" }),
      layout(
        "acts",
        act(op, {
          label: "screen.queue.again",
          args: (all) => {
            const at = dayIn(day, all);
            return typeof at === "string" ? given(at) : at;
          },
        }),
        act(op, { label: "screen.queue.no-more", tone: "quiet", args: () => given(null) }),
      ),
    );
  };

/** Saying what came of something waited for: wait on until a day, or end the wait. */
export const waiting: Drawn = (view, item, wait) => {
  if (item.case === null || item.case === "installation" || item.case.kind !== "question") return null;
  const question = item.case.id;
  const [day, words] = [`wait-${nameOf(item)}`, `wait-note-${nameOf(item)}`];
  return form(
    note(words, "screen.queue.wait-note"),
    field({ name: day, label: "screen.queue.wait-until", takes: "day" }),
    layout(
      "acts",
      act(OPS.answerWait, {
        label: "screen.queue.wait-on",
        args: (given) => {
          const until = dayIn(day, given);
          return typeof until === "string"
            ? { question, wait, note: orNull(given.typed(words)), then: { until } }
            : until;
        },
        ...toldOf(view, OPS.answerWait),
      }),
      act(OPS.answerWait, {
        label: "screen.queue.wait-over",
        args: ({ typed }) => ({ question, wait, note: orNull(typed(words)), then: { over: true as const } }),
        ...toldOf(view, OPS.answerWait),
      }),
    ),
  );
};

/** Keeping a watch until a day, or stopping it. */
export const keeping: Drawn = (_, item, link) => {
  const day = `keep-${nameOf(item)}`;
  return form(
    field({ name: day, label: "screen.queue.keep-until", takes: "day" }),
    layout(
      "acts",
      act(OPS.answerWatchQuestion, {
        label: "screen.queue.keep-on",
        args: (given) => {
          const keep = dayIn(day, given);
          return typeof keep === "string" ? { link, answer: { keep } } : keep;
        },
      }),
      act(OPS.answerWatchQuestion, {
        label: "screen.queue.keep-no-more",
        tone: "quiet",
        args: () => ({ link, answer: "stop" as const }),
      }),
    ),
  );
};

/** Saying how a date of an action ended: met on a day, or no longer due, with why. */
export const settling: Drawn = (view, item, clock) => {
  const day = `met-${nameOf(item)}`;
  return fold(
    `settle-${nameOf(item)}`,
    "screen.queue.settle",
    form(
      field({ name: day, label: "screen.queue.met-on", help: "screen.queue.met-on-help", takes: "day" }),
      layout(
        "acts",
        act(OPS.settleClock, {
          label: "screen.queue.met",
          args: (given) => {
            const met = dayIn(day, given);
            return typeof met === "string" ? { clock, as: { met }, why: null } : met;
          },
        }),
        act(OPS.settleClock, {
          label: "screen.queue.not-due",
          tone: "quiet",
          reason: "asked",
          args: ({ reason }) => ({ clock, as: { waived: true as const }, why: worded(reason) }),
          ...toldOf(view, OPS.settleClock),
        }),
      ),
    ),
  );
};

/** A message to the owners of the other projects that share a step's cost. */
export const writing: Drawn = (view, item, step) => {
  const words = `write-${nameOf(item)}`;
  return fold(
    words,
    "screen.queue.write",
    form(
      note(words, "screen.queue.write-words", "screen.queue.write-help"),
      act(OPS.writeToSharers, {
        args: ({ typed }) => {
          const text = orNull(typed(words));
          return text === null ? { missing: "screen.queue.write-needed" } : { step, text };
        },
        ...toldOf(view, OPS.writeToSharers),
      }),
    ),
  );
};

// ---- a citation whose document has a newer copy ----

type Survives = Answer<"newerCopiesNoticed">[number]["survives"];
/** What stands of one side of the two compared: what its words are, or why there are none to show; what is known of them;
 *  and whether the member can read it here, `null` while that is still asked. */
type SideRead = { readonly words: ViewPart; readonly notes: ViewPart; readonly isRead: boolean | null };
const quotedWhole = (words: string): View => {
  const plain = words.replace(/\s+/g, " ").trim();
  return plain === "" ? said("screen.document.no-words") : written(`“${plain}”`);
};
const notesOf = (parts: readonly { readonly hidden: boolean; readonly machineRead: boolean }[]): ViewPart => [
  parts.some(({ hidden }) => hidden) ? said("screen.document.hidden") : null,
  parts.some(({ machineRead }) => machineRead)
    ? origin({ by: "machine", facts: said("screen.document.machine-read") })
    : null,
];
/** The words of one side. The reading is a refusal or not answered where the side can't be read. */
function sideRead(reading: Reading<Words>): SideRead {
  if (reading.is !== "read")
    return { words: state(reading, () => null), notes: null, isRead: reading.is === "waiting" ? null : false };
  if (reading.value.of === "newer") {
    const { items, membersOnly } = reading.value.newer;
    return {
      words: quotedWhole(items.map(({ text }) => text).join(" ")),
      notes: notesOf(items),
      isRead: items.length > 0 && membersOnly !== true,
    };
  }
  const { cited } = reading.value;
  const { text } = cited;
  if (text.words !== null) return { words: quotedWhole(text.words), notes: notesOf([cited]), isRead: true };
  return {
    words:
      "membersOnly" in text && text.membersOnly
        ? said("screen.question.words-members-only")
        : undetermined(said(codeWord("content", text.why))),
    notes: null,
    isRead: false,
  };
}
/** The words cited and those of the newer copy, side by side, whole and with nothing marked: a mark that missed one figure
 *  would mislead. A copy that has nothing like them, or of which that can't be told, is told so in their place. */
// canon:6g50yn — The member decides on newer versions of what they cited: adopt or keep
function bothRead(
  {
    cited: document,
    copy,
    survives,
    names,
  }: {
    readonly cited: string;
    readonly copy: string;
    readonly survives: Survives;
    readonly names: readonly Named["held"][];
  },
  [cited, newer]: readonly [Reading<Words>, Reading<Words> | null],
): View {
  const [one, other] = [sideRead(cited), newer === null ? null : sideRead(newer)];
  const isUnread = one.isRead === false || other?.isRead === false;
  // By its name, else by the address it came from, so that which document it is can be told.
  const leading = (id: string): ViewPart => {
    const held = names.find((one) => one.document === id);
    return titled({ kind: "document", id, title: held?.name?.trim() || (held?.address ?? null) });
  };
  return layout(
    "stack",
    sideBySide([
      { name: "screen.document.compared-cited", value: one.words, says: joined([leading(document), one.notes].flat()) },
      other === null
        ? { name: "screen.document.open-newer", value: survival(survives), says: leading(copy) }
        : {
            name: "screen.document.compared-newer",
            value: other.words,
            says: [said("screen.subject.words-begin"), space, joined([leading(copy), other.notes].flat())],
          },
    ]),
    isUnread ? layout("note", said("screen.document.compared-unread")) : null,
  );
}

/** How the passage stands in the newer copy, by its words alone. */
const survival = (survives: Survives): View =>
  survives === null
    ? undetermined(said("screen.document.not-compared"))
    : survives.grade === "undetermined"
      ? undetermined(said(codeWord("content", survives.why)))
      : survives.grade === "C"
        ? together(strong(said(codeWord("content", "C"))), called(". "), said("screen.document.compared-alike"))
        : strong(said(codeWord("content", survives.grade)));

/** What was read of one side. What names the documents stands after the sides, and is none of them. */
const sideOf = (read: Reading<Words | Named> | undefined): Reading<Words> =>
  read?.is === "read" && read.value.of === "named" ? { is: "waiting" } : asked(read as Reading<Words> | undefined);
/** Each passage of the question that has a newer copy, with moving its citation there, where it was found, or keeping
 *  the one cited. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
function comparison(view: ActsView, item: Item, question: string, documents: readonly string[]): View {
  const isAdoptable = leadsTo(item).some(({ op }) => op.name === OPS.adoptNewerCopy.name);
  return state(asked(view.readings.copies), ({ given, each }) => {
    if (each.some(({ is }) => is === "waiting")) return layout("small", said("screen.project-dashboard.comparing"));
    const all = passagesIn(given, documents).flatMap((passage, at) => {
      const read = each[at];
      if (read?.is !== "read") return [];
      const { given: copies, each: words } = read.value;
      const placed = copies.filter((copy) => placeIn(copy) !== null);
      return copies.map((copy) => ({
        ...{ ...passage, ...copy, cited: passage.document },
        both: [sideOf(words[0]), placeIn(copy) === null ? null : sideOf(words[1 + placed.indexOf(copy)])] as const,
        names: words.flatMap((one) => (one.is === "read" && one.value.of === "named" ? [one.value.held] : [])),
      }));
    });
    const unread = each.some(({ is }) => is !== "read")
      ? layout("small", said("screen.project-dashboard.compare-unread"))
      : null;
    if (all.length === 0) return unread ?? layout("small", said("screen.project-dashboard.compare-there"));
    return layout(
      "stack",
      unread,
      ...all.map(({ leg, cited, address, both, names, document, survives }) => {
        const key = `${leg}-${document}`;
        const limited = `limited-${encodeURIComponent(key)}`;
        const isFound = isAdoptable && survives !== null && ["A", "B", "C"].includes(survives.grade);
        const place = placeIn({ survives });
        return layout(
          "stack",
          // One that has nothing like it says so where its words would stand.
          place === null ? null : layout("small", said("screen.document.open-newer"), called(": "), survival(survives)),
          bothRead({ cited, copy: document, survives, names }, both),
          view.memory.isLimited && isFound
            ? field({
                name: limited,
                label: "screen.document.limited-cite",
                takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
                choices: "plain",
              })
            : null,
          layout(
            "acts",
            isFound
              ? act(OPS.adoptNewerCopy, {
                  key,
                  label: "screen.document.move-citation",
                  args: ({ ticked }) => ({
                    question,
                    leg,
                    where: { in: "live" as const },
                    document,
                    place,
                    limited: view.memory.isLimited && ticked(limited).includes("yes"),
                  }),
                  // Where the words stand as they stood, the place is the one cited here, which the passage itself tells.
                  first: async (args, _given, send) => {
                    if (survives?.grade !== "A") return args;
                    const there = await send(OPS.readContent, { document: cited, address });
                    return { ...args, place: there.place };
                  },
                  refused: ({ code }) => {
                    if (code === "target_limited") view.remember({ isLimited: true });
                  },
                })
              : null,
            act(OPS.keepCited, {
              key,
              label: "screen.document.keep-citation",
              tone: "quiet",
              args: () => ({ question, leg, document, reason: null }),
            }),
          ),
        );
      }),
    );
  });
}

export const comparing: Drawn = (view, item, question) => {
  const { opened } = view.memory;
  const isOpen = opened?.is === "compared" && opened.item === item.id;
  const documents = item.basis.rests.filter(({ kind }) => kind === "document").map(({ id }) => id);
  return layout(
    "stack",
    layout(
      "acts",
      press({
        key: "compare",
        label: isOpen ? "screen.project-dashboard.compare-close" : "screen.project-dashboard.compare",
        means: isOpen ? "screen.project-dashboard.compare-close-means" : "screen.project-dashboard.compare-means",
        ...(isOpen && { tone: "quiet" as const }),
        does: () =>
          view.remember({
            isLimited: false,
            opened: isOpen ? null : { is: "compared", item: item.id, question, documents },
          }),
      }),
    ),
    isOpen ? comparison(view, item, question, documents) : null,
  );
};

// ---- the next stage of an escalation ----

/** Moving an escalation to a stage that is proposed, or saying why not. It is read first: the act says how it read. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
export const answering: Drawn = (view, item, escalation) => {
  const { opened } = view.memory;
  const isOpen = opened?.is === "stage" && opened.item === item.id;
  return layout(
    "stack",
    layout(
      "acts",
      press({
        key: "stage",
        label: isOpen ? "screen.project-dashboard.compare-close" : "screen.queue.stage-open",
        means: isOpen ? "screen.queue.stage-close-means" : "screen.queue.stage-open-means",
        ...(isOpen && { tone: "quiet" as const }),
        does: () => view.remember({ opened: isOpen ? null : { is: "stage", item: item.id, escalation } }),
      }),
    ),
    !isOpen
      ? null
      : state(asked(view.readings.stage), ({ escalation: { stage, edges, removed, seen } }) =>
          layout(
            "stack",
            layout("small", said("screen.queue.stage-now"), space, strong(said(codeWord("escalation", stage)))),
            wentFrom(view, removed),
            ...edges
              .filter(({ proposed }) => proposed)
              .map(({ to, days, declined, removed: gone }) => {
                const answer = (did: "advance" | "decline", label: Phrase): View =>
                  act(OPS.answerStage, {
                    key: `${did}-${to}`,
                    label,
                    ...(did === "decline" && { tone: "quiet" as const }),
                    args: ({ reason }) => ({ escalation, seen, answer: did, to, reason: worded(reason) }),
                    ...toldOf(view, OPS.answerStage),
                    then: () => view.remember({ opened: null }),
                  });
                return layout(
                  "stack",
                  layout(
                    "small",
                    line(
                      strong(said(codeWord("escalation", to))),
                      days === null
                        ? undetermined(said("screen.queue.stage-since-untold"))
                        : said({ key: "screen.queue.stage-days", values: { count: days } }),
                      declined.length === 0
                        ? null
                        : said({ key: "screen.queue.stage-declined", values: { count: declined.length } }),
                    ),
                  ),
                  wentFrom(view, gone),
                  layout(
                    "acts",
                    answer("advance", "screen.queue.stage-advance"),
                    answer("decline", "screen.queue.stage-decline"),
                  ),
                );
              }),
          ),
        ),
  );
};

// ---- what is watched or followed ----

/** The button that opens what has to be read before a thing is stopped, and that beneath it while it is open. */
function readFirst(
  view: ActsView,
  {
    key,
    label,
    opens,
    shown,
  }: { key: string; label: Phrase; opens: NonNullable<ActsMemory["opened"]>; shown: () => View },
): View {
  const { opened } = view.memory;
  const isOpen = opened?.is === opens.is && opened.item === opens.item;
  return layout(
    "stack",
    layout(
      "acts",
      press({
        key,
        label: isOpen ? "screen.project-dashboard.compare-close" : label,
        means: isOpen ? "screen.queue.stage-close-means" : "screen.queue.follow-end-means",
        tone: "quiet",
        does: () => view.remember({ opened: isOpen ? null : opens }),
      }),
    ),
    isOpen ? shown() : null,
  );
}

/** Stopping what is followed. Whether other work relies on it is read first: one that does is shown without the act. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const ending: Drawn = (view, item, follow) =>
  readFirst(view, {
    key: "follow",
    label: "screen.queue.follow-end",
    opens: { is: "follow", item: item.id },
    shown: () =>
      state(asked(view.readings.follows), ({ items }) => {
        const one = items.find((each) => each.follow === follow);
        if (one === undefined)
          return layout(
            "stack",
            layout("small", said("screen.queue.follow-untold")),
            layout("links", link(`/app/watched/${encodeURIComponent(follow)}`, said("screen.watched.title"))),
          );
        return one.reliedOn
          ? layout("small", said("screen.watched.relied-on"))
          : layout(
              "acts",
              act(OPS.stopFollow, {
                on: follow,
                args: () => ({ follow, reason: null }),
                then: () => view.remember({ opened: null }),
              }),
            );
      }),
  });

/** Stopping a watch, a named request or a sweep. A plan can rely on a watch alone, which is read first, as something
 *  followed is. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const stopping: Drawn = (view, item, on) => {
  const stop = (then?: () => void): View =>
    act(OPS.stopAct, { on, tone: "quiet", args: () => ({ act: on, reason: null }), ...(then && { then }) });
  if (item.summary.code !== "watch") return stop();
  return readFirst(view, {
    key: "watch",
    label: "screen.watched.stop",
    opens: { is: "watch", item: item.id, watch: on },
    shown: () =>
      state(asked(view.readings.watch), ({ reliedOn }) =>
        reliedOn
          ? layout("small", said("screen.watched.relied-on"))
          : layout(
              "acts",
              stop(() => view.remember({ opened: null })),
            ),
      ),
  });
};

// ---- something noticed ----

/** The persons in no public role an act was refused for, each to be ticked where the member means them, with what tells
 *  them from another of their name; and whom they ticked. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
function whomIn({ memory: { naming }, readings }: ActsView, of: string) {
  const isAsked = naming?.of === of;
  const ticks = `persons-${of}`;
  return {
    shown: !isAsked
      ? null
      : state(asked(readings.persons), (all) => {
          const { choices, more } = personsToTick(all);
          return together(
            field({
              name: ticks,
              label: "screen.project.names-persons",
              help: "screen.notes.names-persons-help",
              takes: { any: choices },
              choices: "plain",
            }),
            more === null ? null : layout("small", more),
          );
        }),
    meant: ({ ticked }: Given): readonly string[] => (isAsked ? ticked(ticks) : []),
  };
}

/** Taking up a question that the assistant raised: from then on a member asks it. */
export const takingUp: Drawn = (view, item, question) => {
  const of = `take-up-${nameOf(item)}`;
  const whom = whomIn(view, of);
  return form(
    whom.shown,
    layout(
      "acts",
      act(OPS.takeUpQuestion, {
        args: (given) => ({ question, words: null, acknowledged: whom.meant(given) }),
        ...asksWhom(view, of),
        then: () => view.remember({ naming: null }),
      }),
    ),
  );
};

/** Making a question of something noticed, in the member's own words. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
export const asking: Drawn = (view, item, finding) => {
  const of = `ask-${nameOf(item)}`;
  const whom = whomIn(view, of);
  const about = [
    ...new Set([item.subject, ...item.instances].filter(({ kind }) => kind === "entity").map(({ id }) => id)),
  ];
  return fold(
    of,
    "screen.objective.make-question",
    form(
      field({
        name: of,
        label: "screen.project.ask-words",
        help: ["screen.project.ask-help", "screen.project.ask-who-sees"],
        takes: "line",
        ownWords: true,
      }),
      whom.shown,
      act(OPS.askOfNoticed, {
        args: (given) => {
          const words = orNull(given.typed(of));
          return words === null
            ? { missing: "screen.project.ask-needed" }
            : {
                finding,
                words: worded(words),
                about: about.map((entity) => ({ entity })),
                project: projectOf(item),
                acknowledged: whom.meant(given),
              };
        },
        ...toldOf(view, OPS.askOfNoticed),
        ...asksWhom(view, of),
        then: () => view.remember({ naming: null }),
      }),
    ),
  );
};

/** What a member decides on something noticed, for their project, or for the whole team where it is under none, which is
 *  said before they do: nothing becomes evidence by any of it. */
// canon:6mjkke — Your queue
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export const deciding: Drawn = (view, item, finding) => {
  const project = projectOf(item);
  const decide = (did: "adopted" | "deferred" | "set_aside", label: Phrase): View =>
    act(OPS.decideNoticed, {
      key: did,
      label,
      ...(did !== "adopted" && { tone: "quiet" as const }),
      reason: did === "adopted" ? "none" : "asked",
      args: ({ reason }) => ({
        finding,
        project,
        decide: did,
        reason: did === "adopted" ? null : worded(reason),
      }),
      ...toldOf(view, OPS.decideNoticed),
    });
  return layout(
    "stack",
    layout("small", said(project === null ? "screen.queue.decided-for-team" : "screen.queue.decided-for-project")),
    layout(
      "acts",
      project === null ? null : decide("adopted", "screen.objective.adopt"),
      decide("deferred", "screen.objective.defer"),
      decide("set_aside", "screen.objective.dismiss"),
    ),
  );
};

const DISMISSED = ["same_fact", "not_same_matter", "real_not_pursued"] as const;
/** Dismissing a possible contradiction in one act, with one of the three reasons. That it is real and not followed up is
 *  refused by the program between two things the team holds itself, which an item doesn't tell apart. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
export const dismissing: Drawn = (view, item, candidate) => {
  const [as, words] = [`dismiss-${nameOf(item)}`, `dismiss-words-${nameOf(item)}`];
  return fold(
    `lead-${nameOf(item)}`,
    "screen.contradiction.dismiss",
    form(
      field({
        name: as,
        label: "screen.contradiction.dismiss-why",
        takes: { one: DISMISSED.map((value) => ({ value, words: said(codeWord("contradiction", value)) })) },
        choices: "plain",
      }),
      note(words, "screen.contradiction.dismiss-words"),
      layout("note", said("screen.contradiction.dismiss-says")),
      act(OPS.dismissLead, {
        reason: "own",
        args: ({ chosen, typed }) => {
          const why = DISMISSED.find((each) => each === chosen(as));
          return why === undefined
            ? { missing: "screen.contradiction.dismiss-why-needed" }
            : { candidate, as: why, words: orNull(typed(words)) };
        },
        ...toldOf(view, OPS.dismissLead),
      }),
    ),
  );
};

// ---- set aside for a project ----

/** Putting items off or dismissing them for a project: the one that `projects` holds, or the one the member chooses of
 *  them. Each item is done by itself, and one that can't be stays, with why. */
// canon:v9v6gc — Nothing is taken up automatically, and setting a Noticed item aside is one project's decision
// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
export function settingAside(
  view: ActsView,
  name: string,
  items: readonly string[],
  projects: readonly { readonly id: string; readonly words: View }[],
  names: (item: string) => View | null,
): View | null {
  const [only] = projects;
  if (only === undefined || !view.offers(OPS.setItemsAside)) return null;
  const which = `aside-${name}`;
  const setting = (as: "deferred" | "dismissed", label: Phrase): View =>
    act(OPS.setItemsAside, {
      key: `${as}-${name}`,
      label,
      ...(as === "deferred" && { tone: "quiet" as const }),
      names,
      args: ({ chosen, reason }) => {
        const project = projects.length === 1 ? only.id : chosen(which);
        return project === null ? { missing: "screen.queue.aside-needed" } : { project, items, as, reason };
      },
      ...toldOf(view, OPS.setItemsAside),
    });
  return fold(
    which,
    "screen.queue.aside",
    form(
      layout(
        "small",
        said("screen.queue.aside-says"),
        space,
        projects.length === 1 ? joined([said("screen.queue.aside-for"), only.words], " ") : null,
      ),
      projects.length === 1
        ? null
        : field({
            name: which,
            label: "screen.queue.aside-project",
            takes: { one: projects.map(({ id, words }) => ({ value: id, words })) },
            choices: "plain",
          }),
      layout(
        "acts",
        setting("dismissed", "screen.queue.aside-dismiss"),
        setting("deferred", "screen.queue.aside-defer"),
      ),
    ),
  );
}
