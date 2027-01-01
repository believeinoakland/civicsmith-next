// Request records, as a whole: before it is started, the office and what is wanted (`request-start.ts`); then, on one page,
// the laws it goes under, how long they leave, its letter, how the office takes it, and the record that a member sent it.

import {
  type Ask,
  called,
  heading,
  layout,
  link,
  list,
  look,
  paragraph,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { laws } from "./action-changing.ts";
import { routes } from "./action-past.ts";
import { asksForRecords } from "./action-recording.ts";
import { moreOf, says } from "./action-says.ts";
import type { Action } from "./action-seen.ts";
import { datesStanding, proposals, proposedSaid } from "./dating.ts";
import { fromOutside } from "./from-outside.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, isUnread, note, small, space, valueOf, wordsOf } from "./parts.ts";
import { askStart, type RequestStart, type StartMemory, severalTimes, startingRequest } from "./request-start.ts";
import { beforeLetters, pathTo, textsOf } from "./send.ts";
import { kindSaid, tiersSaid } from "./shown.ts";
import { venueSaid } from "./start-asks.ts";
import type { Reads as StartReads } from "./start-seen.ts";
import { statingTier } from "./started.ts";
import { blankFilled } from "./text-parts.ts";
import {
  askTexts,
  beforeOf,
  EMPTY_TEXT,
  isOver,
  mayHere,
  type TextMemory,
  type TextReads,
  type TextView,
  textOf,
} from "./text-seen.ts";

type Reads = Partial<StartReads> & Partial<TextReads> & { readonly routes?: Answer<"procedureGuides"> };
type Memory = TextMemory & StartMemory & { readonly routes: string | null };
type RequestView = ScreenView<Reads, Memory>;

/** Whether the page is of a request that was started: its address names an action, and else a project or nothing. */
const isBegun = (subject: string | null): subject is string => subject?.startsWith("ACTN-") === true;
/** What a records request sends is what the action itself does, so nobody is asked what its letter is for. */
const asOwn = (memory: Memory): Memory => ({ ...memory, purpose: "action" });

/** That a record may be public already, with the ways to look and to capture it. */
const lookFirst = (): View =>
  together(
    said("screen.request.look-first"),
    space,
    link("/app/find", said("screen.request.look-go")),
    called(" · "),
    link("/app/add", said("screen.request.capture-go")),
  );

/** How long the laws leave the office: the dates that stand; each that a letter sent has started, put on the action by a
 *  member's own act; and what the rules would give once it is sent. While the letter shown is one that was sent, the acts
 *  stand with that. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
function answerBy(view: TextView, action: Action): View {
  const { readings } = view;
  const isWithLetter = textOf(view)?.sent != null;
  const may = mayHere(view, action);
  return section(
    "screen.request.by-when",
    layout(
      "stack",
      state(readings.clocks, ({ items, next }) =>
        together(
          items.length === 0 ? small(said("screen.action.dates-none")) : datesStanding(view, items),
          next === null ? null : small(said("screen.start-action.dates-more")),
        ),
      ),
      isWithLetter
        ? null
        : state(asked(readings.proposed), ({ dates }) => {
            const isRunning = ({ entry }: (typeof dates)[number]): boolean => may && entry !== null;
            const waiting = dates.filter((one) => !isRunning(one));
            if (dates.length === 0)
              return valueOf(readings.clocks)?.items.length === 0
                ? undetermined(said("screen.request.dates-untold"))
                : null;
            return together(
              proposals({
                ...{ action: String(action.action), dates: dates.filter(isRunning), laws: action.laws },
                ...{ needsLaw: true, court: readings.court, zone: readings.zone, liking: view.liking },
              }),
              waiting.length === 0
                ? null
                : together(
                    note(said("screen.request.dates-says")),
                    layout(
                      "sheet",
                      ...waiting.map((one) => row({ key: one.proposed, words: proposedSaid(view, one) })),
                    ),
                    severalTimes(waiting),
                  ),
            );
          }),
    ),
  );
}

/** How the office takes requests, as far as the places' rules say; the steps of sending one by hand; and that what is asked
 *  may become public. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
function howToSend(view: TextView, action: Action): View {
  const kinds = moreOf(view)?.kinds;
  const venue = valueOf(kinds)?.kinds.find(({ kind }) => kind === action.kind)?.venue ?? null;
  const how = valueOf(beforeOf(view))?.given.blanks.find(({ name }) => name === "venue_how");
  return section(
    "screen.request.how-to-send",
    layout(
      "stack",
      venue !== null
        ? paragraph(said("screen.request.taken-at"), space, strong(venueSaid(venue)))
        : kinds === undefined || kinds.is === "waiting"
          ? null
          : undetermined(said(isUnread(kinds) ? "screen.request.venue-unread" : "screen.request.venue-untold")),
      how === undefined || how.value === null ? null : paragraph(blankFilled(view, how)),
      list(
        [
          said("screen.request.step-file"),
          said("screen.request.step-send"),
          said("screen.request.step-reach"),
          said("screen.request.step-keep"),
        ],
        { numbered: true },
      ),
      layout("box", said("screen.request.becomes-public")),
    ),
  );
}

function begun(view: RequestView, texts: TextView, action: Action): View {
  const { readings, memory, remember } = view;
  const { court } = texts.readings;
  const subject = String(action.action);
  const may = mayHere(texts, action) && !isOver(action);
  const isRequest = asksForRecords(texts, action);
  if (isRequest !== true)
    return isRequest === null
      ? state(asked(moreOf(texts)?.kinds), () => layout("box", said("screen.request.kind-gone")))
      : layout(
          "box",
          said("screen.request.is-other"),
          layout(
            "links",
            link(screenAddress(AT.startAndSend, { subject }), withIcon("next", said("screen.start-action.go-prepare"))),
          ),
        );
  return together(
    beforeLetters(texts, action),
    section(
      "screen.request.wanted",
      layout(
        "stack",
        says(texts, action),
        layout("links", link(screenAddress(AT.action, { subject }), said("screen.send.go-change"))),
      ),
    ),
    laws(texts, action, null, true),
    answerBy(texts, action),
    section(
      "screen.start-action.careful",
      layout(
        "stack",
        tiersSaid(action.tier),
        may && action.tier.stated === "undetermined" ? statingTier(action, court) : null,
      ),
    ),
    textsOf(texts, action, { how: howToSend(texts, action) }),
    routes({ memory, remember, readings: readings as { readonly routes: Reading<Answer<"procedureGuides">> } }, action),
    layout("links", link(screenAddress(AT.startAndSend, { subject }), said("screen.request.go-templates"))),
  );
}

const textView = (view: RequestView): TextView => ({ ...view, memory: asOwn(view.memory) }) as unknown as TextView;

export const requestRecords: Screen<Reads, Memory> = {
  id: "request",
  at: AT.requestRecords,
  frame: "working",
  title: "screen.request.title",
  place: "projects",
  path: (view) => {
    const { subject } = view.address;
    if (isBegun(subject)) return pathTo(textView(view));
    const own = valueOf(asked(view.readings.own));
    const name = own?.find(({ project }) => String(project) === subject)?.name;
    return subject === null || name === undefined
      ? []
      : [{ words: called(name), to: `/app/project/${encodeURIComponent(subject)}` }];
  },
  memory: { ...EMPTY_TEXT, start: {}, routes: null },
  asks: (address, memory, _me, _beside, now) =>
    (isBegun(address.subject)
      ? {
          ...askTexts(address.subject, asOwn(memory), now),
          ...(memory.routes !== null && {
            routes: look(OPS.procedureGuides, { action: memory.routes, own: true, after: null, limit: 200 }),
          }),
        }
      : askStart(address, memory, now)) as unknown as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { subject } = view.address;
    if (!isBegun(subject))
      return together(
        heading("screen.request.purpose", "screen.request.title", lookFirst()),
        startingRequest(view as unknown as RequestStart),
      );
    const texts = textView(view);
    const { whole } = texts.readings;
    if (whole.is !== "read")
      return together(
        heading("screen.request.purpose", "screen.request.title", said("screen.send.sends-nothing")),
        (whole.is === "refused" ? fromOutside(texts, subject) : null) ?? state(whole, () => null),
      );
    const { action } = whole.value.given;
    return together(
      heading(
        "screen.request.purpose",
        { thing: wordsOf(action.name), card: [wordsOf(action.name), kindSaid(action)] },
        said("screen.send.sends-nothing"),
      ),
      begun(view, texts, action),
    );
  },
};
