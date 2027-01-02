// Preparing a text: what it is for, where its words start, what the record fills in and what a member writes in; and the
// next version of one, which keeps the words, the blanks and what was said of each sentence at once.

import { codeWord, say } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  grade,
  layout,
  link,
  type Missing,
  type Phrase,
  paragraph,
  press,
  type RefusalCame,
  type RefusalShown,
  refusal,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { labelsHere } from "./action-says.ts";
import type { Action } from "./action-seen.ts";
import { statingDate } from "./dating.ts";
import { type DueTold, dueInLine } from "./due.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  courtBefore,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  valueOf,
  wentFrom,
  worded,
  wordsOf,
} from "./parts.ts";
import { statingTier } from "./started.ts";
import { templateShown } from "./templates.ts";
import { blankFilled, blankSaid, exhibitsShown, fillIn, needsReview, noticesShown } from "./text-parts.ts";
import {
  type Audience,
  type Before,
  type Blank,
  beforeOf,
  fieldKey,
  isQuotationGone,
  type Mark,
  purposeOf,
  type QuotationGone,
  type Text,
  type TextMemory,
  type TextStates,
  type TextView,
  TURNED,
} from "./text-seen.ts";
import { actsUnder, citeAsked, holdsSentence, marksFor } from "./text-sentences.ts";

const missing = (key: Phrase): Missing => ({ missing: key });
type Name = Blank["name"];
/** The blanks that a member may fill: nobody writes Civicsmith's statements, nor anything where a quotation went. */
type Fillable = Exclude<Name, "statement" | QuotationGone["name"]>;
const isFillable = (name: Name): name is Fillable => name !== "statement" && !name.startsWith("quoted_");
/** The blanks that some words hold, each once. */
const blanksIn = (words: string, all: readonly Blank[]): readonly Blank[] =>
  all.filter(({ name }) => words.includes(`{{${name}}}`));
/** What a member wrote in a blank themselves, as the version at hand has it. */
const ownFill = (blank: Blank): string | null =>
  blank.value !== null && (blank.from === "member" || (typeof blank.from === "object" && "changed" in blank.from))
    ? blank.value
    : null;

// ---- the fields ----

/** A field for each blank: open ones first; one that the record fills shows its value, and may be written otherwise. For
 *  Civicsmith's statements there is none, since nobody writes them or changes a word of them. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
function fillingBlanks(view: TextView, text: Text | null, blanks: readonly Blank[]): View | null {
  if (blanks.length === 0) return null;
  const isOpen = (one: Blank): boolean => one.value === null || ownFill(one) !== null;
  const fieldOf = (one: Blank): View | null => {
    if (!isFillable(one.name)) return null;
    const own = ownFill(one);
    return field({
      name: `blank-${one.name}-${fieldKey(text)}`,
      label: isOpen(one) ? blankSaid(one.name) : "screen.send.blank-instead",
      ...(own !== null && { help: "screen.send.blank-clear" as const, starts: own }),
      takes: "lines",
    });
  };
  const known = blanks.filter((one) => !isOpen(one));
  const gone = blanks.filter(isQuotationGone);
  return subsection(
    "screen.send.blanks",
    note(said("screen.send.blanks-says")),
    text === null ? note(said("screen.send.change-kept")) : null,
    ...gone.map(({ name }) => layout("box", strong(called(`{{${name}}}`)), space, said("screen.send.quoted-take-out"))),
    ...blanks
      .filter((one) => isOpen(one) && !isQuotationGone(one))
      .map((one) => layout("stack", fieldOf(one), one.value === null ? small(blankFilled(view, one)) : null)),
    known.length === 0
      ? null
      : fold(
          `blanks-known-${fieldKey(text)}`,
          "screen.send.blanks-filled",
          layout(
            "sheet",
            ...known.map((one) =>
              row({
                key: one.name,
                words: strong(said(blankSaid(one.name))),
                says: layout("stack", blankFilled(view, one), fieldOf(one)),
              }),
            ),
          ),
        ),
  );
}

const answerDayOf = (text: Text | null): string | null => {
  const asks = text?.lines.find((one) => one.line === "answer_by");
  return asks === undefined || asks.line !== "answer_by" ? null : String(asks.clock);
};
/** Whether a text of a purpose has to name the day by which an answer is asked. */
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
const asksAnswer = (purpose: Text["purpose"] | null): boolean =>
  purpose?.for === "chance_to_fix" || (purpose?.for === "account" && purpose.audience === "the_office");

/** The day by which an answer is asked: one of the action's dates still to come, or none; with the way to add one. */
function answering(view: TextView, action: Action, text: Text | null, isAsked: boolean): View {
  const { readings, memory, remember } = view;
  const now = answerDayOf(text);
  return subsection(
    "screen.send.answer-by",
    isAsked ? note(said("screen.send.answer-by-needed")) : null,
    state(readings.clocks, ({ items, next }) => {
      // No text may name one whose day isn't in the words cited for it, so none is offered.
      const open = items.filter(({ stands, isDueUnfound }) => stands === "pending" && isDueUnfound !== true);
      const daySaid = ({ says, due }: (typeof open)[number]): View =>
        due === null ? wordsOf(says) : line(wordsOf(says), dueInLine(due as DueTold));
      const stands = open.find(({ clock }) => String(clock) === now);
      return together(
        stands === undefined ? null : paragraph(said("screen.send.answer-now"), space, daySaid(stands)),
        open.length === 0
          ? small(said("screen.send.answer-no-dates"))
          : field({
              name: `answer-${fieldKey(text)}`,
              label: "screen.send.answer-which",
              takes: {
                one: [
                  { value: "none", words: said("screen.send.answer-none") },
                  ...open.map((one) => ({ value: String(one.clock), words: daySaid(one) })),
                ],
              },
              choices: "plain",
            }),
        next === null ? null : small(said("screen.project.choices-part")),
        wentFrom(
          view,
          open.flatMap(({ removed }) => removed),
        ),
      );
    }),
    statingDate({
      ...{ action: String(action.action), laws: action.laws, court: readings.court, zone: readings.zone, remember },
      liking: view.liking,
      ...{ basis: memory.basis, cites: memory.cites, looking: memory.looking, found: maybe(readings.held) },
    }),
  );
}

const LANGUAGES = ["en", "es", "zh", "vi", "tl"] as const;
/** What a language is called in a field for one: by its name, and one that has none here by its code. */
export const languageCalled = (code: string): string => {
  const known = LANGUAGES.find((one) => one === code);
  return known === undefined ? code : say({ key: `screen.send.language-${known}` });
};
/** The languages that such a field offers. */
export const languages = () =>
  LANGUAGES.map((code) => ({ value: languageCalled(code), words: said(`screen.send.language-${code}`) }));
/** The code of the language that stands in such a field, given by its name or by its code. */
export const languageFrom = (given: string): string =>
  LANGUAGES.find((code) => languageCalled(code).toLowerCase() === given.trim().toLowerCase()) ?? given.trim();
/** The language it is written in, and whether it names a measure or a candidate. */
const aboutIt = (text: Text | null): View =>
  together(
    field({
      name: `language-${fieldKey(text)}`,
      label: "screen.account.language",
      help: "screen.send.language-help",
      takes: "line",
      most: 35,
      ...(text !== null && { starts: languageCalled(text.language) }),
      suggests: languages(),
    }),
    field({
      name: `ballot-${fieldKey(text)}`,
      label: "screen.send.ballot",
      help: "screen.send.ballot-help",
      takes: { any: [{ value: "yes", words: said("screen.send.ballot-yes") }] },
      choices: "plain",
      ...(text?.notices.some(({ notice }) => notice === "campaign_rule") === true && { held: ["yes"] }),
    }),
  );

// ---- what they give ----

/** What the fields give of the next version, or of the first; of a version whose words aren't being changed, what it says
 *  now with what was said of its sentences since. */
function statesGiven(
  view: TextView,
  text: Text | null,
  from: { readonly words: TextStates["words"]; readonly plain: string; readonly marks: readonly Mark[] | null },
  given: Given | null,
): TextStates | Missing {
  const before = valueOf(beforeOf(view))?.given ?? null;
  const key = fieldKey(text);
  const typed = (name: string): string => given?.typed(`${name}-${key}`).trim() ?? "";
  // A passage that the member writes otherwise is told by how what the record gives read to them.
  const all = text === null ? (before?.blanks ?? []) : [...text.blanks, ...missingFrom(text.blanks, before)];
  const held = blanksIn(from.plain, all);
  // No version may have the place of a quotation that went, whoever keeps it.
  if (held.some(isQuotationGone)) return missing("screen.send.quoted-needed");
  const fills: Partial<Record<Fillable, string>> = {};
  const values = new Map<string, string | null>();
  for (const one of held) {
    const { name } = one;
    const fill = !isFillable(name) ? null : given === null ? ownFill(one) : typed(`blank-${name}`) || null;
    if (fill !== null && isFillable(name)) fills[name] = fill;
    values.set(one.name, fill ?? (before?.blanks.find(({ name }) => name === one.name) ?? one).value);
  }
  const filled = fillIn(from.plain, (name) => values.get(name));
  const actBefore = all.find(({ name }) => name === "act")?.value ?? null;
  const isPassageStated = fills.act !== undefined && (text === null || fills.act !== actBefore);
  if (isPassageStated && before === null) return missing("screen.send.still-reading");
  const language = given === null ? (text?.language ?? "") : languageFrom(typed("language"));
  if (language === "") return missing("screen.send.language-needed");
  const answer = given?.chosen(`answer-${key}`) ?? answerDayOf(text);
  return {
    words: from.words,
    fills,
    marks: from.marks ?? marksFor(text, view.memory, filled),
    language,
    namesBallot:
      given === null
        ? (text?.notices.some(({ notice }) => notice === "campaign_rule") ?? false)
        : given.ticked(`ballot-${key}`).includes("yes"),
    answerBy: answer === "none" ? null : answer,
    given: isPassageStated ? String(before?.seen) : null,
  };
}
const missingFrom = (blanks: readonly Blank[], before: Before | null): readonly Blank[] =>
  (before?.blanks ?? []).filter(({ name }) => blanks.every((one) => one.name !== name));

/** Where the program finds a sentence no more that something was said of, the next press says nothing of any. */
const onRefused =
  ({ remember }: TextView) =>
  ({ code }: RefusalCame): void => {
    if (code === "sentence_unknown") remember({ marksLost: true });
  };
const lostSaid = ({ memory }: TextView): View | null =>
  memory.marksLost ? layout("box", said("screen.send.marks-lost")) : null;

// ---- the next version ----

/** The words and blanks of the latest version, to be changed. */
export function changingText(view: TextView, action: Action, text: Text): View | null {
  const { memory, remember } = view;
  const words = text.words.words;
  if (!memory.changing)
    return layout(
      "acts",
      press({
        key: "change",
        label: "screen.send.change",
        means: "screen.send.change-means",
        does: () => remember({ changing: true, version: text.version }),
      }),
    );
  const before = valueOf(beforeOf(view))?.given ?? null;
  const shown = blanksIn(words ?? "", [...text.blanks, ...missingFrom(text.blanks, before)]);
  return subsection(
    "screen.send.change",
    note(said("screen.send.change-kept")),
    field({
      name: `words-${fieldKey(text)}`,
      label: "screen.send.words",
      help: ["screen.send.words-help", "screen.send.words-blanks"],
      takes: "lines",
      ownWords: true,
      starts: words ?? "",
    }),
    before === null ? state(asked(beforeOf(view)), () => null) : blankNames(before),
    fillingBlanks(view, text, shown),
    aboutIt(text),
    answering(view, action, text, asksAnswer(text.purpose)),
    layout(
      "acts",
      press({
        key: "leave",
        label: "screen.send.leave",
        means: "screen.send.leave-means",
        tone: "quiet",
        does: () => remember({ changing: false, version: null }),
      }),
    ),
  );
}
/** The names that a blank may have, for whoever writes one into the words. */
const blankNames = (before: Before | null): View | null =>
  before === null
    ? null
    : fold(
        "blank-names",
        "screen.send.blank-names",
        layout(
          "stack",
          small(said("screen.send.blank-names-says")),
          ...before.blanks.map(({ name }) => small(called(`{{${name}}}`), space, said(blankSaid(name)))),
        ),
      );

/** Keeping what was changed as the next version: its words, its blanks and what was said of its sentences, at once. */
export function keepingVersion(view: TextView, text: Text): View | null {
  const { memory, remember, readings } = view;
  const before = courtBefore(readings.court, OPS.reviseText.name);
  const isAnew = text.basisMoved || memory.marksLost;
  if (!memory.changing && Object.keys(memory.marks).length === 0 && !isAnew) return null;
  const { words, drafted } = text.words;
  const statesNow = (given: Given | null): TextStates | Missing => {
    const typed = given === null || !memory.changing ? (words ?? "") : given.typed(`words-${fieldKey(text)}`);
    if (typed.trim() === "") return missing("screen.send.words-needed");
    const isSame = typed === words;
    const mark = drafted === null ? null : isSame ? drafted : { ...drafted, edited: true };
    return statesGiven(
      view,
      text,
      { words: { words: typed, drafted: mark }, plain: typed, marks: null },
      memory.changing ? given : null,
    );
  };
  return layout(
    "box",
    lostSaid(view),
    text.basisMoved ? said("screen.send.keep-anew") : null,
    before.note,
    act(OPS.reviseText, {
      key: "revise",
      tone: "primary",
      args: (given) => {
        const states = statesNow(given);
        if ("missing" in states) return states;
        const stood = statesNow(null);
        return !isAnew && Object.keys(memory.marks).length === 0 && JSON.stringify(states) === JSON.stringify(stood)
          ? missing("screen.send.nothing-changed")
          : { text: String(text.text), seen: text.seen, states };
      },
      refused: onRefused(view),
      ...before.after,
      then: () => remember(TURNED),
    }),
  );
}

// ---- the first version ----

const PREPARE = { name: OPS.prepareText.name, owner: "@civicsmith/slice-filings" } as unknown as NonNullable<
  RefusalShown["op"]
>;
/** What would keep it from being prepared, each with the way on. */
function refusedFor(view: TextView, action: Action, { refusedFor: all }: Before): View | null {
  if (all.length === 0) return null;
  return layout(
    "stack",
    strong(said("screen.send.cannot-prepare")),
    ...all.map((code) =>
      layout(
        "stack",
        refusal({ refusal: { code }, op: PREPARE }),
        code === "risk_unstated" ? statingTier(action, view.readings.court) : null,
        code !== "nothing_to_document" && code !== "action_over"
          ? null
          : layout(
              "links",
              link(screenAddress(AT.action, { subject: String(action.action) }), said("screen.start-action.go-action")),
            ),
      ),
    ),
  );
}

/** Whether the team has a stake here beyond its usual one: asked, and never waited for. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export function stakeAsked(view: TextView, action: Action, notices: Text["notices"]): View | null {
  if (notices.every(({ notice }) => notice !== "stake_asked")) return null;
  const before = courtBefore(view.readings.court, OPS.changeAction.name);
  return subsection(
    "screen.send.stake",
    note(said("screen.send.stake-says")),
    action.stake === null ? null : paragraph(said("screen.send.stake-now"), space, wordsOf(action.stake)),
    form(
      field({ name: "stake", label: "screen.send.stake-field", takes: "lines", most: 2_000, ownWords: true }),
      before.note,
      act(OPS.changeAction, {
        key: "stake",
        label: "screen.send.stake-save",
        args: ({ typed }) =>
          typed("stake").trim() === ""
            ? missing("screen.send.stake-needed")
            : {
                action: String(action.action),
                seen: action.seen,
                change: { set: "stake" as const, stake: worded(typed("stake")) },
              },
        ...before.after,
      }),
    ),
  );
}

const FOR = ["action", "account", "chance_to_fix"] as const;
const AUDIENCES = ["the_office", "members", "oversight", "public", "anyone"] as const satisfies readonly Audience[];
/** What it is for, and an account for whom. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
function whatFor({ memory, remember }: TextView): View {
  const again = { from: "", template: null, marksLost: false } as const;
  return together(
    field({
      name: "purpose",
      label: "screen.send.what-for",
      takes: {
        one: FOR.map((value) => ({
          value,
          words: said(value === "action" ? "screen.send.for-action" : codeWord("filing-templates", value)),
          means: `screen.send.for-${value.replaceAll("_", "-")}-means` as never,
        })),
      },
      atOnce: {
        stands: memory.purpose,
        choose: (value) => remember({ ...again, purpose: FOR.find((one) => one === value) ?? "", audience: "" }),
      },
    }),
    memory.purpose !== "account"
      ? null
      : field({
          name: "audience",
          label: "screen.send.audience",
          takes: { one: AUDIENCES.map((value) => ({ value, words: said(codeWord("filing-templates", value)) })) },
          choices: "menu",
          atOnce: {
            stands: memory.audience,
            choose: (value) => remember({ ...again, audience: AUDIENCES.find((one) => one === value) ?? "" }),
          },
        }),
  );
}

/** The template it starts from: one of those offered, by its latest version unless the member takes another. */
// canon:qjcerb — A template is offered only after a member has chosen the act
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
function whichTemplate(view: TextView, { templates, blanks }: Before): View {
  const { memory, readings, remember } = view;
  const { template: chosen } = memory;
  const one = templates.find(({ template }) => template === chosen?.id);
  const take = (id: string, version: number): void => remember({ template: { id, version } });
  return together(
    field({
      name: "template",
      label: "screen.send.which-template",
      takes: {
        one: templates.map(({ template, title, origin, needsReview: needs }) => ({
          value: template,
          words: line(
            title === null ? said("screen.send.template-unnamed") : called(title),
            said(origin === "team" ? codeWord("filing-templates", "team") : "screen.send.starter-short"),
            needs ? said("screen.send.needs-review-short") : null,
          ),
        })),
      },
      choices: "plain",
      atOnce: {
        stands: chosen?.id ?? "",
        choose: (id) => {
          const latest = templates.find(({ template }) => template === id)?.versions[0]?.version;
          if (latest !== undefined) take(id, latest);
        },
      },
    }),
    one === undefined || chosen === null
      ? null
      : together(
          one.versions.length < 2
            ? null
            : field({
                name: "template-version",
                label: "screen.send.which-version",
                takes: {
                  one: one.versions.map(({ version, needsReview: needs }) => ({
                    value: String(version),
                    words: line(
                      said({ key: "screen.send.version-n", values: { version } }),
                      needs ? said("screen.send.needs-review-short") : null,
                    ),
                  })),
                },
                choices: "menu",
                atOnce: { stands: String(chosen.version), choose: (version) => take(one.template, Number(version)) },
              }),
          one.versions.find(({ version }) => version === chosen.version)?.needsReview === true
            ? needsReview(one.origin)
            : null,
          state(asked(readings.template), ({ versions }) => templateShown(versions, chosen.version, blanks)),
        ),
  );
}

/** The marks for an account that is put together from the record: each sentence of a point that the words kept, as the
 *  program parts them, with the cites of that point. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
export const marksOf = (points: Before["points"], words: string): readonly Mark[] =>
  points
    .filter(({ cites }) => cites.length > 0)
    .flatMap(({ point, sentences, cites }) => sentences.map((sentence) => ({ point, sentence, cites })))
    .filter(({ sentence }) => holdsSentence(words, sentence))
    .filter(({ sentence }, nth, all) => all.findIndex((one) => one.sentence === sentence) === nth)
    .map(({ point, sentence, cites }) => ({
      sentence,
      as: point === "uncertain" ? "question" : "fact",
      cites: cites.map(citeAsked),
      resolved: null,
    }));

/** The words that an account begins with: each point as the record has it, but for a finding that the newest edition of its
 *  case doesn't say so, which no letter may cite. Of Civicsmith's statements it has the blank, once,
 *  where the action carries any, since the team's own words never say what those do. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const accountOf = ({ points, blanks }: Pick<Before, "points" | "blanks">): string => {
  const carries = blanks.some(({ name, value }) => name === "statement" && value !== null && value !== "");
  const says = points
    .filter(({ newer }) => newer === undefined)
    .map((one) => (one.point !== "statement" ? one.says : carries ? "{{statement}}" : null));
  return [...new Set(says)].filter((one) => one !== null).join("\n\n");
};
/** The points of an account, each by what it is, as the record has it, with its grade; and of a finding that the newest
 *  edition doesn't say so, that it is left out, with the way to the acts that it may rest under. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
const pointsShown = (view: TextView, points: Before["points"]): View =>
  layout(
    "sheet",
    ...points.map(({ point, says, grade: held, newer }, nth) =>
      row({
        key: `point-${nth}`,
        words: written(says),
        beneath: line(
          said(codeWord("filings", point)),
          held === null
            ? null
            : held.letter === null
              ? undetermined(said("screen.send.grade-untold"))
              : grade({ scale: held.scale, letter: held.letter }),
        ),
        ...(newer !== undefined && {
          says: layout("box", said(codeWord("filings", newer)), space, actsUnder(view)),
        }),
      }),
    ),
  );

const STARTS = ["template", "record", "own"] as const satisfies readonly TextMemory["from"][];
/** Where its words start, and the act that begins it. */
function beginning(view: TextView, action: Action, given: Before): View {
  const { memory, remember, readings } = view;
  const purpose = purposeOf(memory);
  const { from, template } = memory;
  const court = courtBefore(readings.court, OPS.prepareText.name);
  const words =
    from !== "template"
      ? null
      : (valueOf(asked(readings.template))?.versions.find(({ version }) => version === template?.version)?.words ??
        null);
  const templateWords = words === null ? null : "profile" in words ? words.profile : words.words;
  const offered = STARTS.filter(
    (one) => one === "own" || (one === "template" ? given.templates.length > 0 : given.points.length > 0),
  );
  const wordsIn = `words-${from}-${fieldKey(null)}`;
  return together(
    given.templates.length === 0 ? small(said("screen.send.templates-none")) : null,
    field({
      name: "from",
      label: "screen.send.starts-from",
      takes: {
        one: offered.map((value) => ({
          value,
          words: said(`screen.send.from-${value}-start`),
          means: `screen.send.from-${value}-means` as never,
        })),
      },
      atOnce: {
        stands: from,
        choose: (value) => remember({ from: STARTS.find((one) => one === value) ?? "", template: null }),
      },
    }),
    from === "" ? null : from === "template" ? whichTemplate(view, given) : null,
    from !== "own" && from !== "record"
      ? null
      : together(
          from === "record" ? pointsShown(view, given.points) : null,
          field({
            name: wordsIn,
            label: "screen.send.words",
            help: ["screen.send.words-help", "screen.send.words-blanks"],
            takes: "lines",
            ownWords: true,
            ...(from === "record" && {
              starts: accountOf(given),
              draft: said("screen.send.drafted-record"),
            }),
          }),
          blankNames(given),
        ),
    from === "" || (from === "template" && templateWords === null)
      ? null
      : layout(
          "stack",
          from === "template" ? fillingBlanks(view, null, blanksIn(templateWords ?? "", given.blanks)) : null,
          aboutIt(null),
          answering(view, action, null, asksAnswer(purpose)),
          lostSaid(view),
          court.note,
          act(OPS.prepareText, {
            tone: "primary",
            args: (all) => {
              if (purpose === null) return missing("screen.send.purpose-needed");
              const typed = from === "template" ? (templateWords ?? "") : all.typed(wordsIn);
              if (typed.trim() === "")
                return missing(
                  from === "record" && accountOf(given).trim() !== ""
                    ? "screen.send.words-keep"
                    : "screen.send.words-needed",
                );
              const states = statesGiven(
                view,
                null,
                {
                  words:
                    from === "template" && template !== null
                      ? { template: template.id, version: template.version }
                      : { words: typed, drafted: null },
                  plain: typed,
                  marks: from === "record" && !memory.marksLost ? marksOf(given.points, typed) : [],
                },
                all,
              );
              return "missing" in states ? states : { action: String(action.action), purpose, states };
            },
            refused: onRefused(view),
            ...court.after,
            then: ({ written: { text } }) => remember({ ...TURNED, text: String(text.text) }),
          }),
        ),
  );
}

/** Preparing one: what it is for, unless `isOwn` says that the page prepares only what the action itself sends; then what the record gives for that, what bears on it, and where its words start. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export function preparing(view: TextView, action: Action, isOwn = false): View {
  const { memory } = view;
  const { readings } = view;
  return section(
    "screen.send.prepare",
    layout(
      "stack",
      isOwn ? null : whatFor(view),
      purposeOf(memory) === null
        ? null
        : state(asked(readings.before), ({ given }) =>
            together(
              refusedFor(view, action, given),
              given.withheld ? layout("box", said("screen.send.some-withheld")) : null,
              given.refusedFor.length > 0
                ? null
                : together(
                    noticesShown(given.notices, action),
                    stakeAsked(view, action, given.notices),
                    given.responsible === null
                      ? null
                      : small(
                          said("screen.send.responsible"),
                          space,
                          subjectNamed(
                            maybe(valueOf(readings.before)?.more.labels) ?? labelsHere(view),
                            String(given.responsible),
                          ),
                        ),
                    beginning(view, action, given),
                    exhibitsShown(view, given),
                  ),
            ),
          ),
    ),
  );
}
