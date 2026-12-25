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
const arrivalRow = (view: DocumentView, held: HeldDocument, { arrived, own, gave, source }: Arrival): RowParts => ({
  key: `arrival-${arrived}`,
  mark: withIcon("capture"),
  words: together(said("screen.document.came-in"), space, moment(arrived)),
  beneath: [
    gave === "person"
      ? said("screen.document.given-by-person")
      : gave === "no_one"
        ? said(held.grade.rests === "imported" ? "screen.document.came-with-case" : "screen.document.given-by-no-one")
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
  says: arrivalActs(view, held, { arrived, own, gave }),
});

/** Who gave an arrival, as the member who brought it in says; and marking their own as a paid service's result. */
// canon:a91wgz — Document
function arrivalActs(
  { address, memory, remember, offers, readings }: DocumentView,
  { address: at }: HeldDocument,
  { arrived, own, gave }: Pick<Arrival, "arrived" | "own" | "gave">,
): View | null {
  const document = address.subject;
  if (!own || document === null || !(offers(OPS.recordGiver) || offers(OPS.markPaidResult))) return null;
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
                  { value: "someone_new", words: said("screen.document.giver-new") },
                  { value: "source", words: said("screen.document.giver-known") },
                  { value: "no_one", words: said("screen.document.giver-no-one") },
                ],
              },
              choices: "plain",
            }),
            field({
              name: "giver-page",
              label: "screen.document.giver-page",
              help: "screen.document.giver-page-help",
              takes: "line",
            }),
            act(OPS.recordGiver, {
              on: document,
              key: arrived,
              args: ({ chosen, typed, reason }) => {
                const giver = chosen("giver");
                const source = /SRC-[0-9A-Za-z]+/.exec(typed("giver-page"))?.[0];
                if (giver === null) return { missing: "screen.document.giver-needed" };
                if (giver === "source" && source === undefined) return { missing: "screen.document.giver-page-needed" };
                return {
                  document,
                  arrived,
                  giver:
                    giver === "source" && source !== undefined
                      ? { source }
                      : giver === "no_one"
                        ? ("no_one" as const)
                        : ("someone_new" as const),
                  reason,
                };
              },
            }),
          ),
          gave === "person" || at === null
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
