// What the reader asked the assistant and what it came to: each piece of work with where it stands, what it understood,
// its answer once Civicsmith's check let it through, what it proposed and where that is held, where it looked and what it
// cost. What a teammate asked is shown without what was said.

import { actWords, type CodeIn, codeWord, say, type WordKey } from "@civicsmith/edge-words";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import type { ASSISTANT_LIMITS, WrongBecause } from "@civicsmith/slice-assistant";
import {
  act,
  called,
  day,
  facts,
  field,
  figure,
  fold,
  identifier,
  layout,
  link,
  linkBeside,
  list,
  machineWork,
  message,
  moment,
  type Phrase,
  paragraph,
  quiet,
  type Reading,
  row,
  said,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  toKeep,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { MemberPick } from "./adjusted.ts";
import { documentCalled, isOver, itemOf, kindOf, type Names, named, type OverAsked } from "./beside.ts";
import {
  type Asked,
  type AskedOf,
  type Followed,
  type Held,
  isWhole,
  KEPT_DAYS,
  type Kept,
  mayWait,
  type Progress,
  type Shown,
} from "./keeper.ts";
import { leftAs } from "./left-as.ts";
import { type Answer, OPS } from "./ops.ts";
import { aiNamed, type Known, line, listing, ownerNamed, sentences, space, totalsSaid } from "./parts.ts";
import { changedShown, pickingOf } from "./picks.ts";
import { asRead, namedAlone, papersShown, saidWithNext, searchedShown } from "./searched.ts";
import { type StatedRead, statedShown } from "./stated.ts";
import { accountNamed, endedRefused, stopCalled, type Ways, waitShown } from "./stopped.ts";

type Result = NonNullable<Progress["result"]>;
type Sentence = Extract<Result, { readonly is: "answer" }>["sentences"][number];
type State = Progress["state"];
type Searched = Progress["searches"][number];

/** The assistant's words: they are nobody's, so not in the face of what people wrote. */
// canon:sbqqjh — A serif for words people wrote, a sans for Civicsmith's words, a monospaced face only for identifiers a machine checks
export const spoken = called;

// ---- the turns ----

/** One turn of the conversation: a piece of the reader's own work, what was asked of it, how it stands, and what it came
 *  to as far as it is held here. */
export type Turn = {
  readonly key: string;
  readonly shown: Shown;
  readonly asked: AskedOf;
  /** Whether what was asked is what an earlier turn here asked already, which came to nothing (`isAskedAgain`). */
  readonly isAgain: boolean;
  readonly state: State | null;
  readonly came: Kept["came"] | null;
  readonly counts: Pick<Progress, "looks" | "pages" | "proposals"> | null;
  readonly mark: string | null;
  /** What was read of how far it is; `null` for what this device keeps. */
  readonly progress: Followed["progress"] | null;
  /** Whether it is known what this device keeps of it, or that it keeps nothing: it is; it is still being read for the
   *  first time; or it can't be read, or wasn't since the work ended. */
  readonly device: DeviceRead;
  /** Until when this device keeps it, in milliseconds; or why it doesn't. */
  readonly kept: number | null;
  readonly notKept: Followed["notKept"];
  /** What the reader changed of its answer, and whether their last change couldn't be kept. */
  readonly picks: readonly MemberPick[];
  readonly isNotPicked: boolean;
};

type DeviceRead = "read" | "waiting" | "unreadable";

const DAY = 86_400_000;
/** An answer the device keeps is whole, though the work it is of may go on, as one that reads for a standing question
 *  does: how that stands is told by the work itself, where it is followed. */
const ofKept = ({ mark, shown, asked, came, at, picks = [] }: Kept): Turn => ({
  key: keyOf(shown.run, mark, came.news),
  shown,
  asked,
  isAgain: false,
  state: shown.own?.state.state === "ended" ? shown.own.state : null,
  came,
  counts: null,
  mark,
  progress: null,
  device: "read",
  kept: at + KEPT_DAYS * DAY,
  notKept: null,
  picks,
  isNotPicked: false,
});
/** What names a turn, the same before its answer is kept and after, so that what is open in it stays open: its run, with
 *  the mark only where one run gives several answers. */
const keyOf = (run: string, mark: string | null, news: string | null): string =>
  mark === null || news === null ? run : `${run} ${mark}`;
/** One whose answer the device keeps already is shown without it, since that is a turn by itself. */
function ofFollowed({ shown, asked, progress, notKept }: Followed, device: DeviceRead, isHeld = false): Turn {
  const read = progress.is === "read" ? progress.value : null;
  const answer = isHeld ? null : read;
  return {
    key: keyOf(shown.run, answer?.mark ?? null, answer?.news ?? null),
    shown,
    asked,
    isAgain: false,
    state: read?.state ?? shown.own?.state ?? null,
    came: answer,
    counts: read,
    mark: answer?.mark ?? null,
    progress,
    device,
    kept: null,
    notKept,
    picks: [],
    isNotPicked: false,
  };
}
export const ofListed = (shown: Shown, device: DeviceRead): Turn =>
  ofFollowed({ shown, asked: shown.own?.asked ?? null, progress: { is: "waiting" }, notKept: null }, device);

/** Which of the answers of one piece of work is the newer: one this device has no room for, then those it keeps, the last
 *  taken over first, then the work itself as it goes on. */
const answeredAt = ({ kept, mark }: Turn): number =>
  kept ?? (mark === null ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY);

/** All of the reader's turns, the newest first: those their device keeps, those under way, and those of whose words
 *  neither this device nor the team's copy has any more. */
export function turnsOf(
  { kept, readAt, isUnreadable, followed, picks, notPicked }: Held,
  listed: readonly Shown[],
): readonly Turn[] {
  const mine = kept ?? [];
  const device = kept !== null && readAt !== null ? "read" : isUnreadable ? "unreadable" : "waiting";
  const isKept = (run: string): boolean => mine.some(({ shown }) => shown.run === run);
  const marks = new Set<string | null>(mine.map(({ mark }) => mark));
  const isHeld = ({ progress }: Followed): boolean => progress.is === "read" && marks.has(progress.value.mark);
  const whole = new Set(mine.filter(isWhole).map(({ shown }) => String(shown.run)));
  const goesOn = Object.values(followed).filter(
    (one) =>
      !whole.has(one.shown.run) &&
      (!isKept(one.shown.run) ||
        one.progress.is !== "read" ||
        (one.progress.value.mark !== null && !isHeld(one)) ||
        !isOverWith(one.progress.value.state)),
  );
  const rest = listed.filter(({ run, own }) => own !== null && followed[run] === undefined && !isKept(run));
  const all = [
    ...mine.map(ofKept),
    ...goesOn.map((one) => ofFollowed(one, device, isHeld(one))),
    // Another tab may have kept it since, where it ended only after this one read the device.
    ...rest.map((one) =>
      ofListed(
        one,
        device === "read" && one.state.state === "ended" && Date.parse(one.state.at) > (readAt ?? 0)
          ? "unreadable"
          : device,
      ),
    ),
  ].toSorted((one, other) => {
    const opened = other.shown.opened.localeCompare(one.shown.opened);
    const [first, second] = [answeredAt(one), answeredAt(other)];
    return opened !== 0 ? opened : first === second ? 0 : first > second ? -1 : 1;
  });
  return all.map((turn) => ({
    ...turn,
    isAgain: isAskedAgain(turn.asked, all),
    // Where the device keeps the answer, they stand with it there.
    picks: turn.kept === null && turn.mark !== null ? (picks[turn.mark] ?? []) : turn.picks,
    isNotPicked: turn.mark !== null && turn.mark === notPicked,
  }));
}
const isOverWith = ({ state: stands }: State): boolean => stands === "ended";
/** Whether a piece of work is still to come to its end. */
export const goesOn = ({ state: stands }: Turn): boolean => stands !== null && !isOverWith(stands);

/** The sentences shown under an answer, which are none of it. */
const besideThem = (searched: Extract<Result, { readonly is: "answer" }>["searched"]): readonly Sentence[] =>
  searched === undefined || "withheld" in searched ? [] : searched.also.flatMap(({ sentences: all }) => all);
/** The documents that a turn names, and the question it is over: what their names are asked for. */
export const namesIn = ({ shown, asked, came }: Turn): readonly string[] => {
  const result = came?.result ?? null;
  const spoken: readonly Sentence[] =
    result === null
      ? []
      : result.is === "answer" || result.is === "note"
        ? [...result.sentences, ...(result.is === "answer" ? besideThem(result.searched) : [])]
        : result.is === "draft"
          ? result.framings.map(({ rests }): Sentence => ({ words: "", says: "joins", rests }))
          : [];
  return [
    itemOf(shown.over),
    ...(asked === null ? [] : [askedAbout(asked)]),
    ...spoken.flatMap(({ rests }) =>
      rests.map((one) => (one.on === "words" ? one.document : one.on === "held" ? one.id : null)),
    ),
    ...shown.made.flatMap(({ as }) => (as === null || typeof as === "string" ? [] : [madeAt(as)])),
  ].filter((id) => id !== null);
};

// ---- what was said before, as it is given back ----

type SaidBefore = Extract<Asked["asked"], { readonly is: "ask" }>["before"][number];
/** The most characters of a conversation given back, and of one text typed; and the most quotes that go with a turn of it. */
export const MOST = { before: 200_000, words: 20_000, quotes: 20 } as const satisfies Pick<
  typeof ASSISTANT_LIMITS,
  "before" | "words" | "quotes"
>;

/** What the assistant said in a turn, as plain words, blank where it said nothing: an answer as its reader left it, and where no
 *  sentence of the papers stands as one, that. */
function wordsOf(result: Result | null, picks: readonly MemberPick[]): string {
  switch (result?.is) {
    case "answer": {
      const { sentences: all, searched, asksBack } = asRead(leftAs(result, picks));
      if (searched !== undefined && all.length === 0)
        return [say("screen.assistant.said-none"), asksBack ?? ""].filter(Boolean).join(" ");
      return [...saidWithNext(all, searched ?? { notes: [] }), asksBack ?? ""].filter(Boolean).join(" ");
    }
    case "note":
      return result.sentences.map(({ words }) => words).join(" ");
    case "draft":
      return result.framings.map(({ words }) => words).join("\n\n");
    // A question whose own words were withheld was asked in the interview's, and an answer to it needs them.
    case "interview":
      return result.next === null ? "" : (result.next.words ?? say(codeWord("project-journal", result.next.to)));
    default:
      return "";
  }
}
/** The papers' words that an answer rests on, each once: by them the program finds again what the next question may lean on. Where
 *  several papers have a sentence, the first of each sentence comes before the others, in the order shown, since only so many go along. */
function quotesOf(result: Result | null, picks: readonly MemberPick[]): NonNullable<SaidBefore["quotes"]> {
  if (result?.is !== "answer") return [];
  const quoted = asRead(leftAs(result, picks)).sentences.map(({ rests }) =>
    rests.flatMap((one) => (one.on === "words" ? [{ document: String(one.document), quote: one.quote }] : [])),
  );
  const all = [...quoted.flatMap((one) => one.slice(0, 1)), ...quoted.flatMap((one) => one.slice(1))];
  return [...new Map(all.map((one) => [JSON.stringify(one), one])).values()].slice(0, MOST.quotes);
}
/** What the reader wrote as they asked. In the interview that is what they answered, which stands as the last thing said
 *  before the next question was asked for. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
function wordsAsked(asked: AskedOf): string {
  if (asked?.is === "interview") {
    const last = asked.before.at(-1);
    return last?.by === "member" ? last.words : "";
  }
  return asked !== null && "words" in asked && asked.words !== null ? asked.words : "";
}
/** Whether what is asked in the interview ends in what was answered in a turn here already, whose work then brought no
 *  question, which only the mark it ended with shows, since one that another device took leaves none here: the interview goes on from there, and what was answered was said once. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function isAskedAgain(asked: AskedOf, turns: readonly Turn[]): boolean {
  const last = asked?.is === "interview" ? asked.before.at(-1) : undefined;
  if (last?.by !== "member") return false;
  const before = turns.find(({ shown }) => String(shown.run) === last.run);
  return (
    before?.asked?.is === "interview" &&
    before.mark !== null &&
    wordsAsked(before.asked) === last.words &&
    before.came?.result?.is !== "interview"
  );
}
/** The turns of the interview that is under way over a thing, the newest first: all since one was last told to its end. */
export function interviewed(turns: readonly Turn[]): readonly Turn[] {
  const all = turns.filter(({ asked }) => asked?.is === "interview");
  const told = all.findIndex(({ came }) => came?.result?.is === "interview" && came.result.next === null);
  return told === -1 ? all : all.slice(0, told);
}

/** What was said over the same thing, the oldest first, and how many of the oldest turns are left out since no more than
 *  so much may be given back, each thing said being one. `room` is how much may be. The quotes of an answer go along
 *  with the newest turn alone: where that one has none, or nothing of it is left here, no earlier one passes for it. Of one that
 *  asked the papers they go along though there are none, which says that no sentence of theirs stands as its answer. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function saidBefore(
  turns: readonly Turn[],
  over: OverAsked,
  room: number = MOST.before,
): { readonly before: readonly SaidBefore[]; readonly cut: number } {
  const all = turns
    .filter(({ shown }) => isOver(shown.over, over))
    .map(({ shown: { run }, asked, isAgain, came, picks }, nth): readonly SaidBefore[] => {
      const result = came?.result ?? null;
      const quotes = nth === 0 ? quotesOf(result, picks) : [];
      const isOfPapers = nth === 0 && result?.is === "answer" && result.searched !== undefined;
      return [
        { by: "member" as const, words: isAgain ? "" : wordsAsked(asked), run },
        {
          ...{ by: "assistant" as const, words: wordsOf(result, picks), run },
          ...(quotes.length === 0 && !isOfPapers ? {} : { quotes }),
        },
      ].filter(({ words }) => words !== "");
    })
    .filter((said) => said.length > 0);
  let left = room;
  const tooLong = all.findIndex((said) => {
    left -= said
      .flatMap(({ words, quotes = [] }) => [words, ...quotes.flatMap(({ document, quote }) => [document, quote])])
      .reduce((sum, words) => sum + words.length, 0);
    return left < 0;
  });
  const fits = tooLong === -1 ? all.length : tooLong;
  return { before: all.slice(0, fits).toReversed().flat(), cut: all.slice(fits).flat().length };
}

// ---- drawing a turn ----

export type Speaking = {
  readonly known: Known;
  readonly names: Names;
  /** Whose log of looks is open, and what was read of it. */
  readonly log: {
    readonly run: string | null;
    readonly read: Reading<Answer<"runLog">>;
    readonly open: (run: string) => View;
  };
  /** The search engines there are, and which serves the reader. */
  readonly searching: Reading<Answer<"searchSettings">>;
  /** What Civicsmith states, now, of each determination that an answer names. */
  readonly stated: StatedRead;
  /** What the reader may do where the work can't go on. */
  readonly ways: Ways;
};

/** What was asked for, where it is of a thing: that thing. */
export const askedAbout = (asked: NonNullable<AskedOf>): string | null => {
  switch (asked.is) {
    case "read":
    case "note":
      return asked.document;
    case "explain":
      return asked.what;
    case "suggest":
      return asked.about;
    default:
      return null;
  }
};
/** What the reader asked, in their own words where they wrote some and those don't stand in an earlier turn. */
export function askedShown(asked: AskedOf, { names, known }: Pick<Speaking, "names" | "known">, isAgain = false): View {
  if (asked === null) return said("screen.assistant.asked-gone");
  const words = isAgain ? "" : wordsAsked(asked);
  const about = askedAbout(asked);
  const what = said(codeWord("run-kinds.asked-for.is", asked.is));
  if (asked.is === "ask" && words !== "") return written(words);
  return line(what, about === null ? null : named(about, names, known), words === "" ? null : written(words));
}

/** The same of a turn; `null` where it isn't known and the device, which may have it, wasn't read: nothing says then that it
 *  is gone. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const askedOf = ({ asked, device, isAgain }: Turn, at: Speaking): View | null =>
  asked === null && device !== "read" ? null : askedShown(asked, at, isAgain);

/** What a piece of work is over, by its name. */
export function overNamed(over: OverAsked | Shown["over"], { names, known }: Pick<Speaking, "names" | "known">): View {
  const home = itemOf(over);
  return home === null ? link("/", said("screen.assistant.over-record")) : named(home, names, known);
}

/** Whose request something was done at. */
// canon:jyarfw — The assistant panel
const byMember = (member: Shown["for"]): View =>
  member === null
    ? said("screen.assistant.for-the-team")
    : said({ key: "screen.assistant.at-request", values: { member } });

/** One turn, whole. */
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
export function turnShown(turn: Turn, at: Speaking): View {
  const { shown, asked, state: stands, came } = turn;
  const wasAsked = askedOf(turn, at);
  return layout(
    "stack",
    wasAsked === null ? null : message(wasAsked),
    came?.understood == null
      ? null
      : layout("small", strong(said("screen.assistant.understood")), space, spoken(came.understood)),
    stands === null || stands.state === "ended" ? null : underWay(turn, stands, at),
    stands?.state === "ended" ? endShown(stands.end) : null,
    stands?.state === "ended" && stands.end.why === "refused" ? endedRefused(stands.end, at.ways) : null,
    stands?.state === "ended" && stands.end.why === "declined" ? declinedShown(asked) : null,
    came?.result == null
      ? goesOn(turn) && turn.mark === null
        ? null
        : answerMissing(turn)
      : resultShown(came.result, turn, at),
    statedShown(turn, at.stated, at.known),
    madeShown(shown, at, asked === null ? null : askedAbout(asked)),
    came === null ? null : lookedShown(turn, at),
    boundsShown(turn),
    costShown(shown, at),
    came?.result == null ? null : judging(turn, came.result),
    keptShown(turn),
  );
}

/** How far a piece of work is: its step in words, what it has looked at, and stopping it. */
export function underWay(
  { shown, asked, counts }: Turn,
  stands: Exclude<State, { readonly state: "ended" }>,
  { ways }: Speaking,
): View {
  const { run, over } = shown;
  const label = stands.state === "waiting" ? stopCalled(stands.wait) : null;
  const stop = act(OPS.stopRun, {
    key: run,
    ...(label === null ? { tone: "quiet" } : { label }),
    reason: "none",
    args: () => ({ run }),
    then: () => void ways.keeper?.follow(run),
  });
  const counted = counts === null ? null : layout("small", countsShown(counts));
  if (stands.state !== "waiting")
    return layout(
      "stack",
      paragraph(
        stands.state === "working"
          ? withIcon("machine", strong(said(codeWord("agent", stands.step))))
          : withIcon("clock", said(codeWord("assistant", stands.state))),
      ),
      counted,
      layout("acts", stop),
    );
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  const estimate = (): void => {
    if (asked === null) return;
    const what = { over: { kind: over.kind, item: itemOf(over) }, asked, bounds: null, remakes: null, agreed: [] };
    void ways.keeper?.quote(what, 0, run);
  };
  return layout("stack", waitShown(stands, shown, ways, estimate, stop), counted);
}
const countsShown = ({ looks, pages, proposals }: Pick<Progress, "looks" | "pages" | "proposals">): View =>
  said({ key: "screen.assistant.so-far", values: { looks, pages, proposals } });

/** Why a piece of work ended, where that is more than that it did what it was asked. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
function endShown(
  end: Extract<State, { readonly state: "ended" }>["end"] | Extract<Shown["state"], { readonly state: "ended" }>["end"],
): View | null {
  if (end.why === "finished") return null;
  return paragraph(
    withIcon("hold", strong(said(codeWord("assistant.run-end.why", end.why)))),
    ...(end.why === "bound" && end.bound !== null ? [called(": "), said(codeWord("agent", end.bound))] : []),
    ...(end.why === "bound"
      ? [called(". "), said("screen.assistant.bound-at"), space, said(codeWord("agent", end.at)), called(".")]
      : []),
  );
}

/** What that an AI declined says of what was asked, which is nothing; and what may be done. Other words are advised only to
 *  whoever wrote some. */
// canon:7h7gk4 — When the AI can't go on
function declinedShown(asked: AskedOf): View {
  const wrote = asked?.is === "draft" ? `${asked.typed}${asked.wants ?? ""}` : wordsAsked(asked);
  return layout(
    "small",
    said("screen.assistant.declined"),
    space,
    said(wrote.trim() === "" ? "screen.assistant.declined-next" : "screen.assistant.declined-words"),
  );
}

/** What bounds a piece of work, in the order it is told in. */
export const BOUNDS = [
  "minutes",
  "passes",
  "calls",
  "tokens",
  "sent",
  "looks",
  "pages",
  "web",
  "captures",
  "proposals",
] as const satisfies readonly (keyof NonNullable<Shown["own"]>["bounds"])[];
/** What the reader's own work was allowed of each thing, and has taken. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
const boundsShown = ({ key, shown: { own } }: Turn): View | null =>
  own === null
    ? null
    : fold(
        `bounds-${key}`,
        "screen.assistant.bounds",
        facts(
          BOUNDS.map((bound) => {
            const { consumed, allowed } = own.bounds[bound];
            return [
              codeWord("agent", bound),
              said({ key: "screen.assistant.bound-used", values: { consumed, allowed } }),
            ] as const;
          }),
        ),
      );

/** The ends by which work surely gave an answer. By any other it may have given one or none, which only its answer, or
 *  the mark that stands in its place, tells: a standing question that was closed is stopped, and answered many times. */
const ANSWERED: ReadonlySet<string> = new Set(["finished", "nothing_new"] satisfies Ended["end"]["why"][]);
type Ended = Extract<State, { readonly state: "ended" }>;

/** Why the answer of work that ended isn't here: its record shows that it gave none; it is still to be read, or can't be;
 *  whether this device keeps it isn't known; or it is gone, and whether there was one may not be known either. `null` where
 *  not even what was asked is known, and the device is still being read. */
// canon:7z23py — Transcripts are internal notes, never in the record
function answerMissing({ mark, progress, shown, asked, state: stands, device }: Turn): View | null {
  const small = (words: Phrase): View => layout("small", said(words));
  // What was given comes with its mark, whatever it came to, and what the device keeps has one too.
  if (mark !== null) return small("screen.assistant.answer-none");
  const { own } = shown;
  if (progress !== null && progress.is !== "read" && (own?.asked != null || own?.forgottenAt != null || mayWait(shown)))
    return progress.is === "waiting"
      ? small("screen.assistant.answer-unread")
      : state(progress, () => [] as readonly View[]);
  if (device === "waiting" && asked === null) return null;
  if (device !== "read") return small("screen.assistant.answer-device-unread");
  return small(
    stands?.state === "ended" && ANSWERED.has(stands.end.why)
      ? "screen.assistant.answer-gone"
      : "screen.assistant.answer-untold",
  );
}

// ---- what it came to ----

/** Where in its paper something stands, as its reader writes that. */
function addressSaid(address: string): View | null {
  const [, page] = /^page (\d+)$/.exec(address) ?? [];
  if (page !== undefined) return said({ key: "screen.document.page", values: { page: Number(page) } });
  return address === "" ? null : called(address);
}
type Days = AnswerSearched["days"];
/** What a sentence rests on: each thing by its name, with the words quoted on its card, its page, and its paper's day where one is
 *  told, by the kind of date that gives it, since a meeting's is none of the paper's own, and beside that paper where several have
 *  the words; and where it was looked for, with whether it was found. Beneath one that found nothing stands always what it never counts, whether or not there is any. */
// canon:jyarfw — The assistant panel
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
function restsShown(rests: Sentence["rests"], { names, known }: Speaking, days: Days = []): View | null {
  const isOfOne = new Set(rests.map((one) => (one.on === "words" ? one.document : ""))).size === 1;
  const daysOf = (document: string): readonly View[] =>
    days
      .filter((one) => one.document === document)
      .map(({ kind, day: at }) => together(said(codeWord("time", kind)), called(": "), day(at)));
  const things = rests.flatMap((one) => {
    if (one.on === "held") return [named(one.id, names, known)];
    if (one.on === "look") return [];
    const name = documentCalled(one.document, names);
    const shown = name === null ? said("screen.document.a-document") : called(name);
    const paper = thing({ kind: "document", id: one.document, name: shown, card: [shown, written(one.quote)] });
    return [line(paper, addressSaid(one.address), ...(isOfOne ? [] : daysOf(one.document)))];
  });
  const [first] = rests;
  const dated = isOfOne && first?.on === "words" ? daysOf(first.document).map((one) => together(one, called("."))) : [];
  const looks = [true, false].flatMap((found) => {
    const levels = rests.flatMap((one) => (one.on === "look" && one.found === found ? [one.level] : []));
    if (levels.length === 0) return [];
    const came = said(codeWord("looks", found ? "present" : "looked_absent"));
    return [
      together(came, called(": "), listing(...levels.map((level) => said(codeWord("dimension", level)))), called(".")),
    ];
  });
  const isEmpty = rests.some((one) => one.on === "look" && !one.found);
  const uncounted = [codeWord("looks", "members_only_uncounted"), "screen.assistant.look-uncounted"] as const;
  if (things.length === 0 && looks.length === 0) return null;
  return layout(
    "small",
    things.length === 0 ? null : [said("screen.assistant.rests-on"), space, listing(...things), called(". ")],
    sentences(...dated, ...looks, ...(isEmpty ? uncounted.map((one) => said(one)) : [])),
  );
}
const spokenShown = (sentences: readonly Sentence[], at: Speaking, days: Days = []): readonly View[] =>
  sentences.map((one) => layout("stack", paragraph(spoken(one.words)), restsShown(one.rests, at, days)));

/** That something was left out, and why, each reason once; and of a verdict, where one is stated instead. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
const withheldShown = ({ withheld }: Result): View | null =>
  withheld.length === 0
    ? null
    : layout(
        "stack",
        paragraph(withIcon("withheld", strong(said("screen.assistant.left-out")))),
        list([...new Set(withheld)].map((why) => said(codeWord("answer-check", why)))),
        withheld.includes("verdict_given") ? layout("small", said("screen.assistant.verdict-says")) : null,
      );

/** What the assistant says or drafted, in the look of machine work, with what the check left out. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function resultShown(result: Result, turn: Turn, at: Speaking): View | null {
  const { withheld } = result;
  // Where all it said was left out, that is why nothing is established, and not that it found nothing.
  const none = undetermined(
    said(withheld.length > 0 ? "screen.assistant.all-left-out" : "screen.assistant.not-established"),
  );
  const body = bodyOf(result, turn, none, at);
  const suggests = result.suggests.map(({ address, why }) =>
    layout("stack", identifier(address), layout("small", said(codeWord("answer-check", why)))),
  );
  return layout(
    "stack",
    machineWork(
      byMember(turn.shown.for),
      body,
      withheldShown(result),
      result.is === "proposed"
        ? null
        : paragraph(tag("screen.assistant.checked", { as: "good", means: "screen.assistant.checked-means" })),
      turn.asked?.is === "objective" ? layout("small", said("screen.assistant.advisory")) : null,
    ),
    suggests.length === 0
      ? null
      : fold(`suggests-${turn.key}`, "screen.assistant.addresses", layout("stack", ...suggests)),
  );
}
/** What it came to, by what it was asked for; `none` says that it established nothing. */
function bodyOf(result: Result, turn: Turn, none: View, at: Speaking): View {
  const nothing = result.withheld.length > 0 ? none : said("screen.assistant.gave-nothing");
  switch (result.is) {
    case "answer": {
      // An answer that an AI wrote has nothing of it. And whoever may see less than the run read is told that something was left
      // out, and nothing more but what each sentence is that they still see.
      const { sentences: all, searched = { withheld: true, notes: [] } } = asRead(result);
      const { notes } = searched;
      const days = "withheld" in searched ? [] : searched.days;
      const named = namedAlone(all, notes);
      const shown = spokenShown(named, at, days);
      const picking = pickingOf(named, { searched }, turn, at.ways.keeper);
      const changing = picking && { picking, rests: named.map(({ rests }) => restsShown(rests, at, days)) };
      const papers = "withheld" in searched ? { ...searched, differ: [] } : searched;
      return layout(
        "stack",
        picking === null ? null : changedShown(picking, turn.isNotPicked),
        ...(shown.length === 0 ? [paragraph(none)] : papersShown(shown, all, papers, turn.key, changing)),
        "withheld" in searched ? null : searchedShown(searched, (also) => spokenShown(also, at, days), picking),
        result.legal ? layout("small", said("screen.assistant.legal")) : null,
        result.asksBack === null
          ? null
          : paragraph(strong(said("screen.assistant.asks-back")), space, spoken(result.asksBack)),
        offersShown(result.offers, at),
      );
    }
    case "note":
      return layout(
        "stack",
        paragraph(named(result.document, at.names, at.known)),
        ...(result.sentences.length === 0 ? [paragraph(none)] : spokenShown(result.sentences, at)),
      );
    case "draft":
      return result.framings.length === 0
        ? paragraph(nothing)
        : layout(
            "stack",
            ...result.framings.map(({ words, rests }) =>
              layout("stack", toKeep({ text: words }), restsShown(rests, at)),
            ),
          );
    case "interview":
      if (result.next !== null)
        return paragraph(
          result.next.words === null ? said(codeWord("project-journal", result.next.to)) : spoken(result.next.words),
        );
      return result.answers.length === 0
        ? paragraph(nothing)
        : layout(
            "stack",
            paragraph(strong(said("screen.assistant.interview-check"))),
            ...result.answers.map(({ to, words }) =>
              layout("stack", paragraph(strong(said(codeWord("project-journal", to)))), toKeep({ text: words })),
            ),
          );
    // What it proposed stands by itself, with where each is held.
    case "proposed":
      return paragraph(
        result.heldBack === null
          ? said("screen.assistant.held-back-unknown")
          : result.heldBack > 0
            ? withIcon(
                "withheld",
                strong(said({ key: "screen.assistant.held-back", values: { count: result.heldBack } })),
              )
            : said(turn.shown.made.length === 0 ? "screen.assistant.proposed-none" : "screen.assistant.held-back-none"),
      );
  }
}

/** The acts it names as what could be done next: each is said, with the way to the thing it is on, where the reader does
 *  it themselves. */
// canon:ajqk7f — The assistant panel docks and never floats
function offersShown(
  offers: Extract<Result, { readonly is: "answer" }>["offers"],
  { names, known }: Speaking,
): View | null {
  const all = offers.flatMap(({ act: name, on }) => {
    const words = actWords({ name });
    if (words === null) return [];
    const label = said(words.label);
    return [on === null || kindOf(on.id) === null ? label : line(label, named(on.id, names, known))];
  });
  return all.length === 0 ? null : layout("stack", paragraph(strong(said("screen.assistant.next"))), list(all));
}

// ---- what it proposed ----

type As = Exclude<Shown["made"][number]["as"], "not_known" | null>;
/** The thing that holds what was proposed, where the answer names one. */
const madeAt = (as: As): string | null => ("thing" in as ? as.thing : "within" in as ? as.within : null);

/** What no page takes up yet, or for a part alone, by the act that proposed it: what it is called, and what is said of it;
 *  `leads` where the page of what the work was over may show it. Whoever builds a page that takes one of these up takes
 *  it off here, and gives it its address in `KINDS` of `ui/projects` (aside-kinds.ts). */
const PAGELESS: Readonly<
  Record<string, { readonly kind: WordKey; readonly says: WordKey; readonly leads: boolean } | undefined>
> = {
  propose_to_time: { kind: "screen.project-aside.dates", says: "screen.assistant.no-page", leads: false },
  propose_to_obligations: { kind: "screen.project-aside.duties", says: "screen.assistant.no-page", leads: false },
  propose_to_organisations: { kind: "screen.project-aside.people", says: "screen.assistant.no-page", leads: false },
  propose_follow: { kind: "screen.project-aside.follows", says: "screen.assistant.no-page", leads: false },
  propose_standing: { kind: "screen.project-aside.standing", says: "screen.assistant.no-page", leads: false },
  propose_for_registers: { kind: "screen.project-aside.registers", says: "screen.assistant.no-page", leads: false },
  propose_guide: { kind: "screen.project-aside.guides", says: "screen.assistant.no-page", leads: false },
  propose_to_money: { kind: "screen.project-aside.figures", says: "screen.assistant.figures-says", leads: true },
  propose_to_office_acts: { kind: "screen.project-aside.offices", says: "screen.assistant.offices-says", leads: true },
  propose_step: { kind: "screen.project-aside.steps", says: "screen.assistant.steps-says", leads: true },
};

/** The act that marks a passage, which answers with the passage's address and no id of the record. */
const MARKS = "propose_citable";

/** What it proposed, by the act that holds each, with the way to where it is held, or that no page takes it up yet: what
 *  becomes of it is for a member to decide, and nothing here does. Passages that were marked have no name of their own: in
 *  their place stands the document that the work was asked `about`, whose page shows each with its words, or nothing. */
// canon:zjwnw1 — A request to the assistant is to find, to create or to act, each with its own ceremony
export function madeShown(
  { run, made, over }: Shown,
  { names, known }: Pick<Speaking, "names" | "known">,
  about: string | null = null,
): View | null {
  if (made.length === 0) return null;
  const by = [...new Set(made.map((one) => one.by))].map(
    (name) => [name, made.filter((one) => one.by === name)] as const,
  );
  const home = itemOf(over);
  const marked = about !== null && kindOf(about) === "document" ? [about] : [];
  return layout(
    "stack",
    paragraph(strong(said("screen.assistant.proposed")), space, quiet(said("screen.assistant.proposed-says"))),
    layout(
      "sheet",
      ...by.map(([name, all]) => {
        const pageless = PAGELESS[name];
        const at =
          name === MARKS
            ? marked
            : [...new Set(all.flatMap(({ as }) => (as === null || as === "not_known" ? [] : [madeAt(as) ?? home])))];
        const untold = all.filter(({ as }) => as === "not_known").length;
        return row({
          key: `${run}-${name}`,
          mark: withIcon("machine"),
          words: strong(said(pageless?.kind ?? actWords({ name })?.label ?? "screen.assistant.a-proposal")),
          end: figure(all.length),
          beneath:
            at.length === 0 || pageless?.leads === false
              ? null
              : listing(...at.flatMap((id) => (id === null ? [] : [named(id, names, known)]))),
          says:
            untold === 0 && pageless === undefined
              ? null
              : layout(
                  "stack",
                  pageless === undefined ? null : layout("small", said(pageless.says)),
                  untold === 0
                    ? null
                    : layout("small", said(codeWord("assistant", "not_known")), called(": "), figure(untold)),
                ),
        });
      }),
    ),
  );
}

// ---- where it looked, and what it cost ----

/** A search engine by its name; or by its code, where it is one that only an AI's own search uses. */
const engineNamed = ({ searching }: Speaking, engine: string): string =>
  (searching.is === "read" ? searching.value.engines.find((one) => one.engine === engine)?.name : undefined) ?? engine;
/** What made a search: an engine; or the AI by a search of its own, with the engine that used where its provider says. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function searchedBy(by: Searched["by"], at: Speaking): View {
  if (by.by === "engine") return called(engineNamed(at, by.engine));
  return together(
    called(aiNamed(at.known, by.ai)),
    called(", "),
    by.engine === null
      ? said("screen.assistant.engine-untold")
      : said({ key: "screen.assistant.engine-used", values: { name: engineNamed(at, by.engine) } }),
  );
}

/** What a member may do where a search brought nothing: when it may be asked again, another engine for the next, and
 *  making it themselves in their own browser, which nothing here opens for them. */
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function insteadShown({ others, askAgain, ownBrowser }: Searched, at: Speaking): View | null {
  if (others.length === 0 && askAgain === null && ownBrowser === null) return null;
  return layout(
    "stack",
    askAgain === null
      ? null
      : layout("small", said("screen.assistant.search-again"), space, moment(askAgain), called(".")),
    ownBrowser === null
      ? null
      : layout(
          "small",
          linkBeside(ownBrowser, said("screen.assistant.own-browser")),
          called(". "),
          said("screen.assistant.own-browser-means"),
          space,
          identifier(new URL(ownBrowser).host),
        ),
    others.length === 0 ? null : layout("small", said("screen.assistant.other-engines")),
    others.length === 0
      ? null
      : layout(
          "acts",
          ...others.map((engine) =>
            act(OPS.chooseSearch, {
              key: engine,
              label: { key: "screen.assistant.use-engine", values: { name: engineNamed(at, engine) } },
              reason: "none",
              args: () => ({ engine }),
            }),
          ),
        ),
  );
}

/** What it searched for on the open web, and where it looked in what the team holds. The log has its searches of
 *  the web, without their words, and its looks for what documents say of one person, body or place, and none by words in what
 *  the team holds: where it shows nothing, that is said, with what the work was over. */
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
function lookedShown({ key, shown: { run, over, did, own }, came }: Turn, at: Speaking): View {
  const tried = own?.tried ?? [];
  const searches = came?.searches ?? [];
  return fold(
    `looked-${key}`,
    "screen.assistant.looked",
    layout(
      "stack",
      layout("small", countsShown(did)),
      searches.length === 0
        ? null
        : subsection(
            "screen.assistant.searched",
            layout(
              "sheet",
              ...searches.map((one, index) =>
                row({
                  // The newest stands first, so a place is counted from the oldest.
                  key: `${key}-search-${searches.length - index}`,
                  words: one.words === null ? said("screen.assistant.search-gone") : written(one.words),
                  beneath: line(searchedBy(one.by, at), said(codeWord("run-web", one.came)), moment(one.at)),
                  says: insteadShown(one, at),
                }),
              ),
            ),
          ),
      tried.length === 0
        ? null
        : subsection(
            "screen.assistant.tried",
            list(tried.map(({ address, from }) => [identifier(address), quiet(called(" ← "), identifier(from))])),
          ),
      at.log.run === run
        ? state(
            at.log.read,
            ({ items, next }) => [
              layout(
                "sheet",
                ...items.map((one) =>
                  row({
                    key: one.id,
                    words: line(said(codeWord("dimension", one.level)), said(codeWord("looks", one.subject.kind))),
                    end: said(codeWord("looks", one.state)),
                    beneath: moment(one.at),
                  }),
                ),
              ),
              next === null ? null : layout("small", said("screen.assistant.looks-more")),
            ],
            {
              none: ({ items }) => items.length === 0,
              empty: layout("small", said("screen.assistant.looks-by-words"), space, overNamed(over, at)),
            },
          )
        : did.looks > 0 || did.web > 0
          ? layout("acts", at.log.open(run))
          : null,
    ),
  );
}

/** What it cost, by who paid, and each move to another account with why. Where no money is stated that is said. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function costShown({ own }: Shown, { known, ways }: Speaking): View | null {
  if (own === null || (own.cost.length === 0 && own.moves.length === 0)) return null;
  const moved = (id: string): View =>
    accountNamed(id, own.cost.find(({ account }) => String(account) === id)?.payer ?? null, ways);
  return layout(
    "stack",
    ...own.cost.map(({ payer, ai, totals }) =>
      layout(
        "small",
        withIcon(
          "money",
          strong(said(own.state.state === "ended" ? "screen.assistant.cost" : "screen.assistant.cost-so-far")),
        ),
        space,
        line(
          totalsSaid(totals, known.language),
          payer === null ? said("screen.assistant.payer-hidden") : ownerNamed(known, payer),
          called(aiNamed(known, ai)),
        ),
      ),
    ),
    ...own.moves.map(({ at, from, to, why }) =>
      layout(
        "small",
        withIcon(
          "changed",
          together(said("screen.assistant.moved"), space, moved(from), called(" → "), moved(to), called(".")),
        ),
        space,
        said(codeWord("ai-use.moved-from.why", why)),
        called(", "),
        moment(at),
      ),
    ),
  );
}

// ---- whether it was right ----

const CAUSES = [
  "misread",
  "wrong_rule",
  "not_in_force",
  "exception_missed",
  "held_after_all",
  "record_lacked",
  "other",
] as const satisfies readonly (WrongBecause & CodeIn<"assistant">)[];

/** Saying whether an answer was right. It stays folded: nobody is asked to. An answer of the papers' own sentences has none: what its
 *  reader changes of it is changed in it. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
function judging({ mark, shown: { run } }: Turn, result: Result): View | null {
  if (mark === null || result.is !== "answer" || result.searched !== undefined) return null;
  const name = `because-${mark}`;
  return fold(
    `judge-${mark}`,
    "screen.assistant.judge",
    layout(
      "stack",
      layout("small", said("screen.assistant.judge-says")),
      layout(
        "acts",
        act(OPS.judgeAnswer, {
          key: `right-${mark}`,
          label: "screen.assistant.was-right",
          reason: "none",
          args: () => ({ run, mark, right: true as const, because: null }),
        }),
      ),
      field({
        name,
        label: "screen.assistant.wrong-because",
        choices: "plain",
        takes: { one: CAUSES.map((value) => ({ value, words: said(codeWord("assistant", value)) })) },
      }),
      layout(
        "acts",
        act(OPS.judgeAnswer, {
          key: `wrong-${mark}`,
          label: "screen.assistant.was-wrong",
          reason: "none",
          args: ({ chosen }) => {
            const because = CAUSES.find((one) => one === chosen(name));
            return because === undefined
              ? { missing: "screen.assistant.because-needed" }
              : { run, mark, right: false as const, because };
          },
        }),
      ),
    ),
  );
}

/** How long the words are kept, and where. */
// canon:7z23py — Transcripts are internal notes, never in the record
function keptShown({ kept, notKept, shown }: Turn): View | null {
  if (kept !== null)
    return layout(
      "small",
      quiet(
        sentences(
          together(said("screen.assistant.kept-until"), space, moment(new Date(kept).toISOString()), called(".")),
          shown.over.kind === "project" ? said("screen.assistant.kept-project") : null,
        ),
      ),
    );
  if (notKept === null) return null;
  const gone = shown.own?.forgottenAt ?? null;
  return layout(
    "small",
    sentences(
      said(notKept === "shared" ? "screen.assistant.not-kept-shared" : "screen.assistant.not-kept-failed"),
      gone === null ? null : together(said("screen.assistant.gone-at"), space, moment(gone), called(".")),
    ),
  );
}

// ---- what teammates asked for ----

/** Work of the team's over the same thing: at whose request, what kind, where it stands and what it proposed; and never
 *  what was asked, answered or paid. `isMore` says that there is more than was read. */
// canon:jyarfw — The assistant panel
export const teamsShown = (all: readonly Shown[], isMore: boolean, at: Pick<Speaking, "names" | "known">): View =>
  layout(
    "stack",
    isMore ? layout("small", said("screen.assistant.others-more")) : null,
    ...all.map((shown) =>
      layout(
        "stack",
        layout(
          "sheet",
          row({
            key: shown.run,
            mark: withIcon("machine"),
            words: said(
              shown.for === null
                ? "screen.assistant.did-for-team"
                : { key: "screen.assistant.did-at-request", values: { member: shown.for } },
            ),
            end: said(codeWord("assistant", shown.state.state)),
            beneath: line(
              said(codeWord("ai-gate", shown.conditions.part)),
              moment(shown.opened),
              countsShown(shown.did),
            ),
            says: shown.state.state === "ended" ? endShown(shown.state.end) : null,
          }),
        ),
        madeShown(shown, at),
      ),
    ),
  );

/** The reader's work over something else, that goes on or has just ended, each with what it is over and the way there. */
export const elsewhereShown = (turns: readonly Turn[], at: Speaking): View =>
  layout(
    "stack",
    ...turns.map((turn) => {
      const wasAsked = askedOf(turn, at);
      return layout(
        "stack",
        paragraph(overNamed(turn.shown.over, at), ...(wasAsked === null ? [] : [called(" · "), wasAsked])),
        turn.state === null || turn.state.state === "ended"
          ? layout("small", withIcon("accepted", said("screen.assistant.ended-elsewhere")))
          : underWay(turn, turn.state, at),
      );
    }),
  );
/** For how long work that ended elsewhere is still told of. */
const JUST_ENDED = 3_600_000;
export const isTold = (turn: Turn, now: number): boolean =>
  goesOn(turn) || (turn.state?.state === "ended" && now - Date.parse(turn.state.at) < JUST_ENDED);
