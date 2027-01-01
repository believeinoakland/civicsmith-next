// The work that members asked for about one thing, as its page tells of it beside the button that asks: what is open, who
// has it as far as the reader may know, and what they can do about it. `ui/feed` says all of that; nothing is judged here.

import { codeWord, itemKindWords } from "@civicsmith/edge-words";
import type { membersByHandle } from "@civicsmith/kernel-members";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { expungeFromAssistant } from "@civicsmith/slice-assistant";
import type {
  AskedShown,
  askedOfThing,
  expungeAskedWords,
  forwardAsked,
  letGoAsked,
  markItemsDone,
  startAssistantOn,
  takeAsked,
} from "@civicsmith/ui-feed";
import type * as C from "../contract.ts";
import type {
  Arguments,
  Ask,
  AskedMemory,
  AskedRead,
  AskedView,
  Given,
  Missing,
  Phrase,
  Reading,
  RefOf,
  View,
  ViewPart,
} from "../contract.ts";
import { act, field, form } from "./kit/forms.ts";
import { fold, layout, row, withIcon } from "./kit/layout.ts";
import { state } from "./kit/states.ts";
import { called, moment, said, together, written } from "./kit/words.ts";
import { each, look, opRef, refreshed } from "./reach.ts";
import { made } from "./view.ts";

/** Each by its name, so that no more of `ui/feed` counts for what rests on this. */
type Handles = {
  readonly askedOfThing: typeof askedOfThing;
  readonly expungeAskedWords: typeof expungeAskedWords;
  readonly expungeFromAssistant: typeof expungeFromAssistant;
  readonly forwardAsked: typeof forwardAsked;
  readonly letGoAsked: typeof letGoAsked;
  readonly markItemsDone: typeof markItemsDone;
  readonly membersByHandle: typeof membersByHandle;
  readonly startAssistantOn: typeof startAssistantOn;
  readonly takeAsked: typeof takeAsked;
};
/** The ops asked and pressed here, each once. */
export const ASKED_OPS: { readonly [Name in keyof Handles]: RefOf<Handles[Name]> } = {
  askedOfThing: opRef("asked_of_thing"),
  expungeAskedWords: opRef("expunge_asked_words"),
  expungeFromAssistant: opRef("expunge_from_assistant"),
  forwardAsked: opRef("forward_asked"),
  letGoAsked: opRef("let_go_asked"),
  markItemsDone: opRef("mark_items_done"),
  membersByHandle: opRef("members_by_handle"),
  startAssistantOn: opRef("start_assistant_on"),
  takeAsked: opRef("take_asked"),
};

export const openAssistant: typeof C.openAssistant = (beside = null) => made({ is: "assistant", beside });

// ---- what is read ----

export const NOTHING_ASKED: AskedMemory = { handle: null, ground: null, gone: null };
const HANDLES = 20;
export const askAsked = (of: { readonly kind: string; readonly id: string }, { handle }: AskedMemory): Ask<AskedRead> =>
  each(refreshed(look(ASKED_OPS.askedOfThing, { of }) as Ask<AskedRead["given"]>), () =>
    handle === null ? [] : [look(ASKED_OPS.membersByHandle, { beginning: handle, after: null, limit: HANDLES })],
  );

// ---- its words ----

const sentences = (...all: readonly (View | null)[]): View =>
  together(
    ...all.filter((one) => one !== null).flatMap((one, at): ViewPart[] => (at === 0 ? [one] : [called(" "), one])),
  );
/** A sentence that the item of a request says, in the queue and here alike. */
// canon:6mjkke — Your queue
function sentence(code: string, values: Readonly<Record<string, string | number>> = {}): View | null {
  const key = itemKindWords({ name: "work_asked" as never, says: [] })?.says(code) ?? null;
  return key === null ? null : said({ key, values });
}
const whatAsked = ({ says, by }: AskedShown, me: string): View =>
  (by === me ? sentence(says) : sentence(`by_${says}`, { by })) ?? said("screen.shell.asked-something");

/** Who has it, as far as the reader is told. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:yw3b6b — A hidden project answers as an id that names nothing
function whose({ with: has, taken, mayTake, handed }: AskedShown, me: string): View {
  if (has === me) return said("screen.shell.asked-yours");
  const who: Phrase =
    has === null
      ? taken
        ? "screen.shell.asked-anothers"
        : "screen.shell.asked-nobodys"
      : { key: !taken && mayTake ? "screen.shell.asked-until" : "screen.shell.asked-theirs", values: { member: has } };
  return sentences(said(who), handed ? said("screen.shell.asked-handed") : null);
}
/** Why it can't be done now, or how the assistant's run for it stands, which its own member alone is told. */
function stands({ over, run }: AskedShown): View | null {
  if (over !== null) return sentence(over);
  if (run === null) return null;
  return run.stands === "works"
    ? said("screen.shell.asked-works")
    : sentence(run.says, run.stands === "ended" ? { proposed: run.proposed } : {});
}

// ---- what can be done ----

/** Passing it on. No note goes with it, which would be one more thing to remove with its words. */
function passing(
  { memory: { askedWork: memory }, readings: { askedWork: read }, remember }: AskedView,
  { item }: AskedShown,
): View {
  const to = `asked-to-${encodeURIComponent(item)}`;
  const handles = read?.is === "read" ? read.value?.each[0] : undefined;
  return fold(
    "asked-pass-on",
    "screen.queue.pass-on",
    form(
      field({
        name: to,
        label: "screen.project.handle",
        help: "screen.project.handle-help",
        takes: "line",
        paused: (handle) => remember({ askedWork: { ...memory, handle: handle.trim() || null } }),
        ...(memory.handle !== null &&
          handles?.is === "read" && {
            suggests: handles.value.members.map((member) => ({ value: member, words: called(member) })),
          }),
      }),
      act(ASKED_OPS.forwardAsked, {
        args: ({ typed }) =>
          typed(to).trim() === "" ? { missing: "screen.project.member-needed" } : { item, to: typed(to).trim() },
        names: called,
        then: () => remember({ askedWork: { ...memory, handle: null } }),
      }),
    ),
  );
}

// ---- removing its words ----

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
/** The fields that say why something has to go: `of` tells them from another's. Two of the grounds have more to say. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function whyItGoes({ memory: { askedWork: memory }, remember }: AskedView, of: string): View {
  const stands = memory.ground?.of === of ? memory.ground.is : null;
  const more = (name: "order" | "kind" | "demand", label: Phrase): View =>
    field({ name: `${of}-${name}`, label, takes: "line" });
  return together(
    field({
      name: `${of}-ground`,
      label: "screen.intake.ground",
      help: "screen.intake.ground-help",
      takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
      choices: "plain",
      atOnce: {
        stands: stands ?? "",
        choose: (value) => {
          const is = GROUNDS.find((one) => one === value);
          remember({ askedWork: { ...memory, ground: is === undefined ? null : { of, is } } });
        },
      },
    }),
    stands === "court_order" ? more("order", "screen.intake.which-order") : null,
    stands === "lawful_demand" ? more("kind", "screen.intake.which-kind") : null,
    stands === "lawful_demand" ? more("demand", "screen.intake.which-demand") : null,
  );
}
/** The ground as those fields give it, or what is missing of it. */
function groundIn(
  { memory: { askedWork: memory } }: AskedView,
  of: string,
  { typed }: Given,
): Arguments<ExpungeGround> | Missing {
  const is = memory.ground?.of === of ? memory.ground.is : null;
  const [order, demandKind, demand] = ["order", "kind", "demand"].map((name) => typed(`${of}-${name}`).trim());
  if (is === null) return { missing: "screen.intake.ground-needed" };
  if (is === "court_order") return order ? { ground: is, order } : { missing: "screen.intake.ground-more" };
  if (is === "lawful_demand")
    return demandKind && demand ? { ground: is, demandKind, demand } : { missing: "screen.intake.ground-more" };
  return { ground: is };
}
/** Removing for good what the reader asked. What was removed may stand in others' work too, which is told once it is. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function removing(here: AskedView, { item, says }: AskedShown): View {
  const of = `asked-gone-${encodeURIComponent(item)}`;
  return fold(
    "asked-remove",
    "screen.shell.asked-remove",
    form(
      whyItGoes(here, of),
      act(ASKED_OPS.expungeAskedWords, {
        reason: "none",
        args: (given) => {
          const ground = groundIn(here, of, given);
          return "missing" in ground ? ground : { item, ground };
        },
        then: ({ written: { run, others } }) =>
          here.remember({
            askedWork: { ...here.memory.askedWork, ground: null, gone: { says, run, others: others.map(String) } },
          }),
      }),
    ),
  );
}
/** That it was removed, and where a copy of it stands yet: in the assistant's work for the reader, which they remove too,
 *  or in that of others, each of whom alone can. That others may hold one is said every time, since who does is told only
 *  as far as the reader may know of them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function removed(here: AskedView, gone: NonNullable<AskedMemory["gone"]>): View {
  const { run, others } = gone;
  const of = "asked-copy";
  return layout(
    "box",
    layout("note", said("screen.shell.asked-gone")),
    run === null
      ? null
      : form(
          layout("small", said("screen.shell.asked-copy")),
          whyItGoes(here, of),
          layout("small", said("screen.intake.reason-stays")),
          act(ASKED_OPS.expungeFromAssistant, {
            reason: "asked",
            args: (given) => {
              const ground = groundIn(here, of, given);
              return "missing" in ground ? ground : { what: { run }, ground, reason: given.reason };
            },
            then: () =>
              here.remember({
                askedWork: { ...here.memory.askedWork, ground: null, gone: { ...gone, run: null } },
              }),
          }),
        ),
    layout("small", said("screen.shell.asked-copy-others")),
    others.length === 0
      ? null
      : layout("small", said({ key: "screen.shell.asked-copies", values: { members: others.join(", ") } })),
  );
}

// ---- the whole ----

function requestRow(here: AskedView, one: AskedShown, me: string): View {
  const { item, at, words, run, mayStart, mayTake, mayPassOn, mayLetGo } = one;
  const isTheirs = one.with === me;
  const isWorked = run?.stands === "works";
  const how = stands(one);
  const args = () => ({ item });
  const acts = [
    // While the assistant is at work there is nothing for whoever has it to do.
    isTheirs && !isWorked
      ? act(ASKED_OPS.markItemsDone, { names: () => whatAsked(one, me), args: () => ({ items: [item] }) })
      : null,
    mayStart ? act(ASKED_OPS.startAssistantOn, { tone: "quiet", names: called, args }) : null,
    // What the reader has already they only keep from the others.
    mayTake
      ? act(ASKED_OPS.takeAsked, {
          ...(isTheirs && { label: "screen.queue.keep-mine", tone: "quiet" }),
          names: called,
          args,
        })
      : null,
    mayLetGo ? act(ASKED_OPS.letGoAsked, { tone: "quiet", names: called, args }) : null,
    run === null ? null : openAssistant(caseOf(one)),
  ].filter((each) => each !== null);
  return row({
    key: item,
    mark: withIcon("queue"),
    words: whatAsked(one, me),
    beneath: [moment(at), whose(one, me)],
    says: [
      words === null ? null : written(words),
      how === null ? null : layout("small", how),
      acts.length === 0 ? null : layout("acts", ...acts),
      mayPassOn ? passing(here, one) : null,
      one.by === me ? removing(here, one) : null,
    ],
  });
}
/** The question or project it is under, by whose page the assistant's panel shows the work it has. */
const caseOf = ({ case: under }: AskedShown): { readonly kind: string; readonly id: string } | null =>
  under === null || under === "installation" ? null : { kind: under.kind, id: String(under.id) };

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:8q441g — Work a member asks for stands in the queue of whoever has it until they mark it done
export const askedHere: typeof C.askedHere = (view, shows) => {
  const { me } = view;
  const { gone: went } = view.memory.askedWork;
  if (me === null) return null;
  const isShown = (says: string): boolean =>
    "but" in shows ? !shows.but.some((one) => one === says) : shows.some((one) => one === says);
  const gone = went !== null && isShown(went.says) ? removed(view, went) : null;
  const reading = (view.readings.askedWork ?? { is: "waiting" }) as Reading<AskedRead>;
  if (reading.is === "waiting") return gone;
  // What stands apart from every button would only say again that it couldn't be read.
  if (reading.is !== "read")
    return "but" in shows
      ? gone
      : together(
          gone,
          state(reading, () => null),
        );
  const all = reading.value.given.asked.filter(({ says }) => isShown(says));
  if (all.length === 0) return gone;
  return together(gone, layout("sheet", ...all.map((one) => requestRow(view, one, me.member))));
};
