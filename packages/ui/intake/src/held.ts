// Held captures: what nobody has vouched for yet, how old it is, and what a member does with it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { CapturePage } from "@civicsmith/intake-capture";
import type { HeldCapture, HeldSuggestion, reviewForRelease } from "@civicsmith/intake-review";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { InquiryPage, QuestionListed, QuestionShown } from "@civicsmith/slice-question-reading";
import {
  type Ask,
  act,
  age,
  called,
  each,
  empty,
  explained,
  field,
  heading,
  layout,
  link,
  list,
  look,
  madeBy,
  moment,
  type OpRef,
  paragraph,
  press,
  type Reading,
  type RefOf,
  type RowParts,
  row,
  rows,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Brought, besideLater, broughtOf, isUntold } from "./later.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  documentAt,
  documentNamed,
  gradeOf,
  isQuestion,
  nameOf,
  onPicked,
  pageAt,
  projectNamed,
  sizeOf,
  standingOf,
  type Turned,
  turning,
  type WithProjects,
  withProjects,
} from "./parts.ts";

type Review = RefOf<typeof reviewForRelease> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type Reads = {
  readonly held: WithProjects<CapturePage<HeldCapture>>;
  readonly aside: CapturePage<HeldCapture>;
  /** Why each of the page was brought in, with the later states of its figures that the member may see. */
  readonly brought: { readonly each: readonly Reading<Brought>[] };
  readonly questions: InquiryPage<QuestionListed>;
  /** The project the screen was opened from. */
  readonly project: ProjectStanding;
  readonly from: QuestionShown;
  readonly suggested: readonly HeldSuggestion[];
  readonly review: Review;
};
type Memory = {
  readonly whose: "mine" | "all";
  readonly turned: Turned;
  readonly turnedAside: Turned;
  /** The document that is being looked over, whose review stands open beneath it. */
  readonly review: string | null;
};
type Held = ScreenView<Reads, Memory>;

const PAGE = 25;
const NAMED = 100;
const FILE_SAFETY = "@civicsmith/intake-file-safety" as never;

// ---- what a capture is ----

/** What one was captured for, as far as the caller may know it, and who asked. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
function askedFor({ readings, me }: Held, { askedFor: all }: HeldCapture): readonly View[] {
  const standings = readings.held.is === "read" ? readings.held.value.standings : [];
  const worded = readings.questions?.is === "read" ? readings.questions.value.items : [];
  return all.map(({ question, project, asker }) => {
    const known = worded.find((one) => one.question === question);
    return together(
      question === null
        ? said({ key: "screen.held.asked-by", values: { member: asker } })
        : [
            asker === me?.member
              ? said("screen.held.for-yours")
              : said({ key: "screen.held.for", values: { member: asker } }),
            called(" "),
            thing({
              kind: "question",
              id: question,
              name: known === undefined ? said("screen.held.a-question") : written(known.words),
              card: [said("screen.add.question-card")],
            }),
          ],
      project === null
        ? null
        : [called(", "), said("screen.held.for-project"), called(" "), projectNamed(project, standings)],
    );
  });
}

const factsOf = (view: Held, one: HeldCapture): readonly (View | null)[] => {
  const { held, by, onBehalfOf, filesHeld } = one;
  const why = held.heldFrom === null ? null : foreignCodeWord(FILE_SAFETY, held.heldFrom);
  return [
    gradeOf(held.grade, true),
    age(held.entered),
    held.bytes === null ? null : sizeOf(held.bytes),
    by === view.me?.member && onBehalfOf === null
      ? null
      : said({ key: "screen.held.captured-by", values: { member: onBehalfOf ?? by } }),
    ...askedFor(view, one),
    filesHeld === 0
      ? null
      : link(
          screenAddress(AT.archive, { subject: held.document }),
          said({ key: "screen.held.files-beside", values: { count: filesHeld } }),
        ),
    held.repeatedBy === 0 ? null : said({ key: "screen.held.repeats", values: { count: held.repeatedBy } }),
    held.limitedTo === null ? null : said("screen.held.limited"),
    held.heldFrom === null ? null : said(why ?? "screen.held.not-in-use"),
  ];
};

// ---- looking one over ----

/** What a reviewer needs before they vouch for one document: the way to it, what is told them, and the act. */
// canon:1h6m8e — Release a captured document: vouch for it
function lookedOver({ readings }: Held, document: string): View {
  return state(readings.review, ({ held, cautions, notInABatch, attestations, matched, seen }) =>
    layout(
      "box",
      paragraph(
        said("screen.held.look-first"),
        called(" "),
        link(screenAddress(AT.file, { subject: document }), said("screen.held.open-file")),
      ),
      // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
      held.note === null
        ? null
        : typeof held.note === "string"
          ? [
              paragraph(strong(said("screen.held.note")), called(" "), written(held.note)),
              layout("small", said("screen.inbox.note-says")),
            ]
          : paragraph(said("screen.document.note-stayed-behind")),
      list([
        together(
          said("screen.held.weighed"),
          called(" "),
          said(codeWord("capture", held.weighing.classification)),
          called(", "),
          said(codeWord("capture", held.weighing.criticality)),
        ),
        ...attestations.map(({ kind, held: has }) =>
          together(said(codeWord("fetch", kind)), called(": "), said(has ? "screen.held.has" : "screen.held.has-not")),
        ),
        ...(matched.length === 0 ? [] : [said({ key: "screen.held.matched", values: { count: matched.length } })]),
        ...notInABatch.map((why) => said(codeWord("review.not-in-abatch", why))),
        ...cautions.map((why) => said(codeWord("review", why))),
      ]),
      layout(
        "small",
        said(
          held.grade.letter === "B"
            ? "screen.held.vouching-says"
            : // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
              held.grade.rests === "in_person"
              ? "screen.document.vouch-not-made"
              : "screen.document.vouch-not",
        ),
      ),
      layout(
        "acts",
        held.grade.letter !== "B"
          ? null
          : act(OPS.releaseDocuments, {
              on: document,
              args: ({ reason }) => ({ documents: [{ document, seen }], reason, alike: null }),
              reason: "asked",
              phone: "larger",
              label: "screen.intake.vouch-one",
              tone: "primary",
              names: () => nameOf(held),
            }),
        act(OPS.setAsideDocuments, {
          on: document,
          args: ({ reason }) => ({ documents: [document], reason }),
          label: "screen.intake.set-aside",
          names: () => nameOf(held),
        }),
      ),
    ),
  );
}

/** Why each document of the page was brought in, as it was read. */
const reasonsRead = ({ readings: { brought } }: Held) => (brought.is === "read" ? brought.value.each[0] : brought);

type HeldRow = RowParts & { readonly key: string; readonly pick?: View };
function heldRow(view: Held, one: HeldCapture): HeldRow {
  const { held, notInABatch } = one;
  const { document } = held;
  const open = view.memory.review === document;
  const reasons = reasonsRead(view);
  const why = reasons?.is === "read" ? reasons.value.given.find((told) => told?.document === document) : null;
  return {
    key: document,
    words: strong(documentNamed(held)),
    beneath: factsOf(view, one),
    says: [
      why == null || reasons?.is !== "read" ? null : besideLater(why, isUntold(reasons.value, document)),
      ...(notInABatch.length === 0
        ? []
        : [
            paragraph(
              said("screen.held.alone"),
              ...notInABatch.map((why) => [called(" "), said(codeWord("review.not-in-abatch", why))]),
            ),
          ]),
      open ? lookedOver(view, document) : null,
    ],
    end: press({
      label: "screen.held.look-over",
      means: "screen.held.look-over-means",
      tone: "quiet",
      on: open,
      does: () => view.remember({ review: open ? null : document }),
    }),
    // canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
    ...(notInABatch.length === 0 ? { pick: nameOf(held) } : { mark: withIcon("capture") }),
  };
}

function listed(view: Held): View {
  const { readings, memory, remember } = view;
  const reasons = reasonsRead(view);
  return state(
    readings.held,
    ({ items, next }) => {
      const names = (document: string) => {
        const one = items.find(({ held }) => held.document === document);
        return one === undefined ? documentAt(document) : documentNamed(one.held);
      };
      return together(
        rows({
          name: "held",
          rows: items.map((one) => heldRow(view, one)),
          hold: { acts: (picked) => onPicked({ picked, names }) },
          empty: empty("screen.held.none-on-page"),
        }),
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        reasons?.is === "refused" || reasons?.is === "unreached" ? state(reasons, () => together()) : null,
        turning("held", memory.turned, next, (turned) => remember({ turned, review: null })),
      );
    },
    {
      none: ({ items }) => items.length === 0 && memory.turned.length === 0,
      empty: empty("screen.held.none"),
    },
  );
}

// ---- what was set aside, and what was suggested ----

// canon:46dfe4 — A capture for one member's question set aside by another is never silent
function wasSetAside({ readings, memory, remember }: Held): View {
  return section(
    "screen.held.aside",
    state(
      readings.aside,
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ held }) =>
              row({
                key: held.document,
                mark: withIcon("close"),
                words: strong(documentNamed(held)),
                beneath:
                  held.setAside === null
                    ? null
                    : [
                        said({ key: "screen.held.aside-by", values: { member: held.setAside.by } }),
                        moment(held.setAside.at),
                        written(held.setAside.reason),
                      ],
                end: act(OPS.restoreDocuments, {
                  on: held.document,
                  args: ({ reason }) => ({ documents: [held.document], reason }),
                  names: () => nameOf(held),
                }),
              }),
            ),
          ),
          turning("aside", memory.turnedAside, next, (turnedAside) => remember({ turnedAside })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedAside.length === 0,
        empty: empty("screen.held.aside-none"),
      },
    ),
    { means: "screen.held.aside-means" },
  );
}

/** What the assistant suggested for the question the screen was opened from. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
function suggested({ readings }: Held): View | null {
  if (readings.suggested?.is !== "read" || readings.suggested.value.length === 0) return null;
  const answers = (suggestion: string, taken: boolean): View =>
    act(OPS.answerSuggestion, {
      key: suggestion,
      args: () => ({ suggestion, taken }),
      label: taken ? "screen.held.suggestion-take" : "screen.held.suggestion-dismiss",
      ...(!taken && { tone: "quiet" as const }),
    });
  return section(
    "screen.held.suggested",
    madeBy(
      { by: "machine" },
      layout(
        "sheet",
        ...readings.suggested.value.map(({ suggestion, document, reason, at }) =>
          row({
            key: suggestion,
            mark: withIcon("machine"),
            words: explained(reason),
            beneath: moment(at),
            says: layout("acts", answers(suggestion, true), answers(suggestion, false)),
            end: documentAt(document),
          }),
        ),
      ),
    ),
  );
}

// ---- the screen ----

type Of = { readonly member: string } | { readonly project: string } | { readonly question: string } | null;
const ofWhich = (subject: string | null, whose: Memory["whose"], me: string | null): Of =>
  subject !== null
    ? isQuestion(subject)
      ? { question: subject }
      : { project: subject }
    : whose === "mine" && me !== null
      ? { member: me }
      : null;

// canon:sng8c3 — Held captures
export const held: Screen<Reads, Memory> = {
  id: "held",
  at: AT.held,
  frame: "working",
  title: "screen.held.title",
  place: "add",
  memory: { whose: "mine", turned: [], turnedAside: [], review: null },
  asks: ({ subject }, { whose, turned, turnedAside, review }, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const of = ofWhich(subject, whose, me?.member ?? null);
    const page = (which: "held" | "set_aside", at: Turned) =>
      look(OPS.heldCaptures, { of, which, after: pageAt(at), limit: PAGE });
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } = {
      held: withProjects(page("held", turned), ({ items }) =>
        items.flatMap(({ askedFor: all }) => all.map(({ project }) => project)),
      ),
      aside: page("set_aside", turnedAside),
      brought: each(page("held", turned), ({ items }) =>
        items.length === 0 ? [] : [broughtOf(items.map(({ held }) => held.document))],
      ),
      questions: look(OPS.questions, { states: null, about: null, project: null, after: null, limit: NAMED }),
      ...(subject !== null &&
        isQuestion(subject) && {
          from: look(OPS.readQuestion, { question: subject }),
          suggested: look(OPS.heldSuggestions, { question: subject }),
        }),
      ...(of !== null && "project" in of && { project: standingOf(of.project) }),
      ...(review !== null && { review: look(OPS.reviewForRelease, { document: review }) }),
    };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { address, readings, memory, remember } = view;
    const { subject } = address;
    return together(
      heading("screen.held.purpose", "screen.held.title", said("screen.held.lede")),
      subject === null
        ? field({
            name: "whose",
            label: "screen.held.whose",
            takes: {
              one: [
                { value: "mine", words: said("screen.held.mine") },
                { value: "all", words: said("screen.held.everyones") },
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.whose,
              choose: (value) =>
                remember({ whose: value === "all" ? "all" : "mine", turned: [], turnedAside: [], review: null }),
            },
          })
        : layout(
            "sheet",
            row({
              mark: withIcon(isQuestion(subject) ? "question" : "project"),
              words: isQuestion(subject)
                ? [
                    said("screen.held.of-question"),
                    called(" "),
                    thing({
                      kind: "question",
                      id: subject,
                      name:
                        readings.from?.is === "read"
                          ? written(readings.from.value.words)
                          : said("screen.add.the-question"),
                      card: [said("screen.add.question-card")],
                    }),
                  ]
                : [said("screen.held.of-project"), called(" "), projectNamed(subject, [readings.project])],
              end: link(screenAddress(AT.held), said("screen.held.see-all")),
            }),
          ),
      suggested(view),
      listed(view),
      wasSetAside(view),
    );
  },
};
