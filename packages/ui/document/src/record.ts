// The record of a copy: its fingerprint, each time it came in and who gave it, what the member who captured it signed, and
// the parts of a page as it was captured.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import {
  called,
  empty,
  facts,
  identifier,
  layout,
  link,
  list,
  moment,
  type Reading,
  type RowParts,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  thing,
  together,
  toKeep,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { documentAt, heldWhy, INTAKE, sizeOf, space, turning } from "./parts.ts";
import { type DocumentView, type Reads, turnedIn, turner } from "./seen.ts";
import { shortened } from "./standing.ts";

/** What its bytes are known by. A fingerprint tells that a copy is unchanged, and never that it is genuine. */
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
export function fingerprint({ capture, bytes }: HeldDocument): View {
  return capture === null
    ? together()
    : section(
        "screen.document.fingerprints",
        together(
          layout(
            "sheet",
            row({
              mark: withIcon("signed"),
              words: strong(said("screen.document.of-its-file")),
              beneath: [identifier(shortened(capture)), bytes === null ? null : sizeOf(bytes)],
              end: toKeep({ text: capture, shown: false }),
            }),
          ),
          layout("note", said("screen.document.fingerprint-says")),
        ),
        { means: "screen.document.fingerprints-means" },
      );
}

// ---- how it came ----

type Arrival = Reads["arrivals"]["arrivals"][number];
/** Who gave one arrival, apart from the member who brought it in, whose name is told to nobody here. */
// canon:a91wgz — Document
const arrivalRow = ({ arrived, own, gave, source }: Arrival): RowParts => ({
  key: `arrival-${arrived}`,
  mark: withIcon("capture"),
  words: together(said("screen.document.came-in"), space, moment(arrived)),
  beneath: [
    gave === "person"
      ? said("screen.document.given-by-person")
      : gave === "no_one"
        ? said("screen.document.given-by-no-one")
        : said("screen.document.giver-unstated"),
    own ? said("screen.document.you-brought-it") : null,
  ],
  ...(source !== null && {
    end: thing({
      kind: "source",
      id: source,
      name: said("screen.document.its-source"),
      card: [said("screen.document.source-card")],
    }),
  }),
});

type Seen = Reads["seen"]["items"][number];
const seenRow = ({ at, route, note, confirmed }: Seen, index: number): RowParts => ({
  key: `seen-${at}-${index}`,
  mark: withIcon("clock"),
  words: together(said("screen.document.met-again"), space, moment(at)),
  beneath: [routeWord(route), said(codeWord("capture", confirmed))],
  ...(note !== null && { says: together(said("screen.document.sender-wrote"), space, written(note)) }),
});
/** The routes that capture itself says, whose words stand with the fetching, and those that provenance does. */
function routeWord(route: Seen["route"]): View {
  switch (route) {
    case "publisher":
    case "other_route":
    case "drive":
      return said(codeWord("fetch", route));
    default:
      return said(codeWord("provenance", route));
  }
}

const accountRow = (account: Reads["accounts"][number], index: number): RowParts => ({
  key: `account-${index}`,
  mark: withIcon("signed"),
  words: said({ key: "screen.document.signed-account", values: { member: account.by } }),
  beneath: [moment(account.at), identifier(shortened(account.key))],
  says: written(account.words),
});

/** How whole a page is: what is held of its parts and what is not, and how its opening ended. */
function pageWhole({ page }: HeldDocument): View | null {
  if (page === null) return null;
  const { rendered, partsHeld, partsNotHeld, outstanding } = page;
  return together(
    facts([
      ["screen.document.parts-held", said({ key: "screen.document.how-many", values: { count: partsHeld } })],
      ...(outstanding === 0
        ? []
        : [
            [
              "screen.document.parts-to-come",
              said({ key: "screen.document.how-many", values: { count: outstanding } }),
            ] as const,
          ]),
    ]),
    rendered === null ? null : layout("small", said(codeWord("capture", rendered))),
    partsNotHeld.length === 0
      ? null
      : together(
          layout("small", said("screen.document.parts-missing")),
          list(partsNotHeld.map(({ why, count }) => together(partWhy(why), space, called(`(${count})`)))),
        ),
  );
}
type NotHeld = NonNullable<Reads["parts"]["items"][number]["why"]>;
const partWhy = (why: NotHeld): View => {
  const word = ["found-html-capture", "intake-capture", "intake-fetch"]
    .map((owner) => foreignCodeWord(`@civicsmith/${owner}` as never, why))
    .find((one) => one !== null);
  return word === undefined ? identifier(why) : said(word);
};

function partRow(
  { address, kind, held, why, reused, document, heldFrom }: Reads["parts"]["items"][number],
  at: number,
) {
  return row({
    key: `part-${at}`,
    mark: withIcon(held === null ? "nobody" : "document"),
    words: identifier(address),
    beneath: [
      said(codeWord("capture.page-part.kind", kind)),
      held === null ? null : sizeOf(held.bytes),
      why === null ? null : partWhy(why),
      reused ? said("screen.document.part-reused") : null,
      heldFrom === null ? null : heldWhy(heldFrom),
    ],
    ...(document !== null && { end: documentAt(document) }),
  });
}

/** The parts a page came with, where it is one. */
function parts(view: DocumentView, held: HeldDocument): View | null {
  if (held.page === null) return null;
  return subsection(
    "screen.document.parts",
    pageWhole(held),
    state(view.readings.parts, ({ items, next }) =>
      together(
        items.length === 0 ? empty("screen.document.no-parts") : layout("sheet", ...items.map(partRow)),
        turning("parts", turnedIn(view.memory, "parts"), next, turner(view, "parts")),
      ),
    ),
  );
}

/** Whether it was told to be an archive as it was read: its files are then documents of their own. */
const isArchive = (text: Reading<Reads["text"]>): boolean =>
  text.is === "read" && text.value.state.text === "not_read" && text.value.state.why.why === "archive";

/** Everything the record can say of how this copy came to be held. */
// canon:b4jv7b — Prove later what a public body published
export function recordOfCopy(view: DocumentView, held: HeldDocument): View {
  const { readings, memory } = view;
  return section(
    "screen.document.record",
    together(
      state(readings.arrivals, ({ arrivals, originUnseen }) =>
        originUnseen
          ? layout("note", said("screen.document.origin-unseen"))
          : arrivals.length === 0
            ? empty("screen.document.no-arrivals")
            : layout("sheet", ...arrivals.map((one) => row(arrivalRow(one)))),
      ),
      state(readings.seen, ({ items, next }) =>
        together(
          items.length === 0 ? null : layout("sheet", ...items.map((one, at) => row(seenRow(one, at)))),
          turning("seen", turnedIn(memory, "seen"), next, turner(view, "seen")),
        ),
      ),
      state(readings.accounts, (all) =>
        all.length === 0
          ? together()
          : subsection("screen.document.accounts", layout("sheet", ...all.map((one, at) => row(accountRow(one, at))))),
      ),
      parts(view, held),
      layout(
        "links",
        link(screenAddress(INTAKE.file, { subject: held.document }), said("screen.document.about-the-file")),
        isArchive(readings.text)
          ? link(screenAddress(INTAKE.archive, { subject: held.document }), said("screen.document.files-in-it"))
          : null,
      ),
    ),
    { means: "screen.document.record-means" },
  );
}
