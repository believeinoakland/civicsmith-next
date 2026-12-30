// What was set aside in a project: every suggestion made in it, or on a question it draws on, that a member set aside, by
// its kind, to look back at. It is asked for as it opens, and nothing of it is kept.

import {
  type Address,
  type Ask,
  called,
  each,
  heading,
  layout,
  link,
  loading,
  look,
  type Reading,
  refusal,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  setAside as setAsideList,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type AskedBy, KINDS, type Kind, type KindShown } from "./aside-kinds.ts";
import { isUnread } from "./dashboard-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, joined, pageAt, space, type Turned, turning } from "./parts.ts";
import { type Beside, isClosedTo, projectOf } from "./project-seen.ts";

/** The questions of one page: with the project itself, as many ids as a read takes. */
const QUESTIONS = 199;

type Reads = {
  readonly standing: Answer<"projectStanding">;
  /** The questions it draws on, and what each kind asked for them answered, in the order of the table. */
  readonly kinds: Beside<Answer<"stances">, unknown>;
};
type Memory = {
  readonly questionsOn: Turned;
  /** Where each kind was turned to. */
  readonly turned: Readonly<Record<string, Turned>>;
};
type AsideView = ScreenView<Reads, Memory>;

/** The kinds asked of one page of questions, each with what it is asked by. */
const kindsOf = (address: Address, { questionsOn, turned }: Memory, { items }: Answer<"stances">) =>
  KINDS.map((kind) => {
    const by: AskedBy = {
      project: projectOf(address),
      isFirst: questionsOn.length === 0,
      questions: new Map(items.map(({ question, words }) => [String(question), words])),
      turned: turned[kind.id] ?? [],
    };
    return { kind, by };
  }).filter(({ kind, by }) => kind.isAsked(by));

const asks = (address: Address, memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
  standing: look(OPS.projectStanding, { project: projectOf(address) }),
  kinds: each(
    look(OPS.stances, {
      project: projectOf(address),
      states: null,
      after: pageAt(memory.questionsOn),
      limit: QUESTIONS,
    }),
    (questions) => kindsOf(address, memory, questions).map(({ kind, by }) => kind.ask(by)),
  ),
});

type Part = {
  readonly kind: Kind;
  readonly by: AskedBy;
  readonly reading: Reading<unknown>;
  readonly shown: KindShown | null;
};
const isPartUnread = ({ reading, shown }: Part): boolean => isUnread(reading) || shown?.isUnread === true;
const isPartWaiting = ({ reading, shown }: Part): boolean => reading.is === "waiting" || shown?.isWaiting === true;

/** Those of one kind under its heading, or nothing where it has none; with how many they are where all of them came. */
// canon:m3nb22 — A count is a disclosure
function kindShown({ memory, remember }: AsideView, part: Part, areAllQuestions: boolean): View | null {
  const { kind, by, shown } = part;
  const { rows, next } = shown ?? { rows: [], next: null };
  if (rows.length === 0 && next === null && by.turned.length === 0) return null;
  const isWhole =
    areAllQuestions &&
    kind.note === undefined &&
    next === null &&
    by.turned.length === 0 &&
    !isPartUnread(part) &&
    !isPartWaiting(part);
  const open = rows.filter(({ taken }) => taken === undefined);
  const wayless = open.filter(({ to }) => to === null).length;
  const notes = [
    kind.note === undefined || rows.length === 0 ? null : kind.note,
    wayless === 0
      ? null
      : wayless === open.length
        ? ("screen.project-aside.no-page" as const)
        : ("screen.project-aside.no-page-some" as const),
    next === null ? null : ("screen.shell.aside-more" as const),
  ].flatMap((one) => (one === null ? [] : [layout("small", said(one))]));
  const ways = turning(kind.id, by.turned, next, (to) => remember({ turned: { ...memory.turned, [kind.id]: to } }));
  return setAsideList(
    kind.id,
    rows.map(({ to, ...one }) => ({
      ...one,
      ...(to !== null && { act: layout("links", link(to, said("screen.project-aside.open-there"))) }),
    })),
    {
      heading:
        isWhole && open.length > 0
          ? { key: "screen.project-aside.kind-count", values: { kind: { key: kind.heading }, count: open.length } }
          : kind.heading,
      rest: notes.length === 0 && ways === null ? null : layout("stack", ...notes, ways),
    },
  );
}

/** Every kind; which of them couldn't be read, and which aren't listed yet; and, once all were read whole and hold
 *  nothing, that. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function all(view: AsideView, { given, each: read }: Reads["kinds"]): View {
  const { address, memory, remember } = view;
  const { questionsOn } = memory;
  const areAllQuestions = given.next === null && questionsOn.length === 0;
  const parts = kindsOf(address, memory, given).map(({ kind, by }, at): Part => {
    const reading = read[at] ?? { is: "waiting" };
    return { kind, by, reading, shown: reading.is === "read" ? kind.shown(reading.value, by) : null };
  });
  const drawn = parts.flatMap((part) => kindShown(view, part, areAllQuestions) ?? []);
  const unread = parts.filter(isPartUnread);
  const isWaiting = parts.some(isPartWaiting);
  return together(
    unread.length === 0
      ? null
      : layout(
          "note",
          said("screen.project-aside.unread"),
          space,
          joined(unread.map(({ kind }) => said(kind.heading))),
        ),
    // canon:12mkqr — Suggestions set aside in a project
    layout("small", said("screen.project-aside.not-listed")),
    ...drawn,
    isWaiting
      ? loading
      : drawn.length > 0 || unread.length > 0
        ? null
        : layout("note", said(areAllQuestions ? "screen.project-aside.none" : "screen.project-aside.none-here")),
    areAllQuestions
      ? null
      : layout(
          "stack",
          layout("small", said("screen.project-aside.more-questions")),
          turning("questions", questionsOn, given.next, (to) => remember({ questionsOn: to, turned: {} })),
        ),
  );
}

function top({ address, readings: { standing } }: AsideView): View {
  const name = standing.is === "read" ? called(standing.value.name) : null;
  return heading(
    "screen.project-aside.purpose",
    "screen.project-aside.title",
    layout(
      "stack",
      together(said("screen.project-aside.purpose"), space, said("screen.project-aside.counts-nothing")),
      layout(
        "links",
        link(
          screenAddress(AT.project, { subject: projectOf(address) }),
          name ?? said("screen.project-dashboard.to-project"),
        ),
      ),
    ),
  );
}

// canon:12mkqr — Suggestions set aside in a project
export const setAside: Screen<Reads, Memory> = {
  id: "project-aside",
  at: AT.aside,
  frame: "working",
  title: "screen.project-aside.title",
  place: "projects",
  memory: { questionsOn: [], turned: {} },
  asks,
  draw: (view) => {
    const { kinds } = view.readings;
    if (isClosedTo(kinds))
      return together(
        top(view),
        kinds.refusal.code === "project_absent"
          ? layout("note", said("screen.bias.no-project"))
          : refusal({ refusal: kinds.refusal, op: kinds.op }),
      );
    return together(
      top(view),
      state(kinds, (read) => all(view, read)),
    );
  },
};
