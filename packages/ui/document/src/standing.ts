// How a document stands: the four facts at its head, and each thing that is out of the ordinary about it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  type FactShown,
  figure,
  fold,
  identifier,
  layout,
  link,
  list,
  moment,
  origin,
  type Phrase,
  paragraph,
  quiet,
  type RowParts,
  row,
  said,
  screenAddress,
  sideBySide,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  alsoLeftOut,
  asText,
  documentAt,
  gradeOf,
  heldWhy,
  INTAKE,
  joined,
  line,
  mayBeVouchedFor,
  projectNamed,
  sentences,
  sizeOf,
  space,
  whyGrade,
} from "./parts.ts";
import type { DocumentView, Text } from "./seen.ts";

const SHOWN = 4;
/** A fingerprint as it stands where space is short. */
export const shortened = (digest: string): string =>
  digest.length > 2 * SHOWN + 1 ? `${digest.slice(0, SHOWN)}…${digest.slice(-SHOWN)}` : digest;

// ---- its text ----

type Going = {
  readonly progress: {
    readonly of: "pages" | "bytes" | "pictures" | null;
    readonly read: number;
    readonly total: number | null;
    readonly about: string | null;
  };
  readonly stalled: { readonly code: string; readonly next: string | null } | null;
};
/** How far a reading has come, and what holds it up. An end is only ever about when. */
const going = ({ progress, stalled }: Going): View =>
  sentences(
    progress.total === null || progress.of === null
      ? null
      : together(
          said({ key: "screen.document.read-so-far", values: { read: progress.read, total: progress.total } }),
          space,
          said(codeWord("acquisition", progress.of)),
        ),
    progress.about === null ? null : together(said("screen.document.done-about"), space, moment(progress.about)),
    stalled === null ? null : stalledSays(stalled),
  );
const stalledSays = ({ code, next }: NonNullable<Going["stalled"]>): View => {
  const word =
    foreignCodeWord("@civicsmith/intake-acquisition" as never, code) ??
    foreignCodeWord("@civicsmith/found-reading" as never, code);
  return sentences(
    word === null ? said("screen.document.stalled") : said(word),
    next === null ? null : together(said("screen.document.tried-again"), space, moment(next)),
  );
};

const fileSize = (bytes: number): View =>
  together(said("screen.document.file-size"), space, sizeOf(bytes), called("."));
/** The limit that kept a document from being read, with its size: in the measure the limit is of, which is told as a size
 *  only where it counts bytes, and else beside the size of the file. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
function overLimit(refusal: object, bytes: number | null): View | null {
  const { key, limit, size } = refusal as Partial<Record<"key" | "limit" | "size", unknown>>;
  if (typeof limit !== "number") return null;
  const inBytes = typeof key === "string" && key.endsWith("bytes");
  const measured = (value: number): View => (inBytes ? sizeOf(value) : figure(value));
  return sentences(
    bytes === null || (inBytes && typeof size === "number") ? null : fileSize(bytes),
    typeof size === "number" ? together(said("screen.document.limit-size"), space, measured(size), called(".")) : null,
    together(said("screen.document.limit-most"), space, measured(limit), called(".")),
  );
}

/** Where its text stands: the word for the head, and what more there is to say of it. */
// canon:a91wgz — Document
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
export function textStands({ state: stands, bytes, reading }: Text): FactShown {
  const name = "screen.document.its-text";
  switch (stands.text) {
    case "held":
      return { name, value: said("screen.document.text-held"), says: heldWhy(stands.why as never) };
    case "waiting":
      return {
        name,
        value: said("screen.document.text-waiting"),
        says: sentences(
          together(said("screen.document.since"), space, moment(stands.since)),
          stands.stalled === null ? null : stalledSays(stands.stalled),
        ),
      };
    case "reading":
      return { name, value: said("screen.document.text-reading"), says: going(stands) };
    case "read":
      return {
        name,
        value: said(
          stands.complete === "partial" && reading?.words.read === 0
            ? "screen.document.text-no-words"
            : stands.complete === "whole"
              ? "screen.document.text-whole"
              : stands.complete === "none"
                ? "screen.document.text-none"
                : stands.onlyPictures
                  ? "screen.document.text-but-pictures"
                  : "screen.document.text-partial",
        ),
        ...(stands.overLimit && {
          says: sentences(said("screen.document.over-limit"), bytes === null ? null : fileSize(bytes)),
        }),
      };
    case "not_read":
      return {
        name,
        value: said("screen.document.text-not-read"),
        says: sentences(
          together(said(codeWord("reading", stands.why.why)), called(".")),
          stands.why.why === "refused" ? overLimit(stands.why.refusal, bytes) : null,
        ),
      };
    case "register_rows":
      return { name, value: said("screen.document.text-register") };
    case "no_capture":
      return { name, value: said("screen.document.text-no-capture") };
  }
}

/** What is said beside its text besides where that stands: a reading again that goes on, that it could be read better,
 *  and that a hold on its file was released. */
export const textNotes = (text: Text): readonly View[] => [
  ...(text.again === null
    ? []
    : [
        row({
          mark: withIcon("clock"),
          words: together(
            said({ key: "screen.document.again", values: { member: text.again.by } }),
            space,
            moment(text.again.at),
          ),
          beneath: [said(codeWord("acquisition", text.again.what)), going(text.again)],
          says: written(text.again.reason),
        }),
      ]),
  ...text.better.map((why) => row({ mark: withIcon("noticed"), words: said(codeWord("acquisition", why)) })),
  ...text.releases.map((release) =>
    row({
      mark: withIcon("accepted"),
      words: together(said("screen.document.hold-released"), space, moment(asText(release.at))),
      beneath: joined(
        release.findings.map(({ engine, name }) => together(identifier(name), space, identifier(engine))),
      ),
      says:
        release.how === "members"
          ? release.words.map(({ by, reason }) =>
              paragraph(
                said({ key: "screen.document.member-wrote", values: { member: asText(by) } }),
                space,
                written(reason),
              ),
            )
          : said("screen.document.released-by-engine"),
    }),
  ),
];

// ---- how it stands ----

/** The four facts at the head of the page, and why the copy has its grade. */
// canon:q3x3jw — A grade says how easily someone else could check the thing, never whether it is true
export function atItsHead({ readings: { text } }: DocumentView, held: HeldDocument): View {
  const its: FactShown =
    text.is === "read" ? textStands(text.value) : { name: "screen.document.its-text", value: state(text, () => null) };
  return together(
    sideBySide([
      { name: "screen.document.where-it-stands", value: said(codeWord("capture", held.state)) },
      { name: "screen.document.this-copy", value: gradeOf(held.grade) },
      {
        name: "screen.document.fingerprint",
        value: held.capture === null ? said("screen.document.no-fingerprint") : identifier(shortened(held.capture)),
      },
      its,
    ]),
    fold(
      "grade",
      { key: "screen.document.why-grade", values: { letter: held.grade.letter } },
      together(list(whyGrade(held.grade)), layout("note", said("screen.document.grade-not-truth"))),
    ),
  );
}

/** Every state of the document that a member has to know of before they rely on it, each a row. */
// canon:88x0zb — Show what matters at this level, named, signaled and with its consequences
function states(view: DocumentView, held: HeldDocument, text: Text | null): readonly RowParts[] {
  const { document, state: stands, setAside, heldFrom, limitedTo, uncaptured, redacted, page, grade: note } = held;
  const limits = view.readings.limits.is === "read" ? view.readings.limits.value.each : [];
  const toFile = link(screenAddress(INTAKE.file, { subject: document }), said("screen.document.about-the-file"));
  return [
    ...(heldFrom === null
      ? []
      : [
          {
            mark: withIcon("hold"),
            words: strong(said("screen.document.not-in-use")),
            beneath: heldWhy(heldFrom),
            says: said("screen.document.not-in-use-says"),
            end: toFile,
          },
        ]),
    // canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
    ...(note.rests === "imported"
      ? [
          {
            mark: origin({ by: "elsewhere", team: said("screen.document.another-team") }),
            words: strong(said("screen.document.came-with-case")),
          },
        ]
      : []),
    ...(uncaptured === null
      ? []
      : [
          {
            mark: withIcon("nobody"),
            words: strong(said("screen.document.uncaptured")),
            beneath: written(uncaptured),
            says: said("screen.document.uncaptured-says"),
          },
        ]),
    stands === "collected"
      ? {
          mark: withIcon("clock"),
          words: together(
            strong(said("screen.document.collected")),
            ...(heldFrom === null && mayBeVouchedFor(held) ? [space, said("screen.document.collected-says")] : []),
          ),
          ...(setAside === null && vouching(view, held)),
        }
      : stands === "verified"
        ? { mark: withIcon("accepted"), words: said("screen.document.verified") }
        : {
            mark: withIcon("sever"),
            words: together(strong(said("screen.document.retired")), space, said("screen.document.retired-says")),
          },
    ...(setAside === null
      ? []
      : [
          {
            mark: withIcon("status"),
            words: said({ key: "screen.document.set-aside", values: { member: setAside.by } }),
            beneath: moment(setAside.at),
            says: written(setAside.reason),
          },
        ]),
    ...(limitedTo === null
      ? []
      : [
          {
            mark: withIcon("withheld"),
            words: together(
              strong(said("screen.document.limited")),
              space,
              limitedTo.length === 0
                ? said("screen.document.limited-nobody-named")
                : joined(limitedTo.map((one) => projectNamed(one, limits))),
            ),
            says: said("screen.document.limited-says"),
          },
        ]),
    ...(redacted === null
      ? []
      : [
          {
            mark: withIcon("withheld"),
            words: strong(said("screen.document.redacted")),
            beneath: line(
              said(codeWord("capture", redacted.made)),
              held.redactedFrom === null ? null : documentAt(held.redactedFrom, "screen.document.its-original"),
            ),
            says: together(
              list(
                redacted.withheld.map(({ class: kind, reason }) =>
                  together(said(codeWord("capture", kind)), space, written(reason)),
                ),
              ),
              alsoLeftOut(redacted.leftOut),
            ),
          },
        ]),
    ...(text?.state.text === "register_rows"
      ? [
          {
            mark: withIcon("subject"),
            words: strong(said("screen.document.register")),
            says: said("screen.document.register-says"),
          },
        ]
      : []),
    ...(page?.shell === true ? [{ mark: withIcon("nobody"), words: strong(said("screen.document.shell")) }] : []),
    ...(held.cutFrom === null ? [] : [partOf("screen.document.cut-from", held.cutFrom)]),
    ...(held.servedWith === null ? [] : [partOf("screen.document.served-with", held.servedWith)]),
    ...(held.repeats === null ? [] : [partOf("screen.document.repeats", held.repeats)]),
    ...(held.repeatedBy === 0
      ? []
      : [
          {
            mark: withIcon("document"),
            words: together(said("screen.document.repeated-by"), space, figure(held.repeatedBy)),
          },
        ]),
  ];
}
const partOf = (words: Phrase, document: string): RowParts => ({
  mark: withIcon("document"),
  words: said(words),
  end: documentAt(document),
});

/** Vouching for a copy that waits, with what its reviewer is told first. What the member saw goes back with the act. */
// canon:1h6m8e — Release a captured document: vouch for it
function vouching({ readings: { review } }: DocumentView, held: HeldDocument): Pick<RowParts, "says" | "end"> {
  const { document } = held;
  // canon:v00sb1 — A pre-flight that is a good guess is worse than none
  if (!mayBeVouchedFor(held))
    // What a member made has no publisher whose copy could be captured in its place.
    // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
    return {
      says: said(held.grade.rests === "in_person" ? "screen.document.vouch-not-made" : "screen.document.vouch-not"),
    };
  if (review.is !== "read") return {};
  const { cautions, seen } = review.value;
  return {
    ...(cautions.length > 0 && { says: list(cautions.map((one) => said(codeWord("review", one)))) }),
    end: act(OPS.releaseDocuments, {
      on: document,
      label: "screen.document.vouch",
      tone: "primary",
      reason: "asked",
      phone: "larger",
      args: ({ reason }) => ({ documents: [{ document, seen }], reason, alike: null }),
    }),
  };
}

export function howItStands(view: DocumentView, held: HeldDocument): View {
  const { text } = view.readings;
  const known = text.is === "read" ? text.value : null;
  return layout("sheet", ...states(view, held, known).map(row), ...(known === null ? [] : textNotes(known)));
}

/** Who sent it, in their own words, for what came in from outside; or that those aren't here. */
// canon:a91wgz — Document
export const senderWrote = ({ note }: HeldDocument): View | null =>
  note === null
    ? null
    : layout(
        "box",
        ...(typeof note === "string"
          ? [
              quiet(said("screen.document.sender-wrote")),
              written(note),
              layout("small", said("screen.document.sender-words-only")),
            ]
          : [said("screen.document.note-stayed-behind")]),
      );
