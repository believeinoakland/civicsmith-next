// Asking the record. Without the assistant it is "Find and count": what each part of the record answers, with counts and
// how they were made; and what the member keeps asking, with what turned up.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Address,
  type Ask,
  act,
  called,
  day,
  each,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  look,
  moment,
  paragraph,
  press,
  type Reading,
  refreshed,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  tag,
  taken,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { notRead } from "./find-in-found.ts";
import { countIn, covered, hitsOf, isSearched, nothing, warned, widened } from "./find-results.ts";
import type { FoundNamed } from "./find-seen.ts";
import { everyChosen, everyField, keepFields, keptAs, oftenAs } from "./keeping.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  documentAmong,
  isDocument,
  kindNamed,
  laneLooks,
  laneNamed,
  line,
  orNull,
  pageAt,
  placeOf,
  sentences,
  space,
  type Turned,
  turning,
  withWords,
} from "./parts.ts";
import { type Called, calledIn, withNames } from "./records-said.ts";

/** How much of each part of the record an answer shows, and how much there is of the other lists. */
const FIRST = 3;
const MANY = 200;
const PAGE = 20;
const NEWS = 10;
/** The most of a member's standing questions that are answered at once. */
const QUESTIONS = 100;
/** The most documents asked for by their ids to say what they are called. */
const NAMED = 50;

type Kept = Answer<"standingQuestions">["items"][number];
type Lacked = { readonly search: Answer<"search"> } | { readonly found: Answer<"findInThis"> };
type News = Answer<"standingNews">["items"][number];

type Reads = {
  /** The question of the team's that this is asked over, among those the member sees. */
  readonly questions: Answer<"questions">;
  readonly found: FoundNamed;
  readonly counts: Answer<"countMatches">;
  readonly kept: Answer<"standingQuestions">;
  /** What the same search looks through now, of a question whose last look couldn't go through everything. */
  readonly lacked: Lacked;
  /** The member's questions, as many as are read at once, by which what turned up says which it answers. */
  readonly named: Answer<"standingQuestions">;
  readonly news: {
    readonly given: Answer<"standingNews">;
    readonly each: readonly Reading<HeldDocument>[];
  };
};
type Memory = {
  /** What was asked, `null` until the member has asked here, when what the address gives stands. */
  readonly words: string | null;
  /** Whether the member last pressed Search with nothing typed. */
  readonly empty: boolean;
  /** Whether all of the words must be found, and nothing wider is tried. */
  readonly allOfThem: boolean;
  readonly shown: boolean;
  /** What was kept by the last act, and what is being changed. */
  readonly keeping: Kept | null;
  readonly changing: string | null;
  /** The question of which it is shown what can't be looked through, with what it asks. */
  readonly lacking: Pick<Kept, "question" | "ask"> | null;
  readonly turned: Turned;
  readonly told: Turned;
};
type AskView = ScreenView<Reads, Memory>;

const wordsOf = ({ address: { secret }, memory: { words } }: Pick<AskView, "address" | "memory">): string =>
  (words ?? secret ?? "").trim();
const askOf = (words: string, { allOfThem }: Memory) => ({
  query: words,
  within: { in: "whole" as const, from: null },
  only: null,
  lanes: null,
  on: null,
  join: allOfThem ? ("all" as const) : null,
});

/** Makes a kept question's search once more, for what it can't look through: what it finds isn't shown. */
const lackedBy = (ask: Kept["ask"]): Ask<Lacked> =>
  "search" in ask
    ? taken(look(OPS.search, { ask: ask.search, after: null, limit: 1 }), (search): Lacked => ({ search }))
    : taken(look(OPS.findInThis, { ask: ask.findInThis, after: null, limit: MANY }), (found): Lacked => ({ found }));

function asks(address: Address, memory: Memory) {
  const words = wordsOf({ address, memory });
  const ask = askOf(words, memory);
  return {
    ...(address.subject !== null && {
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: MANY }),
    }),
    ...(words !== "" && {
      found: withNames(look(OPS.search, { ask, after: null, limit: FIRST })),
      counts: look(OPS.countMatches, { ask }),
    }),
    ...(memory.lacking !== null && { lacked: lackedBy(memory.lacking.ask) }),
    named: look(OPS.standingQuestions, { running: false, after: null, limit: QUESTIONS }),
    kept: look(OPS.standingQuestions, { running: false, after: pageAt(memory.turned), limit: PAGE }),
    news: each(
      refreshed(look(OPS.standingNews, { question: null, after: pageAt(memory.told), limit: NEWS })),
      ({ items }) =>
        [
          ...new Set(
            items.flatMap(({ things }) =>
              things.slice(0, NEWS).map(({ thing }) => asText("document" in thing ? thing.document : thing.id)),
            ),
          ),
        ]
          .filter(isDocument)
          .slice(0, NAMED)
          .map((document) => look(OPS.heldDocument, { document })),
    ),
  };
}

// ---- the answer ----

/** What each part of the record answers: how many match, the first of them, and the way to them all. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
function answered(view: AskView, answer: Answer<"search">, names: Called): View {
  const { memory, readings, remember } = view;
  const words = wordsOf(view);
  const some = answer.lanes.filter(isSearched).filter(({ hits }) => hits.length > 0);
  const { warnings } = answer.read;
  return together(
    warnings.length === 0 ? null : layout("sheet", ...warnings.map(warned)),
    widened(answer, () => remember({ allOfThem: true })),
    some.length === 0
      ? together(
          nothing(words, answer),
          // A part whose look was cut is gone on with where its pages are.
          answer.lanes.some((lane) => lane.searched && lane.looked === "bounded")
            ? layout("links", link(withWords("/app/find", words), withIcon("search", said("screen.ask.look-on"))))
            : null,
        )
      : together(
          ...some.map((lane) =>
            section(
              laneNamed(lane.lane),
              together(
                layout(
                  "note",
                  state(asked(readings.counts), (counts) => countIn(counts, lane.lane)),
                ),
                layout("sheet", ...hitsOf(answer, lane, names).map((hit) => row(hit.row))),
              ),
            ),
          ),
          layout("links", link(withWords("/app/find", words), withIcon("search", said("screen.ask.see-all")))),
        ),
    layout(
      "acts",
      press({
        label: "screen.ask.how-counted",
        means: "screen.ask.how-counted-means",
        on: memory.shown,
        does: () => remember({ shown: !memory.shown }),
      }),
    ),
    memory.shown ? howCounted(answer) : null,
    keep(view, answer),
  );
}

/** How the counts were made: what each part's search looks at, and what of the record it covered. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
const howCounted = (answer: Answer<"search">): View =>
  together(
    section(
      "screen.ask.how-counted-title",
      together(
        layout(
          "small",
          said(answer.joined === "all" ? "screen.ask.how-counted-all" : "screen.ask.how-counted-any"),
          space,
          said("screen.ask.how-counted-says"),
        ),
        layout(
          "sheet",
          ...answer.lanes
            .filter(isSearched)
            .map(({ lane }) =>
              row({ key: lane, words: strong(said(laneNamed(lane))), beneath: said(laneLooks(lane)) }),
            ),
        ),
      ),
    ),
    covered(answer, null),
  );

/** Having the same asked again until a day, over the question it was asked over where there is one. */
// canon:84jpq6 — Asking a standing question
function keep(view: AskView, answer: Answer<"search">): View {
  const { memory, remember } = view;
  const { subject } = view.address;
  const words = wordsOf(view);
  return together(
    memory.keeping === null
      ? null
      : layout(
          "sheet",
          row({
            mark: withIcon("accepted"),
            words: [
              strong(said("screen.find-in.kept")),
              space,
              said("screen.find-in.kept-until"),
              space,
              day(memory.keeping.until),
              called("."),
            ],
            beneath: said(
              memory.keeping.state.state === "running" && memory.keeping.state.next === null
                ? "screen.find-in.kept-never"
                : "screen.find-in.kept-says",
            ),
          }),
        ),
    fold(
      "keep",
      "screen.ask.keep",
      form(
        layout("small", said("screen.ask.keep-says")),
        ...keepFields("keep"),
        layout(
          "acts",
          act(OPS.askStanding, {
            label: "screen.ask.keep",
            args: (given) => {
              const kept = keptAs(given, "keep");
              if ("missing" in kept) return kept;
              return {
                words,
                ask: { search: { ...askOf(words, memory), join: answer.joined } },
                over: subject === null ? { kind: "record" as const } : { kind: "question" as const, item: subject },
                ...kept,
                read: false,
              };
            },
            then: ({ written: keeping }) => remember({ keeping }),
          }),
        ),
      ),
    ),
  );
}

// ---- what is kept asked ----

/** What a standing question asks, in the member's words, else the words it searches by. */
const askedAs = ({ words, ask }: Kept): View => {
  if (words !== null) return written(words);
  if ("search" in ask) return written(ask.search.query);
  return ask.findInThis.term === null ? said("screen.ask.find-in-this") : written(ask.findInThis.term);
};

/** How its last look came out. That nothing new came is said only of what was looked at. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function lastLook({ look: last, full }: Kept): View {
  const why =
    last === null || last.looked
      ? null
      : (foreignCodeWord("@civicsmith/slice-find" as never, last.why) ??
        foreignCodeWord("@civicsmith/kernel-authority" as never, last.why) ??
        foreignCodeWord("@civicsmith/slice-standing" as never, last.why));
  return sentences(
    last === null
      ? said("screen.ask.not-yet-looked")
      : together(said("screen.ask.last-looked"), space, moment(asText(last.at)), called(".")),
    last === null || !last.looked || last.whole ? null : said("screen.ask.looked-in-part"),
    last === null || last.looked
      ? null
      : together(said("screen.ask.not-looked"), space, why === null ? said("screen.ask.not-told-why") : said(why)),
    full ? said("screen.ask.full") : null,
  );
}

/** What a kept question can't look through, as a search by hand tells it; asked for where its last look left something
 *  out. Which it was at that look isn't kept, so it is told as it stands now. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
function lacking({ memory, readings, remember }: AskView, { question, ask: asks, look: last }: Kept): View | null {
  if (last === null || !last.looked || last.whole) return null;
  const isShown = memory.lacking?.question === question;
  return together(
    layout(
      "acts",
      press({
        key: `lacking-${asText(question)}`,
        label: "screen.ask.lacked-see",
        means: "screen.ask.lacked-see-means",
        tone: "quiet",
        on: isShown,
        does: () => remember({ lacking: isShown ? null : { question, ask: asks } }),
      }),
    ),
    !isShown
      ? null
      : layout(
          "box",
          layout("small", said("screen.ask.lacked-now")),
          state(asked(readings.lacked), (now) =>
            "search" in now
              ? covered(now.search, null)
              : together(
                  notRead(now.found) ?? layout("note", said("screen.ask.lacked-none")),
                  now.found.next === null ? null : layout("small", said("screen.ask.lacked-first")),
                ),
          ),
        ),
  );
}

/** One question the member keeps asking, with changing it, stopping it, and clearing one that ended. */
// canon:yzad1w — The member stops it at any time
function keptOne(view: AskView, kept: Kept): View {
  const { memory, remember } = view;
  const id = asText(kept.question);
  const { state: stands } = kept;
  const ended = stands.state === "ended";
  return row({
    key: id,
    mark: withIcon("clock"),
    words: [
      strong(askedAs(kept)),
      space,
      tag(codeWord("standing", stands.state), { as: stands.state === "running" ? "good" : "plain" }),
    ],
    beneath: line(
      oftenAs(kept.every),
      together(said("screen.ask.until"), space, day(kept.until)),
      stands.state === "running"
        ? stands.next === null
          ? said("screen.ask.no-next")
          : together(said("screen.ask.next"), space, day(stands.next))
        : null,
      ended ? said(codeWord("standing", stands.by)) : null,
    ),
    says: together(
      layout("small", lastLook(kept)),
      lacking(view, kept),
      layout(
        "acts",
        ended
          ? null
          : press({
              key: id,
              label: "screen.ask.change",
              means: "screen.ask.change-means",
              on: memory.changing === id,
              does: () => remember({ changing: memory.changing === id ? null : id }),
            }),
        ended ? null : act(OPS.stopStanding, { on: id, label: "screen.ask.stop", args: () => ({ question: id }) }),
        ended
          ? act(OPS.clearStanding, { on: id, label: "screen.ask.clear", tone: "quiet", args: () => ({ question: id }) })
          : null,
      ),
      memory.changing !== id || ended
        ? null
        : form(
            layout("small", said("screen.ask.change-says")),
            everyField(`every-${id}`),
            field({ name: `until-${id}`, label: "screen.find-in.keep-until", takes: "day", starts: kept.until }),
            layout(
              "acts",
              act(OPS.changeStanding, {
                on: id,
                label: "screen.ask.change-it",
                tone: "primary",
                args: (given) => {
                  const every = everyChosen(given, `every-${id}`);
                  const typed = orNull(given.typed(`until-${id}`));
                  const until = typed === kept.until ? null : typed;
                  return every === null && until === null
                    ? { missing: "screen.ask.change-needed" }
                    : { question: id, every, until };
                },
                then: () => remember({ changing: null }),
              }),
            ),
          ),
    ),
  });
}

/** What one look found new: each thing by its name where it has one here, and where it was found. */
function newsOf({ readings: { kept, named, news } }: AskView, { news: id, question, at, things, more }: News): View {
  const from = [kept, named]
    .flatMap((one) => (one.is === "read" ? one.value.items : []))
    .find((one) => one.question === question);
  const documents = news.is === "read" ? news.value.each : [];
  return row({
    key: asText(id),
    mark: withIcon("changed"),
    words: [
      strong(
        said({ key: more ? "screen.ask.news-at-least" : "screen.ask.news-count", values: { count: things.length } }),
      ),
      space,
      from !== undefined ? askedAs(from) : named.is === "waiting" ? null : said("screen.ask.news-other"),
    ],
    end: moment(asText(at)),
    says: layout(
      "stack",
      ...things.slice(0, NEWS).map(({ found, thing, undetermined: untold }) => {
        const [document, place] =
          "document" in thing ? [asText(thing.document), thing.place] : [asText(thing.id), null];
        return paragraph(
          line(
            isDocument(document) ? documentAmong(documents, document) : said("screen.find.a-record"),
            place === null ? null : placeOf(place),
            said("lane" in found ? laneNamed(found.lane) : "screen.ask.found-in-this"),
            untold ? undetermined(said("screen.ask.may-not-match")) : null,
          ),
        );
      }),
      things.length > NEWS
        ? layout("small", said({ key: "screen.ask.news-more", values: { count: things.length - NEWS } }))
        : null,
    ),
  });
}

/** What the member keeps asking, and what turned up: theirs alone. */
// canon:m8aegh — Ask
const keptAsked = (view: AskView): View => {
  const { memory, readings, remember } = view;
  const { kept, news } = readings;
  return together(
    news.is === "read" && news.value.given.items.length === 0 && memory.told.length === 0
      ? null
      : section(
          "screen.ask.news",
          state(news, ({ given: { items, next } }) =>
            together(
              layout("sheet", ...items.map((one) => newsOf(view, one))),
              turning("news", memory.told, next, (told) => remember({ told })),
            ),
          ),
          { means: "screen.ask.news-means" },
        ),
    section(
      "screen.ask.kept",
      together(
        layout("small", said("screen.ask.kept-says")),
        state(kept, ({ items, next }) =>
          together(
            items.length === 0
              ? layout("note", said("screen.ask.kept-none"))
              : layout("sheet", ...items.map((one) => keptOne(view, one))),
            turning("kept", memory.turned, next, (turned) => remember({ turned })),
          ),
        ),
      ),
    ),
  );
};

// ---- the screen ----

/** The question of the team's that this is asked over. */
const over = ({ address: { subject }, readings: { questions } }: AskView): View | null =>
  subject === null
    ? null
    : layout(
        "note",
        said("screen.ask.over"),
        space,
        state(asked(questions), ({ items }) => {
          const words = items.find(({ question }) => question === subject)?.words;
          return link(
            screenAddress(["app", "question", ":subject"], { subject }),
            words === undefined ? said(kindNamed("inquiry")) : written(words),
          );
        }),
      );

// canon:m8aegh — Ask
export const ask: Screen<Reads, Memory> = {
  id: "ask",
  at: AT.ask,
  frame: "working",
  title: "screen.ask.title",
  place: "find",
  memory: {
    ...{ words: null, empty: false, allOfThem: false, shown: false },
    ...{ keeping: null, changing: null, lacking: null, turned: [], told: [] },
  },
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { memory, readings, remember } = view;
    const words = wordsOf(view);
    return together(
      heading("screen.ask.purpose", "screen.ask.find-and-count", said("screen.ask.says")),
      over(view),
      searchBox(
        { name: "words", label: "screen.ask.words", most: 1_000, starts: words },
        press({
          label: "screen.find.search",
          means: "screen.find.search-means",
          icon: "search",
          tone: "primary",
          does: ({ typed }) => {
            const now = typed("words").trim();
            remember({ words: now, empty: now === "", allOfThem: false, shown: false, keeping: null });
          },
        }),
      ),
      memory.empty ? layout("note", said("screen.find.look-words-needed")) : null,
      words === ""
        ? null
        : state(asked(readings.found), ({ given, each: names }) => answered(view, given, calledIn(names))),
      keptAsked(view),
    );
  },
};
