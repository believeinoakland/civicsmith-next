// What stands with an answer that is made of the papers' own sentences: which of them differ and what one is, how far they answer,
// and what was looked through. Civicsmith counted all of it; of an AI are only the words marked so.

import { codeWord, say } from "@civicsmith/edge-words";
import type { AnswerSearched, AnswerSentence, RunResult, SearchedLeft } from "@civicsmith/slice-answer-check";
import { called, day, fold, layout, paragraph, said, strong, together, type View } from "@civicsmith/ui-shell";
import { line, listing, sentences, space } from "./parts.ts";

type Stands = Pick<AnswerSearched, "with" | "first" | "replaced" | "heads">;
type Notes = Stands & Pick<AnswerSearched, "differ" | "differBy" | "notes" | "twoAmounts">;
/** The places of those of so many sentences that answer, in the order in which a member reads them: under each number where they stand
 *  apart, and then those under none of them or several. `groups` has them so, and as one where they don't stand apart. */
function answersIn(of: number, { with: needed = [], first = [], heads = [] }: Stands) {
  const isNeeded = new Set(needed.flatMap(({ needs }) => needs));
  const answers = [...Array(of).keys()].filter((at) => !isNeeded.has(at) && !first.includes(at));
  const under = heads.map((head) => ({ number: head.number, answers: answers.filter((at) => head.at.includes(at)) }));
  const others = answers.filter((at) => !heads.some((head) => head.at.includes(at)));
  const groups = [...under, { number: null, answers: others }].filter((group) => group.answers.length > 0);
  return { groups, answers: groups.flatMap((group) => group.answers) };
}
/** Beneath each sentence that answers what is to be read with it. Each stands once, beneath the first that needs it, and one that was
 *  replaced beneath the first that may have replaced it, before all else there. `others` are those that stand beneath another one. */
function beneathIn(answers: readonly number[], { with: needed = [], replaced = [] }: Stands) {
  const needsOf = (at: number): readonly number[] => [
    ...new Set(needed.filter((one) => one.at === at).flatMap(({ needs }) => needs)),
  ];
  const byOf = (at: number): ReadonlySet<number> =>
    new Set(replaced.filter((one) => one.at === at).flatMap(({ by }) => by));
  const placeOf = new Map<number, number>();
  for (const at of new Set(replaced.map((one) => one.at))) {
    const above = answers.find((one) => byOf(at).has(one));
    if (above !== undefined) placeOf.set(at, above);
  }
  const old = new Set(placeOf.keys());
  for (const at of answers) for (const need of needsOf(at)) if (!placeOf.has(need)) placeOf.set(need, at);
  return new Map(
    answers.map((at) => [
      at,
      {
        old: [...old].filter((one) => placeOf.get(one) === at).map((one) => ({ at: one, by: [...byOf(one)] })),
        own: needsOf(at).filter((one) => placeOf.get(one) === at && !old.has(one)),
        others: needsOf(at).filter((one) => placeOf.get(one) !== at),
      },
    ]),
  );
}
/** An answer with its sentences in the order in which a member reads them, which every place in it then goes by: each that answers,
 *  with those behind it that are to be read with it, where no earlier one has them; and last those that were named at first alone.
 *  What goes back to an AI as said before has this order too. */
export function asRead<One extends Pick<Extract<RunResult, { readonly is: "answer" }>, "sentences" | "searched">>(
  result: One,
): One {
  const { sentences: all, searched } = result;
  if (searched === undefined) return result;
  const { answers } = answersIn(all.length, searched);
  const beneath = beneathIn(answers, searched);
  const order = [
    ...new Set([
      ...answers.flatMap((at) => {
        const { old = [], own = [] } = beneath.get(at) ?? {};
        return [at, ...old.map((one) => one.at), ...own];
      }),
      ...(searched.with ?? []).flatMap(({ needs }) => needs),
      ...(searched.first ?? []),
    ]),
  ];
  const now = (at: number): number => order.indexOf(at);
  const each = (places: readonly number[]): readonly number[] => places.map(now);
  const { with: needed, first, replaced } = searched;
  const stands = {
    notes: searched.notes.map((note) =>
      note.why === "next_shown" ? { ...note, at: now(note.at), next: now(note.next) } : { ...note, at: now(note.at) },
    ),
    ...(needed && { with: needed.map(({ at, needs }) => ({ at: now(at), needs: each(needs) })) }),
    ...(first && { first: each(first) }),
    ...(replaced && { replaced: replaced.map(({ at, by }) => ({ at: now(at), by: each(by) })) }),
  };
  const moved = (): AnswerSearched | SearchedLeft => {
    if ("withheld" in searched) return { ...searched, ...stands };
    const { parts, twoAmounts, heads, counted } = searched;
    return {
      ...{ ...searched, ...stands, differ: searched.differ.map(each) },
      ...(parts && { parts: parts.map((one) => ({ ...one, lines: each(one.lines) })) }),
      ...(twoAmounts && { twoAmounts: twoAmounts.map(([one, other]) => [each(one), each(other)] as const) }),
      ...(heads && { heads: heads.map(({ number, at }) => ({ number, at: each(at) })) }),
      ...(counted?.at && { counted: { ...counted, at: [each(counted.at[0]), each(counted.at[1])] as const } }),
    };
  };
  return { ...result, sentences: order.flatMap((at) => all[at] ?? []), searched: moved() };
}
/** Where among its words the sentence at a place ends that was named, `null` where nothing stands behind it. */
const endOf = (at: number, notes: Notes["notes"]): number | null =>
  notes.flatMap((note) => (note.why === "with_next" && note.at === at ? [note.ends] : []))[0] ?? null;
/** The sentences that were named, without what comes next in their papers: `papersShown` says that beneath each. */
export const namedAlone = (all: readonly AnswerSentence[], notes: Notes["notes"]): readonly AnswerSentence[] =>
  all.map((one, at) => {
    const end = endOf(at, notes);
    return end === null ? one : { ...one, words: one.words.slice(0, end) };
  });

/** What the sentences say one after another, in the order shown, for whoever reads them without these notes, as an AI does. One that
 *  the next line in its paper may change has that line behind it, wherever else it stands. Those named at first alone come last, behind
 *  the line that stands above them for a member too, or the last one would pass for what holds; and there what comes next is told as
 *  that, since it is no such line itself. One that another replaces stands right behind the line that says so, and those under each
 *  number of a contract behind theirs, or the next answer would rest on what holds no more, or on another contract. Unlike for a member
 *  it stands behind all that is to be read with the one above it: a condition behind it would be read as one on it. */
export const saidWithNext = (
  all: readonly AnswerSentence[],
  { notes, first: atFirst = [], ...stands }: Stands & Pick<Notes, "notes">,
): readonly string[] => {
  const first = all.length - atFirst.length;
  const behind = say(codeWord("answer-check.answer-searched.notes.why", "with_next"));
  const { groups, answers: answering } = answersIn(all.length, { ...stands, first: atFirst });
  const beneath = beneathIn(answering, stands);
  const inTurn = [
    ...new Set([
      ...answering.flatMap((at) => {
        const { old = [], own = [] } = beneath.get(at) ?? {};
        return [at, ...own, ...old.map((one) => one.at)];
      }),
      ...all.keys(),
    ]),
  ];
  const headAt = (at: number): readonly string[] =>
    (stands.heads ?? []).length === 0
      ? []
      : groups.filter(({ answers }) => answers[0] === at).map(({ number }) => say(headOf(number)));
  const isReplaced = (at: number): boolean => (stands.replaced ?? []).some((one) => one.at === at);
  return inTurn.flatMap((at, n) => [
    ...headAt(at),
    ...(atFirst.length > 0 && at === first ? [`${say("screen.assistant.named-at-first")}:`] : []),
    // Which one it is an AI sees by no number here.
    ...(isReplaced(at) ? [say("screen.assistant.other-replaces-this")] : []),
    all[at]?.words ?? "",
    ...notes.flatMap((note) => {
      if (note.why !== "next_shown" || note.at !== at || note.next === inTurn[n + 1]) return [];
      return [...(at < first ? [] : [behind]), all[note.next]?.words ?? ""];
    }),
  ]);
};

/** What stands above the sentences under a number of a contract or case, or above those under none of these. */
const headOf = (number: string | null) =>
  number === null
    ? "screen.assistant.under-none"
    : ({ key: "screen.assistant.under-number", values: { number } } as const);

/** From how many sentences on the word that what stands around them may change what they say is said once, above them all, and each
 *  has only its mark. With two it would save next to nothing, and the mark would have to be looked up. */
const SAID_ONCE = 3;
/** How many sentences that answer are shown, each with those beneath it, before the rest folds. */
const SHOWN = 8;
/** The same under each of two numbers, and of three; and under none of them. */
const SHOWN_APART = { two: 4, more: 2, others: 2 } as const;
/** How many are shown beneath one sentence, without those that it replaces, before the rest folds. */
const BENEATH = 4;
/** The sentences as they are shown, each with what it is beneath it, and that another here gives the same thing differently. That is
 *  said of each, and not once above them: others may stand between, and both may be of one paper. They stand as `asRead` has them: each
 *  that answers has those beneath it that are to be read with it, or their place where they stand beneath another one; beyond the first
 *  eight the rest folds, and so do, last of all, those named at first alone. `all` are the same with all their words: what comes next in
 *  a paper and may change what the sentence says stands right beneath it, always, and for what it is, or is told by its place where it
 *  is one of them. A sentence that another one speaks of has its place above it. One that another replaces stands first beneath that one,
 *  never in a fold, behind the AI's word that says so. Under two or three numbers of contracts each has its own heading and its own fold,
 *  so that none stands where its number isn't told. `name` tells the folds from the screen's others. */
export function papersShown(
  shown: readonly View[],
  all: readonly AnswerSentence[],
  { differ, differBy = [], notes, twoAmounts = [], ...stands }: Notes,
  name = "",
): readonly View[] {
  const lines = namedAlone(all, notes).map((one) => one.words.replace(/\s+/g, " ").trim());
  /** By each set that a sentence is in, those that may differ from it, and by what that is proved. One with its very words, in another
   *  paper, doesn't. */
  const othersOf = (at: number): readonly Differing[] =>
    differ.flatMap((set, n) =>
      set.includes(at) ? [{ by: differBy[n] ?? null, others: set.filter((other) => lines[other] !== lines[at]) }] : [],
    );
  const { first = [], heads = [] } = stands;
  const { groups, answers } = answersIn(shown.length, stands);
  const beneathOf = beneathIn(answers, stands);
  /** Where the other of two amounts stands. */
  const otherOf = (at: number): readonly number[] =>
    twoAmounts.flatMap((pair) =>
      pair.flatMap((places, n) => (places.includes(at) ? (pair[1 - n] ?? []).slice(0, 1) : [])),
    );
  const isOnce = notes.filter(({ why }) => why === "around").length >= SAID_ONCE;
  const beneath = shown.map((_, at) => [
    ...othersOf(at).map(differsFrom),
    ...otherOf(at).map((other) => said({ key: "screen.assistant.two-amounts", values: { number: other + 1 } })),
    ...(beneathOf.get(at)?.others ?? []).map((other) =>
      said({ key: "screen.assistant.read-with-sentence", values: { number: other + 1 } }),
    ),
    ...notes
      .filter((note) => note.at === at && note.why !== "with_next")
      .map((note) => {
        if (isOnce && note.why === "around") return said("screen.assistant.around-it");
        const key = codeWord("answer-check.answer-searched.notes.why", note.why);
        return said(note.why === "next_shown" ? { key, values: { number: note.next + 1 } } : key);
      }),
  ]);
  /** Which sentence replaces one that stands beneath another, by its place where anything else stands between; `null` where it is the
   *  one right above, and none where nobody knows which of several it is. */
  const replacing = (above: number, by: readonly number[], n: number): readonly (number | null)[] => {
    const [one, ...more] = by;
    if (one === undefined || more.length > 0) return [];
    return [n === 0 && one === above && beneath[above]?.length === 0 && endOf(above, notes) === null ? null : one];
  };
  const spokenOf = new Set([
    ...[...beneathOf].flatMap(([at, { old, own, others }]) => [
      ...others,
      ...old.flatMap(({ by }, n) => replacing(at, by, n).flatMap((one) => one ?? [])),
      ...(old.length > 0 && own.length > 0 ? [at] : []),
    ]),
    ...notes.flatMap((note) => (note.why === "next_shown" ? [note.next] : [])),
    ...shown.flatMap((_, at) => [...othersOf(at).flatMap(({ others }) => others), ...otherOf(at)]),
  ]);
  const drawn = shown.map((sentence, at) => {
    const place = said({ key: "screen.assistant.sentence-place", values: { number: at + 1 } });
    const one = spokenOf.has(at) ? layout("stack", layout("small", place), sentence) : sentence;
    const own = beneath[at] ?? [];
    const end = endOf(at, notes);
    const next = end === null ? null : (all[at]?.words.slice(end).trim() ?? null);
    if (own.length === 0 && next === null) return one;
    return layout(
      "stack",
      one,
      ...own.map((words) => layout("small", words)),
      next === null
        ? null
        : paragraph(said(codeWord("answer-check.answer-searched.notes.why", "with_next")), space, quoted([next])),
    );
  });
  const some = (places: readonly number[]): readonly View[] => places.flatMap((at) => drawn[at] ?? []);
  /** A sentence that answers, with all that stands beneath it. */
  const withBeneath = (at: number): readonly View[] => {
    const { old = [], own = [] } = beneathOf.get(at) ?? {};
    const it = some([at]);
    if (old.length + own.length === 0) return it;
    const more = own.slice(BENEATH);
    return [
      layout(
        "stack",
        ...it,
        ...old.flatMap((one, n) => [layout("small", said(replacesThis(replacing(at, one.by, n)))), ...some([one.at])]),
        own.length === 0
          ? null
          : layout(
              "small",
              said(
                old.length === 0
                  ? "screen.assistant.read-with"
                  : { key: "screen.assistant.read-with-number", values: { number: at + 1 } },
              ),
            ),
        ...some(own.slice(0, BENEATH)),
        more.length === 0
          ? null
          : fold(
              `more-with-${name}-${at}`,
              { key: "screen.assistant.more-with", values: { count: more.length } },
              layout("stack", ...some(more)),
            ),
      ),
    ];
  };
  const folded = (its: readonly number[], most: number, called: string): readonly View[] => {
    const rest = its.slice(most);
    const title = { key: "screen.assistant.more-sentences", values: { count: rest.length } } as const;
    return [
      ...its.slice(0, most).flatMap(withBeneath),
      ...(rest.length === 0 ? [] : [fold(called, title, layout("stack", ...rest.flatMap(withBeneath)))]),
    ];
  };
  const apart = heads.length > 2 ? SHOWN_APART.more : SHOWN_APART.two;
  return [
    ...(isOnce ? [layout("small", said("screen.assistant.around-says"))] : []),
    ...(heads.length === 0
      ? folded(answers, SHOWN, `more-sentences-${name}`)
      : groups.map(({ number, answers: its }, n) =>
          layout(
            "stack",
            paragraph(strong(said(headOf(number)))),
            ...folded(its, number === null ? SHOWN_APART.others : apart, `more-sentences-${name}-${n}`),
          ),
        )),
    ...(first.length === 0
      ? []
      : [fold(`at-first-${name}`, "screen.assistant.named-at-first", layout("stack", ...some(first)))]),
  ];
}
/** What stands above a sentence that another one replaces, always as the AI's word. */
function replacesThis([by]: readonly (number | null)[]) {
  if (by === undefined) return "screen.assistant.other-replaces-this";
  return by === null
    ? "screen.assistant.replaces-this"
    : ({ key: "screen.assistant.sentence-replaces-this", values: { number: by + 1 } } as const);
}

type Differing = { readonly by: "amount" | "day" | null; readonly others: readonly number[] };
/** From which of the others a sentence differs, and whether by what the program proves or by the AI's word. Of more than one nobody
 *  knows which: two of three may agree. */
function differsFrom({ by, others }: Differing): View {
  const [first, ...more] = others.map((at) => at + 1);
  const proved = by === null ? "" : (`-${by}` as const);
  if (first === undefined) return said(`screen.assistant.paper-differs${proved}`);
  if (more.length === 0) {
    const key = by === null ? "screen.assistant.papers-differ" : codeWord("answer-check.answer-searched.differ-by", by);
    return said({ key, values: { number: first } });
  }
  const all = [first, ...more].map((number) => called(String(number)));
  return together(said(`screen.assistant.some-differ${proved}`), space, listing(...all));
}

const quoted = (words: readonly string[]): View => listing(...words.map((one) => called(`“${one}”`)));
const words = (key: Parameters<typeof said>[0], all: readonly string[]): View | null =>
  all.length === 0 ? null : layout("small", said(key), space, quoted(all));

/** What wasn't read, each by a sentence of its own; none where there was nothing else to read. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
function notRead(given: AnswerSearched["notRead"]): readonly View[] {
  const { pages, isMore, isCut, unsearched, withoutText, isBeside, isAllSearchable } = given;
  const all = [
    pages === 0 ? null : said({ key: "screen.assistant.pages-unread", values: { pages } }),
    isMore ? said("screen.assistant.pages-unlisted") : null,
    // It was searched by words, so that nobody knows of the pages that have none of them.
    withoutText === null ? said("screen.assistant.pages-uncounted") : null,
    isCut ? said("screen.assistant.search-cut") : null,
    withoutText === null || withoutText === 0
      ? null
      : said({ key: "screen.assistant.papers-textless", values: { count: withoutText } }),
    isBeside ? said("screen.assistant.beside-unread") : null,
    isAllSearchable ? null : said("screen.assistant.not-all-searchable"),
  ].filter((one) => one !== null);
  const without = words("screen.assistant.not-searched-for", unsearched);
  return [...(all.length === 0 ? [] : [layout("small", sentences(...all))]), ...(without === null ? [] : [without])];
}

/** What else stands under the number of a contract or case that the answer stands under, which may be for something else: below the
 *  answer and beside none of its sentences, without a word that compares the two. */
const alsoShown = (
  also: AnswerSearched["also"],
  drawn: (sentences: readonly AnswerSentence[]) => readonly View[],
): readonly View[] =>
  also.map(({ number, of, sentences: all, more }) =>
    layout(
      "stack",
      paragraph(said({ key: codeWord("answer-check.answer-searched.also.of", of), values: { number } })),
      ...drawn(all),
      more === 0 ? null : layout("small", said({ key: "screen.assistant.also-unshown", values: { count: more } })),
    ),
  );

/** How far the sentences answer. Where no page was read nobody was asked, and what is said is what the search came to: that nothing
 *  was found only where something was searched for and no page is told of beneath as found. */
function howFar({ answers, read, words: sought, notRead: { pages, isMore } }: AnswerSearched) {
  if (answers !== null) return codeWord("answer-check.answer-searched.answers", answers);
  if (read.pages > 0) return "screen.assistant.how-far-unsettled";
  return sought.length > 0 && pages === 0 && !isMore
    ? "screen.assistant.found-nothing"
    : "screen.assistant.no-page-read";
}

/** The lines under the sentences; `drawn` shows sentences of papers as the answer's own are. That all there is was read is said only where nothing at all stands against it; and what the
 *  assistant never looks in is said always, in the same words, whether or not there is any. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function searchedShown(
  searched: AnswerSearched,
  drawn: (sentences: readonly AnswerSentence[]) => readonly View[],
): View {
  const { answers, notAnswered, isOpenUntold = false, counted, mayBeMore, withoutDay, read } = searched;
  const unread = notRead(searched.notRead);
  const searchedFor = (byAi: boolean) => searched.words.flatMap((one) => (one.byAi === byAi ? [one.says] : []));
  return layout(
    "stack",
    paragraph(
      sentences(
        said(howFar(searched)),
        // Beside none there is no more.
        mayBeMore && read.pages > 0 ? said("screen.assistant.may-be-more") : null,
      ),
    ),
    // A request that wasn't seen to be one was searched for as a question, and nothing was written.
    answers === "none" ? paragraph(said("screen.assistant.ask-to-write")) : null,
    notAnswered.length === 0 ? null : paragraph(said("screen.assistant.nothing-found-for"), space, quoted(notAnswered)),
    isOpenUntold ? paragraph(said("screen.assistant.part-untold")) : null,
    counted === null
      ? null
      : paragraph(
          line(
            day(counted.from),
            day(counted.to),
            said({ key: "screen.assistant.days-counted", values: { days: counted.days } }),
          ),
        ),
    ...alsoShown(searched.also, drawn),
    words("screen.assistant.searched-for", searchedFor(false)),
    words("screen.assistant.searched-by-ai", searchedFor(true)),
    layout(
      "small",
      sentences(
        said({ key: "screen.assistant.pages-read", values: { pages: read.pages, papers: read.papers } }),
        withoutDay === null || withoutDay === 0
          ? null
          : said({ key: "screen.assistant.papers-dayless", values: { count: withoutDay } }),
        unread.length === 0 ? said("screen.assistant.all-read") : null,
      ),
    ),
    ...unread,
    layout(
      "small",
      sentences(said(codeWord("looks", "members_only_uncounted")), said("screen.assistant.look-uncounted")),
    ),
  );
}
