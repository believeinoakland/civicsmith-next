// Start and send, as a whole: of an action, what it says, the text that is prepared for it, its approval, the file a member
// takes away and sends by hand, and the record that they did; of an option of a plan, what its action would say, and
// starting it.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  askedHere,
  called,
  field,
  heading,
  layout,
  link,
  moment,
  press,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { asksForRecords } from "./action-recording.ts";
import { basisMoved, restsOn, says } from "./action-says.ts";
import type { Action } from "./action-seen.ts";
import { datesStanding } from "./dating.ts";
import { type DueTold, dueInLine } from "./due.ts";
import { fromOutside, joining } from "./from-outside.ts";
import { OPS } from "./ops.ts";
import { topLine } from "./outgoing.ts";
import {
  AT,
  asDrafted,
  byAndWhen,
  courtBefore,
  isUnread,
  line,
  maybe,
  note,
  projectNamed,
  small,
  space,
  toCounsel,
  valueOf,
  wentFrom,
  worded,
  wordsOf,
} from "./parts.ts";
import { askOption, type OptionMemory, type OptionRead, type OptionView, startingOption } from "./send-option.ts";
import { kindSaid, tiersSaid } from "./shown.ts";
import { placedSaid } from "./stating.ts";
import { keepingAsTemplate, library } from "./templates.ts";
import { approvals, approving, signing } from "./text-approve.ts";
import {
  adviceFirst,
  asItReads,
  blanksShown,
  documentHere,
  exhibitsShown,
  fillIn,
  linesShown,
  needsReview,
  noticesShown,
  purposeSaid,
} from "./text-parts.ts";
import { changingText, keepingVersion, preparing, stakeAsked } from "./text-prepare.ts";
import {
  askTexts,
  EMPTY_TEXT,
  isOver,
  mayHere,
  shownText,
  type Text,
  type TextMemory,
  type TextReads,
  type TextView,
  TURNED,
} from "./text-seen.ts";
import { comparing, recordingSent, wasSent } from "./text-sent.ts";
import { sentencesShown } from "./text-sentences.ts";

type Reads = { readonly [K in keyof TextReads]?: TextReads[K] } & { readonly option?: OptionRead };
type Memory = TextMemory & OptionMemory;
type SendView = ScreenView<Reads, Memory>;

// ---- the letters of an action ----

/** Every text prepared for the action, where there are several, and the way to begin another. */
export function lettersPrepared(view: TextView, may: boolean): View | null {
  const { readings, memory, remember } = view;
  return state(readings.texts, ({ given: { items, next }, more }) => {
    const shown = valueOf(maybe(more.text))?.given.text.text;
    return layout(
      "stack",
      items.length === 0
        ? null
        : layout(
            "sheet",
            ...items.map((one) =>
              row({
                key: String(one.text),
                words: strong(purposeSaid(one.purpose)),
                beneath: line(
                  said({ key: "screen.send.version-n", values: { version: one.version } }),
                  moment(one.at),
                  one.sent !== null
                    ? tag("screen.send.is-sent", { as: "good" })
                    : one.approvedBy.length > 0
                      ? tag("screen.send.is-approved", { as: "good" })
                      : tag("screen.send.is-draft"),
                ),
                end:
                  one.text === shown && !memory.anew
                    ? tag("screen.send.is-shown", { as: "plain" })
                    : press({
                        key: `show-${one.text}`,
                        label: "screen.send.show-it",
                        means: "screen.send.show-it-means",
                        tone: "quiet",
                        does: () => remember({ ...TURNED, text: String(one.text) }),
                      }),
              }),
            ),
          ),
      next === null ? null : small(said("screen.project.choices-part")),
      !may || items.length === 0
        ? null
        : layout(
            "acts",
            press({
              key: "another",
              label: memory.anew ? "screen.send.another-not" : "screen.send.another",
              means: "screen.send.another-means",
              tone: "quiet",
              does: () => remember({ ...TURNED, anew: !memory.anew }),
            }),
          ),
    );
  });
}

/** The versions of a text, each to be read, the latest unless the reader chose another. */
function versions(view: TextView, text: Text): View | null {
  if (text.latest < 2) return null;
  return together(
    text.version === text.latest ? null : layout("box", said("screen.send.is-earlier")),
    field({
      name: `version-${text.text}`,
      label: "screen.send.which-version",
      takes: {
        one: Array.from({ length: text.latest }, (_, nth) => text.latest - nth).map((version) => ({
          value: String(version),
          words: said({ key: "screen.send.version-n", values: { version } }),
        })),
      },
      choices: "menu",
      atOnce: {
        stands: String(text.version),
        choose: (version) =>
          view.remember({ ...TURNED, version: Number(version) === text.latest ? null : Number(version) }),
      },
    }),
  );
}

/** A text's words as they would be read, each blank with its value, and as it stands in the words where it has none. */
const filledWords = ({ words, blanks }: Text): string | null =>
  words.words === null ? null : fillIn(words.words, (name) => blanks.find((one) => one.name === name)?.value);

/** Who wrote the version, and what it began as; that nobody has approved it, where that is so. */
function writtenBy(text: Text): View {
  const { words } = text.words;
  const drafted = (body: View): View => asDrafted(text.words, body);
  const by = small(
    line(
      said({ key: "screen.send.version-n", values: { version: text.version } }),
      byAndWhen({ by: String(text.by), at: text.at }),
      purposeSaid(text.purpose),
      said(codeWord("filings", text.is)),
    ),
  );
  return together(
    by,
    words === null ? drafted(wordsOf(text.words)) : asItReads(words, text.blanks, drafted),
    text.approvals.some(({ replaced, takenBack }) => !replaced && takenBack === null)
      ? null
      : small(said("screen.send.a-proposal")),
  );
}

/** What was asked about the text shown and isn't done. */
const askedOfText = (view: TextView): View | null =>
  askedHere({ ...view, readings: { askedWork: valueOf(shownText(view))?.more.askedWork } }, { but: [] });
/** Asking for somebody to look the text through; what comes of it is pointed out at its sentences. */
function lookingThrough({ readings }: TextView, text: Text): View {
  const before = courtBefore(readings.court, OPS.askForFilings.name);
  return layout(
    "stack",
    before.note,
    act(OPS.askForFilings, {
      tone: "quiet",
      args: () => ({ text: String(text.text), version: text.version }),
      ...before.after,
    }),
  );
}

/** What a page that prepares only what the action itself sends says of that: how it is sent, above the recording of it. */
export type OwnLetter = { readonly how: View };

/** One text whole: whether it was sent; what stands before its words; the words; what the record says of them; and every
 *  act that moves it on, in the order they are taken. */
export function oneText(view: TextView, action: Action, text: Text, own: OwnLetter | null = null): View {
  const may = mayHere(view, action);
  const isCounsels = action.tier.governs === "not_without_counsel";
  const mayChange = may && text.sent === null && !isOver(action) && !isCounsels;
  const isLatest = text.version === text.latest;
  const { template } = text;
  const advice = text.lines.find((one) => one.line === "advice");
  const isRequest = text.purpose.for === "action" && asksForRecords(view, action) === true;
  const first = isRequest ? topLine(filledWords(text) ?? "") : null;
  return together(
    first === null ? null : layout("box", strong(written(first)), small(said("screen.filings.immediate-first-words"))),
    advice === undefined || advice.line !== "advice" ? null : adviceFirst(advice.says),
    template?.needsReview !== true ? null : needsReview(template.template.startsWith("TMPL-") ? "team" : "starter"),
    text.sent === null ? null : wasSent(view, action, text, may),
    section(
      "screen.send.the-letter",
      layout(
        "stack",
        versions(view, text),
        !text.basisMoved || text.sent !== null ? null : layout("box", said("screen.send.moved")),
        linesShown(view, text.lines),
        writtenBy(text),
        template === null || template.since === "current" ? null : small(said(codeWord("filings", template.since))),
        text.withheld ? layout("box", said("screen.send.some-withheld")) : null,
        noticesShown(text.notices, action),
        mayChange ? stakeAsked(view, action, text.notices) : null,
        view.memory.changing ? null : blanksShown(view, text.blanks),
        text.sentences.length === 0
          ? null
          : subsection("screen.send.sentences", sentencesShown(view, text, mayChange && isLatest)),
        text.statements.length === 0
          ? null
          : subsection(
              "screen.start-action.states",
              together(
                note(said("screen.send.states-means")),
                ...text.statements.map((one) => placedSaid(one, (id) => documentHere(view, id))),
              ),
            ),
        !mayChange || !isLatest ? null : changingText(view, action, text),
        !mayChange || !isLatest ? null : keepingVersion(view, text),
        mayChange && isLatest && view.offers(OPS.askForFilings) ? lookingThrough(view, text) : null,
        askedOfText(view),
      ),
    ),
    exhibitsShown(view, text),
    mayChange ? approving(view, action, text) : null,
    approvals(view, text, { isRequest, isCounsels }),
    may && text.sent === null && text.purpose.for === "action" ? (own?.how ?? null) : null,
    may ? recordingSent(view, action, text) : null,
    comparing(view, text),
    signing(view, action, text, may),
    may && isLatest && !isCounsels ? keepingAsTemplate(view, action, text) : null,
  );
}

/** What is said while nothing can be prepared: that a lawyer is briefed, or that the action has ended. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const cannotPrepare = (action: Action): View | null =>
  isOver(action)
    ? layout("box", said("screen.send.is-over"))
    : action.tier.governs === "not_without_counsel"
      ? layout(
          "box",
          strong(said("screen.action.counsel-first")),
          said("screen.send.counsel-says"),
          layout("acts", toCounsel(String(action.action), { as: "button" })),
        )
      : null;

/** The text at hand, or the preparing of one: of whatever the member says it is for, or, with `own`, of what the action
 *  itself sends. */
export function textsOf(view: TextView, action: Action, own: OwnLetter | null = null): View {
  const { readings, memory } = view;
  const may = mayHere(view, action);
  const cannot = cannotPrepare(action);
  const mayPrepare = may && cannot === null;
  return together(
    cannot,
    valueOf(readings.texts)?.given.items.length === 0
      ? null
      : section("screen.send.letters", lettersPrepared(view, mayPrepare)),
    state(readings.texts, ({ given: { items } }) => {
      if (memory.anew || items.length === 0)
        return mayPrepare
          ? preparing(view, action, own !== null)
          : items.length === 0
            ? note(said("screen.send.none-yet"))
            : null;
      const shown = shownText(view);
      return shown === undefined ? null : state(shown, ({ given: { text } }) => oneText(view, action, text, own));
    }),
  );
}

// ---- the dates an option hung on ----

const OWED = ["them", "us", "undetermined"] as const;
/** The dates of the option it was started from that aren't on the action yet, each put on it by the member. One that is
 *  owed no more since its law ended stands on the action already. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
export function datesOfOption(view: TextView, action: Action): View | null {
  const { from } = action;
  const plan = valueOf(maybe(valueOf(view.readings.whole)?.more.plan))?.plan;
  const option = plan?.options.find((one) => String(one.option) === from?.option);
  const open = (option?.dates ?? []).filter(
    ({ onClock, basis, sourceEnded }) => onClock === null && sourceEnded === null && basis !== null,
  );
  if (open.length === 0) return null;
  const before = courtBefore(view.readings.court, OPS.stateClock.name);
  return subsection(
    "screen.send.option-dates",
    note(said("screen.send.option-dates-open")),
    before.note,
    layout(
      "sheet",
      ...open.map(({ date, says: what, basis, due }) =>
        row({
          key: date,
          words: wordsOf(what),
          beneath: due === null ? null : dueInLine(due as DueTold),
          says: layout(
            "stack",
            field({
              name: `owed-${date}`,
              label: "screen.action.whose-date",
              takes: { one: OWED.map((value) => ({ value, words: said(codeWord("action-dates", value)) })) },
              choices: "plain",
            }),
            act(OPS.stateClock, {
              key: date,
              label: "screen.action.state-proposed",
              args: ({ chosen }) => {
                const owedBy = OWED.find((one) => one === chosen(`owed-${date}`));
                if (owedBy === undefined) return { missing: "screen.action.whose-date-needed" };
                if (what.words === null) return { missing: "screen.action.what-is-due-needed" };
                return {
                  action: String(action.action),
                  entry: null,
                  states: { says: worded(what.words), basis: basis as never, owedBy, law: null, proposed: null },
                };
              },
              ...before.after,
            }),
          ),
        }),
      ),
    ),
    wentFrom(view, plan?.removed ?? []),
  );
}

// ---- the whole ----

/** What stands above an action's letter: that something it rests on has changed, the advice to have it looked at while no
 *  letter says so itself, and, to whoever may not act on it, why, with the way to join. */
export function beforeLetters(view: TextView, action: Action): View {
  const { readings } = view;
  const { project } = action;
  const isTier2 = action.tier.governs === "file_with_caution";
  const standing = valueOf(readings.own)?.find((one) => one.project === project)?.position;
  return together(
    basisMoved(action),
    isTier2 && shownText(view) === undefined ? adviceFirst(null) : null,
    mayHere(view, action)
      ? null
      : layout(
          "box",
          said(
            readings.own.is === "waiting" || isUnread(readings.own)
              ? "screen.action.part-unread"
              : project === null || standing === "owner" || standing === "joined"
                ? "screen.action.read-only"
                : "screen.send.join-first",
          ),
          project === null ? null : together(space, projectNamed(readings.own, String(project))),
          project === null || standing !== "invited" ? null : joining(String(project)),
        ),
  );
}
/** The path to a page of an action: its project, where the reader is in it, and the action. */
export function pathTo({ readings }: Pick<TextView, "readings">) {
  const action = valueOf(readings.whole)?.given.action;
  const project = action?.project ?? null;
  const name = valueOf(maybe(readings.own))?.find((one) => one.project === project)?.name;
  return [
    ...(project === null || name === undefined
      ? []
      : [{ words: called(name), to: `/app/project/${encodeURIComponent(String(project))}` }]),
    ...(action === undefined
      ? []
      : [{ words: wordsOf(action.name), to: screenAddress(AT.action, { subject: String(action.action) }) }]),
  ];
}

function ofAction(view: TextView, action: Action): View {
  const { readings } = view;
  const may = mayHere(view, action);
  return together(
    beforeLetters(view, action),
    section(
      "screen.send.will-say",
      layout(
        "stack",
        says(view, action),
        strong(said("screen.action.tier")),
        tiersSaid(action.tier),
        strong(said("screen.start-action.dates")),
        state(readings.clocks, ({ items, next }) =>
          together(
            items.length === 0 ? small(said("screen.action.dates-none")) : datesStanding(view, items),
            next === null ? null : small(said("screen.start-action.dates-more")),
          ),
        ),
        may ? datesOfOption(view, action) : null,
        layout(
          "links",
          link(screenAddress(AT.action, { subject: String(action.action) }), said("screen.send.go-change")),
        ),
      ),
    ),
    restsOn(view, action),
    textsOf(view, action),
    action.tier.governs === "not_without_counsel" ? null : library(view, action, mayHere(view, { project: null })),
  );
}

const textView = (view: SendView): TextView => view as unknown as TextView;
const optionView = (view: SendView): OptionView =>
  ({ ...view, readings: { option: maybe(view.readings.option as Reading<OptionRead> | undefined) } }) as OptionView;

export const startAndSend: Screen<Reads, Memory> = {
  id: "send",
  at: AT.startAndSend,
  frame: "working",
  title: "screen.send.title",
  place: "projects",
  path: (view) => {
    if (view.address.within !== null) {
      const plan = valueOf(maybe(view.readings.option))?.given.plan;
      return plan === undefined
        ? []
        : [
            {
              words: wordsOf(plan.title),
              to: `/app/action-plan/${encodeURIComponent(String(plan.plan))}`,
            },
          ];
    }
    return pathTo(textView(view));
  },
  memory: { ...EMPTY_TEXT, start: {} },
  asks: ({ subject, within }, memory, me, _beside, now) =>
    (within === null
      ? askTexts(subject ?? "", memory, now)
      : { option: askOption(subject ?? "", within, memory, me, now) }) as unknown as {
      readonly [K in keyof Reads]: Ask<Reads[K]>;
    },
  draw: (view) => {
    if (view.address.within !== null)
      return together(
        heading("screen.send.purpose", "screen.send.title", said("screen.send.nothing-runs")),
        startingOption(optionView(view)),
      );
    const texts = textView(view);
    const { whole } = texts.readings;
    if (whole.is !== "read")
      return together(
        heading("screen.send.purpose", "screen.send.title", said("screen.send.sends-nothing")),
        (whole.is === "refused" ? fromOutside(texts, view.address.subject ?? "") : null) ?? state(whole, () => null),
      );
    const { action } = whole.value.given;
    return together(
      heading(
        "screen.send.purpose",
        { thing: wordsOf(action.name), card: [wordsOf(action.name), kindSaid(action)] },
        said("screen.send.sends-nothing"),
      ),
      ofAction(texts, action),
    );
  },
};
