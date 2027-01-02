// The record of a copy: its fingerprint, each time it came in and who gave it, what the member who captured it signed, and
// the parts of a page as it was captured.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  empty,
  facts,
  field,
  form,
  identifier,
  layout,
  link,
  list,
  moment,
  type Phrase,
  paragraph,
  press,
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
import { OPS } from "./ops.ts";
import { documentAt, fileWith, heldWhy, INTAKE, sizeOf, space, turning } from "./parts.ts";
import { type DocumentView, type Reads, turnedIn, turner } from "./seen.ts";
import { ownAccount } from "./signing.ts";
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
/** Who gave one arrival, apart from the member who brought it in, whose name is told to nobody here. That no person gave
 *  it says neither that the team captured it nor whose it is, so what came with another team's case says that. */
// canon:a91wgz — Document
const arrivalRow = (view: DocumentView, held: HeldDocument, arrival: Arrival): RowParts => {
  const { document, arrived, own, source, wrote } = arrival;
  return {
    key: `arrival-${arrived}`,
    mark: withIcon("capture"),
    words: together(said("screen.document.came-in"), space, moment(arrived)),
    beneath: [
      giverSaid(held, arrival),
      own ? said("screen.document.you-brought-it") : null,
      document === held.document
        ? null
        : together(said("screen.document.came-in-another"), space, documentAt(document, "screen.document.held-copy")),
    ],
    ...(source !== null && {
      end: thing({
        kind: "source",
        id: source,
        name: said("screen.document.its-source"),
        card: [said("screen.document.source-card")],
      }),
    }),
    says: together(writtenThen(wrote), arrivalActs(view, held, arrival)),
  };
};
/** Who gave an arrival. That the member said a person did, as they brought it in, names no source: who is still to be
 *  said. */
function giverSaid(held: HeldDocument, { gave, office, wrote }: Arrival): View {
  switch (gave) {
    case "person":
      return said("screen.document.given-by-person");
    case "office":
      return together(said("screen.document.given-by-office"), space, written(office ?? ""));
    case "no_one":
      return said(
        held.grade.rests === "imported" ? "screen.document.came-with-case" : "screen.document.given-by-no-one",
      );
    case "unstated":
      return said(
        wrote !== null && wrote !== "not_carried" && wrote.gave === "person"
          ? "screen.document.giver-a-person"
          : "screen.document.giver-unstated",
      );
  }
}
/** What was written of an arrival as it came in, for whoever sees the document, a second member who looks at a paper that
 *  an office handed over among them. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
function writtenThen(wrote: Arrival["wrote"]): View | null {
  if (wrote === null) return null;
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  if (wrote === "not_carried") return layout("note", said(codeWord("sources", wrote)));
  const { from, custody, made } = wrote;
  return together(
    layout("small", said("screen.document.wrote-then")),
    facts([
      ...(from === null ? [] : ([["screen.document.wrote-from", written(from)]] as const)),
      ...(custody === null ? [] : ([["screen.document.wrote-custody", written(custody)]] as const)),
      ...(made === null
        ? []
        : ([
            ["screen.document.wrote-made", moment(made.at)],
            ["screen.document.wrote-setting", written(made.deviceOrSetting)],
            ["screen.document.wrote-word", written(made.attestation)],
          ] as const)),
    ]),
  );
}

/** Who gave an arrival, as the member who brought it in says; and marking their own as a paid service's result. */
// canon:a91wgz — Document
function arrivalActs(
  { address, memory, remember, offers, readings }: DocumentView,
  { address: at, document: here }: HeldDocument,
  // It is said of the document that it is an arrival of, which of a file cut from an archive is the archive.
  { document, arrived, own, gave }: Arrival,
): View | null {
  if (!own || address.subject === null || !(offers(OPS.recordGiver) || offers(OPS.markPaidResult))) return null;
  const opened = memory.open?.is === "arrival" && memory.open.at === arrived;
  const kept = at === null || !URL.canParse(at) ? null : new URL(at);
  return layout(
    "stack",
    press({
      key: arrived,
      label: "screen.document.about-arrival",
      means: "screen.document.about-arrival-means",
      tone: "quiet",
      on: opened,
      does: () => remember({ open: opened ? null : { is: "arrival", at: arrived } }),
    }),
    !opened
      ? null
      : layout(
          "box",
          // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
          state(readings.sourceParts, () => layout("note", said("screen.intake.earlier-missing")), {
            none: ({ copies }) => copies.length === 0,
            empty: together(),
          }),
          form(
            field({
              name: "giver",
              label: "screen.document.giver",
              takes: {
                one: [
                  { value: "office", words: said("screen.add.gave-office") },
                  { value: "someone_new", words: said("screen.document.giver-new") },
                  { value: "source", words: said("screen.document.giver-known") },
                  { value: "no_one", words: said("screen.document.giver-no-one") },
                ],
              },
              choices: "plain",
            }),
            field({
              name: "giver-office",
              label: "screen.document.giver-office",
              help: "screen.add.office-help",
              takes: "line",
              ownWords: true,
              most: 200,
            }),
            field({
              name: "giver-page",
              label: "screen.document.giver-page",
              help: "screen.document.giver-page-help",
              takes: "line",
            }),
            // canon:b4dqn5 — The member records what becomes known about the source, never revealing it first
            layout("small", said("screen.shell.call-sources")),
            act(OPS.recordGiver, {
              on: document,
              key: arrived,
              args: ({ chosen, typed, reason }) => {
                const giver = chosen("giver");
                const source = /SRC-[0-9A-Za-z]+(?:-[0-9A-Za-z]+)*/.exec(typed("giver-page"))?.[0];
                const office = typed("giver-office").trim();
                const as = (
                  by: { readonly source: string } | { readonly office: string } | "someone_new" | "no_one",
                ) => ({
                  ...{ document, arrived, giver: by, reason },
                });
                switch (giver) {
                  case null:
                    return { missing: "screen.document.giver-needed" };
                  case "office":
                    return office === "" ? { missing: "screen.document.giver-office-needed" } : as({ office });
                  case "source":
                    return source === undefined ? { missing: "screen.document.giver-page-needed" } : as({ source });
                  case "no_one":
                    return as("no_one");
                  default:
                    return as("someone_new");
                }
              },
            }),
          ),
          gave === "person" || at === null || document !== here
            ? null
            : form(
                layout("note", said("screen.document.paid-says")),
                field({
                  name: "paid-service",
                  label: "screen.document.paid-service",
                  help: "screen.document.paid-service-help",
                  takes: "line",
                }),
                field({
                  name: "paid-keep",
                  label: "screen.document.paid-keep",
                  help: "screen.document.paid-keep-help",
                  takes: "line",
                }),
                kept === null
                  ? null
                  : facts([
                      ["screen.document.paid-before", identifier(at)],
                      ["screen.document.paid-after", identifier(`${kept.origin}${kept.pathname}`)],
                    ]),
                act(OPS.markPaidResult, {
                  on: document,
                  key: arrived,
                  args: ({ typed }) => {
                    const service = typed("paid-service").trim();
                    return service === ""
                      ? { missing: "screen.document.paid-service-needed" }
                      : { document, arrived, service, keep: typed("paid-keep").trim() || null };
                  },
                }),
              ),
        ),
  );
}

/** What was last said to show it genuine; and, where a copy of the team's record left the words behind, that they are
 *  missing and where they are said again. It stands here too, since then nobody may have said who gave it. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
const shownGenuine = ({ genuine }: DocumentView["readings"]): View =>
  state(genuine, ({ items: [last] }) =>
    last === undefined || last.shown === null
      ? together()
      : layout(
          "sheet",
          row({
            key: "genuine",
            mark: withIcon("accepted"),
            words: together(
              said("screen.source.shown-genuine"),
              space,
              said(codeWord("sources.shown-genuine.by", last.shown.by)),
            ),
            beneath: [said({ key: "screen.source.recorded-by", values: { member: last.by } }), moment(last.at)],
            says:
              last.shown.who === null
                ? [
                    paragraph(said("screen.source.genuine-words-stayed")),
                    paragraph(said("screen.document.genuine-again")),
                  ]
                : paragraph(written(last.shown.who), called(": "), written(last.shown.how)),
          }),
        ),
  );

type Seen = Reads["seen"]["items"][number];
const seenRow = ({ at, route, note, confirmed }: Seen, index: number): RowParts => ({
  key: `seen-${at}-${index}`,
  mark: withIcon("clock"),
  words: together(said("screen.document.met-again"), space, moment(at)),
  beneath: [routeWord(route), said(codeWord("capture", confirmed))],
  ...(note !== null && {
    says:
      typeof note === "string"
        ? together(said("screen.document.sender-wrote"), space, written(note))
        : said("screen.document.note-stayed-behind"),
  }),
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
  says: account.words === null ? said("screen.document.account-stayed-behind") : written(account.words),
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
const partWhy = (why: NotHeld): View => said(codeWord("capture", why));

function partRow(
  view: DocumentView,
  { address, kind, held, why, reused, document, heldFrom }: Reads["parts"]["items"][number],
  at: number,
) {
  return row({
    key: `part-${at}`,
    mark: withIcon(held === null ? "nobody" : "document"),
    words: identifier(address),
    beneath: [
      said(codeWord("gathering.page-part.kind", kind)),
      held === null ? null : sizeOf(held.bytes),
      why === null ? null : partWhy(why),
      reused ? said("screen.document.part-reused") : null,
      heldFrom === null ? null : heldWhy(heldFrom),
    ],
    ...(document !== null
      ? { end: documentAt(document) }
      : held !== null &&
        view.address.subject !== null && {
          end: fileWith(view.address.subject, held.capture, "screen.document.part-look"),
          ...(heldFrom === null && { says: onItsOwn(view, held.capture, at) }),
        }),
  });
}

/** Filing a part as a document of its own, once the member says what it is and how much rests on it. */
function onItsOwn({ address, memory, remember, offers }: DocumentView, digest: string, at: number): View | null {
  const page = address.subject;
  if (page === null || !offers(OPS.fileOnItsOwn)) return null;
  const opened = memory.open?.is === "part" && memory.open.digest === digest;
  const oneOf = (
    name: string,
    label: Phrase,
    values: readonly ("fact" | "analysis" | "judgment" | "crucial" | "supporting")[],
  ) =>
    field({
      name,
      label,
      takes: { one: values.map((value) => ({ value, words: said(codeWord("capture", value)) })) },
      choices: "plain",
    });
  return together(
    press({
      key: `${digest}-${at}`,
      label: "screen.document.part-file",
      means: "screen.document.part-file-means",
      tone: "quiet",
      on: opened,
      does: () => remember({ open: opened ? null : { is: "part", digest } }),
    }),
    !opened
      ? null
      : form(
          oneOf("part-is", "screen.document.part-is", ["fact", "analysis", "judgment"]),
          oneOf("part-rests", "screen.document.part-rests", ["crucial", "supporting"]),
          act(OPS.fileOnItsOwn, {
            key: `${digest}-${at}`,
            args: ({ chosen }) => {
              const [classification, criticality] = [chosen("part-is"), chosen("part-rests")];
              if (classification === null || criticality === null) return { missing: "screen.document.part-needed" };
              return {
                page,
                part: digest,
                weighing: {
                  classification:
                    (["fact", "analysis", "judgment"] as const).find((one) => one === classification) ?? "judgment",
                  criticality: criticality === "crucial" ? ("crucial" as const) : ("supporting" as const),
                },
              };
            },
          }),
        ),
  );
}

/** The parts a page came with, where it is one. */
function parts(view: DocumentView, held: HeldDocument): View | null {
  if (held.page === null) return null;
  return subsection(
    "screen.document.parts",
    pageWhole(held),
    state(view.readings.parts, ({ items, next }) =>
      together(
        items.length === 0
          ? empty("screen.document.no-parts")
          : layout("sheet", ...items.map((one, at) => partRow(view, one, at))),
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
            : layout("sheet", ...arrivals.map((one) => row(arrivalRow(view, held, one)))),
      ),
      shownGenuine(readings),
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
      ownAccount(view, held.document, held.capture),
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
