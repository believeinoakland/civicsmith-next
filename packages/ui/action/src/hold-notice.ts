// Hold notice: telling the team's members what to keep outside Civicsmith. The words begin as what the record says of the
// hold; the member makes them their own, takes the stamped file away, sends it by their own hand and says that they did.

import { say } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  day,
  field,
  form,
  gap,
  heading,
  layout,
  link,
  look,
  outward,
  type Phrase,
  press,
  type Reading,
  refreshed,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  together,
  toKeep,
  type View,
} from "@civicsmith/ui-shell";
import type { Holding } from "./action-seen.ts";
import { askHeld, type Looking } from "./choosing.ts";
import { creditField, creditGiven } from "./credit.ts";
import { type Around, holdsAround, moreOf, placeOf } from "./hold-seen.ts";
import { placeNamed, titleOfCase } from "./hold-shown.ts";
import { heldGiven, heldSaid, holdingFields } from "./holding.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { noticeText } from "./outgoing.ts";
import {
  AT,
  asked,
  type Bundle,
  bundled,
  courtBefore,
  note,
  projectNamed,
  small,
  space,
  valueOf,
  worded,
  wordsOf,
} from "./parts.ts";
import { languages } from "./text-prepare.ts";

type Reads = {
  readonly releasing: Bundle<Answer<"beforeReleasing">, Around>;
  readonly own: Answer<"ownProjects">;
  readonly cases: Answer<"listCases">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  /** Asked once the member has said what the notice says and how it names them. */
  readonly notice?: Answer<"holdNotice">;
  readonly held?: Answer<"search">;
};
type Memory = {
  readonly given: Taken<"holdNotice"> | null;
  /** What was still missing as the notice was to be put together. */
  readonly lacks: Phrase | null;
  readonly holding: Holding;
  readonly looking: Looking;
};
type NoticeView = ScreenView<Reads, Memory>;
type Hold = Answer<"beforeReleasing">["hold"];

/** The day of an instant at the team's place, or of the instant itself while that place's zone isn't known. */
const dayOf = (at: string, zone: Reading<Answer<"teamZone">>): string => {
  const timeZone = valueOf(zone)?.zone ?? "UTC";
  return new Date(at).toLocaleDateString("en-CA", { timeZone });
};
/** What the hold is on, as words of a file, or `null` where the record's name for it isn't read. */
function placeTold(view: NoticeView, { on }: Hold): string | null {
  const { readings } = view;
  const { is, id } = placeOf(on);
  if (is === "action") {
    const more = moreOf(readings.releasing);
    return valueOf(more[`action:${id}`])?.action.name.words ?? null;
  }
  return is === "case"
    ? titleOfCase(view, id)
    : (valueOf(readings.own)?.find(({ project }) => String(project) === id)?.name ?? null);
}
/** The words that the record gives: what the hold is about, why and since when, and the kinds of thing to keep. It names
 *  no member, and leaves out what isn't told. */
// canon:c0p1qh — Hold notice
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
function wordsFrom(view: NoticeView, hold: Hold): string {
  const about = placeTold(view, hold);
  return [
    say({ key: "screen.hold-notice.words-title" }),
    ...(about === null ? [] : [say({ key: "screen.hold-notice.words-about", values: { about } })]),
    ...(hold.why.words === null ? [] : [say({ key: "screen.hold-notice.words-why", values: { why: hold.why.words } })]),
    say({ key: "screen.hold-notice.words-since", values: { day: dayOf(hold.at, view.readings.zone) } }),
    "",
    say({ key: "screen.hold-notice.words-keep" }),
  ].join("\n");
}

/** Whether everything that the words are put together from was read or can't be. */
function isReady({ readings }: NoticeView, { on }: Hold): boolean {
  const { is, id } = placeOf(on);
  const named =
    is === "action" ? moreOf(readings.releasing)[`action:${id}`] : is === "case" ? readings.cases : readings.own;
  return named?.is !== "waiting" && readings.zone.is !== "waiting";
}

/** The notice: its words, how it names whoever sends it, and the file they take away. Nothing of it is kept here. */
function preparing(view: NoticeView, hold: Hold): View {
  const { memory, readings, remember, liking } = view;
  const id = String(hold.hold);
  const { is } = placeOf(hold.on);
  const name = `notice-${id}`;
  return section(
    "screen.hold-notice.notice",
    layout(
      "stack",
      !isReady(view, hold)
        ? small(said("screen.hold-notice.reading"))
        : form(
            hold.withheld ? layout("note", gap("withheld"), space, said("screen.hold-notice.withheld")) : null,
            field({
              name,
              label: "screen.hold-notice.words",
              help: ["screen.hold-notice.words-help", "screen.hold-notice.words-reason"],
              takes: "lines",
              ownWords: true,
              starts: wordsFrom(view, hold),
              draft: said("screen.hold-notice.draft"),
            }),
            field({
              name: "language",
              label: "screen.account.language",
              help: "screen.hold-notice.language-help",
              takes: "line",
              most: 35,
              starts: liking.language,
              suggests: languages(),
            }),
            creditField(
              view,
              is === "project" ||
                is === "case" ||
                valueOf(moreOf(readings.releasing)[`action:${placeOf(hold.on).id}`])?.action.project != null,
              "screen.hold-notice.credit",
              "screen.hold-notice.credit-help",
            ),
            layout(
              "acts",
              press({
                label: "screen.hold-notice.prepare",
                means: "screen.hold-notice.prepare-means",
                does: (given) => {
                  const [words, language, credit] = [
                    given.typed(name),
                    given.typed("language").trim(),
                    creditGiven(view, given),
                  ];
                  const lacks: Phrase | null =
                    words.trim() === ""
                      ? "screen.hold-notice.words-needed"
                      : language === ""
                        ? "screen.hold-notice.language-needed"
                        : credit === null
                          ? "screen.hold-notice.credit-needed"
                          : null;
                  remember({
                    lacks,
                    given:
                      lacks !== null || credit === null ? null : { hold: id, words: worded(words), language, credit },
                  });
                },
              }),
            ),
            memory.lacks === null ? null : note(said(memory.lacks)),
          ),
      memory.given === null
        ? null
        : state(asked(readings.notice), ({ file }) =>
            file === null || memory.given?.words == null
              ? null
              : layout(
                  "stack",
                  note(said("screen.hold-notice.file-says")),
                  toKeep({ text: noticeText(memory.given.words.words, file), file: "hold-notice.txt" }),
                ),
          ),
    ),
    { means: "screen.hold-notice.notice-means" },
  );
}

/** Each notice that a member said they sent, and saying it of another. */
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
function sending(view: NoticeView, hold: Hold): View {
  const { readings, remember, me } = view;
  const { noticesSent } = hold;
  const more = moreOf(readings.releasing);
  const before = courtBefore(readings.court, OPS.recordHoldNotice.name);
  return section(
    "screen.hold-notice.sent",
    layout(
      "stack",
      note(said("screen.hold-notice.sent-says")),
      noticesSent.length === 0
        ? null
        : layout(
            "sheet",
            ...noticesSent.map(({ by, on, held }, nth) =>
              row({
                key: `sent-${nth}`,
                words: together(said({ key: "screen.hold.notice-sent", values: { member: by } }), space, day(on)),
                says: heldSaid(held, (id) => more[`document:${id}`]),
              }),
            ),
          ),
      me?.active !== true
        ? null
        : form(
            layout("note", outward, space, said("screen.hold-notice.outward")),
            field({ name: "sent-day", label: "screen.action.sent-day", takes: "day" }),
            holdingFields(view, "notice"),
            small(said("screen.hold-notice.name-nobody")),
            before.note,
            act(OPS.recordHoldNotice, {
              tone: "primary",
              args: (given) => {
                const on = given.typed("sent-day");
                if (on === "") return { missing: "screen.due-date.day-needed" };
                const held = heldGiven(view, "notice", given);
                return "missing" in held ? held : { hold: String(hold.hold), on, held: held.held };
              },
              ...before.after,
              then: () => remember({ holding: { of: "", by: "", document: null }, looking: null }),
            }),
          ),
      layout("box", said("screen.hold-notice.not-recorded")),
    ),
    { means: "screen.hold-notice.sent-means" },
  );
}

function shown(view: NoticeView, hold: Hold): View {
  return together(
    layout(
      "box",
      said("screen.hold-notice.for"),
      space,
      placeNamed(view, placeOf(hold.on), moreOf(view.readings.releasing)),
      layout("stack", small(said("screen.hold.why"), space, wordsOf(hold.why))),
    ),
    preparing(view, hold),
    sending(view, hold),
  );
}

export const holdNotice: Screen<Reads, Memory> = {
  id: "hold-notice",
  at: AT.holdNotice,
  frame: "working",
  title: "screen.hold-notice.title",
  place: "projects",
  path: ({ address, readings }) => [
    ...[valueOf(readings.releasing)?.given.hold.on].flatMap((on) => {
      if (on === undefined || !("project" in on)) return [];
      const name = projectNamed(readings.own, String(on.project));
      return [{ words: name, to: `/app/project/${encodeURIComponent(String(on.project))}` }];
    }),
    { words: said("screen.hold.title"), to: screenAddress(AT.hold, { subject: address.subject }) },
  ],
  memory: { given: null, lacks: null, holding: { of: "", by: "", document: null }, looking: null },
  asks: ({ subject }, { given, looking }): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const held = askHeld(looking, "document", ["documents"]);
    return {
      releasing: bundled(refreshed(look(OPS.beforeReleasing, { hold: subject ?? "" })), ({ hold }) =>
        holdsAround([hold]),
      ),
      own: look(OPS.ownProjects, {}),
      cases: look(OPS.listCases, { project: null, after: null, limit: 100 }),
      court: look(OPS.courtNotice, {}),
      zone: look(OPS.teamZone, {}),
      ...(given !== null && { notice: look(OPS.holdNotice, given) }),
      ...(held !== null && { held }),
    };
  },
  draw: (view) => {
    const { releasing } = view.readings;
    const isOver = releasing.is === "refused" && releasing.refusal.code === "hold_released";
    return together(
      heading("screen.hold-notice.purpose", "screen.hold-notice.title", said("screen.hold-notice.sends-nothing")),
      isOver
        ? layout(
            "box",
            said("screen.hold-notice.over"),
            layout(
              "links",
              link(screenAddress(AT.hold, { subject: view.address.subject }), said("screen.hold-notice.go-hold")),
            ),
          )
        : state(releasing, ({ given: { hold } }) => shown(view, hold)),
    );
  },
};
