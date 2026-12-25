// A published case, as anyone reads it, at the edition its address names or at its newest.

import { codeWord } from "@civicsmith/edge-words";
import type { EntryRef, Stamp } from "@civicsmith/slice-public-docket";
import type {
  CasePage,
  CasesPage,
  CheckerPage,
  FindingPage,
  FingerprintPage,
  SealsPage,
} from "@civicsmith/slice-public-read";
import {
  type Address,
  type Ask,
  article,
  called,
  changed,
  each as eachOf,
  field,
  figure,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  moment,
  pageText,
  paragraph,
  press,
  type Reading,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import {
  accountOf,
  contradictionsOf,
  detailsOf,
  fieldsOf,
  leftOutOf,
  lensOf,
  peopleOf,
  restOf,
  timelineOf,
} from "./about.ts";
import { AT, docketAddress, editionAddress, entryAddress, fileAt, specificationAt } from "./addresses.ts";
import { casesOf, toCases } from "./cases.ts";
import { checkButton, fileSection, filesOf, type HeldFile, type SignatureCheck, signatureSection } from "./checking.ts";
import { evidenceOf, type Gone } from "./evidence.ts";
import { type Facts, factsOf, isWithheld, told, withheldBy } from "./facts.ts";
import { beneathOf, dividedElsewhere, findingOf, type PublishedOf } from "./findings.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  caseWhen,
  deletedBy,
  identityOf,
  isGiven,
  joined,
  laterNote,
  layer,
  line,
  PAGE,
  pageAt,
  sentences,
  shortly,
  stakesOf,
  stoodAs,
  type Turned,
} from "./parts.ts";
import { type Floor, reaches } from "./strength.ts";

/** The case, and beside it what published editions say of each question it asks of (`askedOf`), then the weekly seals
 *  opened for it. */
type Read = { readonly given: CasePage; readonly each: readonly Reading<FindingPage | SealsPage>[] };
type Reads = {
  readonly page?: Read;
  readonly checker?: CheckerPage;
  readonly held?: FingerprintPage;
  readonly cases?: CasesPage;
};
type Memory = {
  readonly floor: Floor | null;
  readonly printing: boolean;
  readonly signature: SignatureCheck | null;
  readonly held: HeldFile | null;
  readonly turned: Turned;
};
type Shown = ScreenView<Reads, Memory>;

/** The edition an address names: `null` for the newest, and one no case has where what it names is no number, so that a
 *  mistaken address is never answered with another edition. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
const editionAt = ({ within }: Address): number | null =>
  within === null ? null : /^[1-9][0-9]{0,8}$/.test(within) ? Number(within) : 0;

const questionsOf = ({ findings }: CasePage): readonly string[] =>
  isGiven(findings) ? findings.flatMap((one) => (isGiven(one) && isGiven(one.question) ? [one.question] : [])) : [];
/** What a case's facts are looked up in. */
const heldIn = (facts: Facts | null) => ({
  findings: facts?.findings ?? null,
  chain: facts?.chain ?? null,
  materials: facts?.materials ?? null,
});
/** The questions asked after: those of its findings, and those they were divided from or beside. */
const askedOf = (page: CasePage): readonly string[] => [
  ...new Set([...questionsOf(page), ...dividedElsewhere(heldIn(factsOf(page.edition)))]),
];
const beside = (page: CasePage): readonly Ask<FindingPage | SealsPage>[] => [
  ...askedOf(page).map((question) => look(OPS.readPublishedFinding, { question, after: null, limit: PAGE })),
  look(OPS.readOpenedSeals, {
    case: page.edition.case,
    edition: page.edition.edition,
    after: null,
    limit: PAGE,
  }),
];

/** What the case is called: its title, or `null` where it can't be said. */
const titleOf = (facts: Facts | null): View | null =>
  facts === null || isWithheld(facts.title) ? null : called(facts.title as string);

/** The case's name, its edition, when that was signed and when it was published, and its other editions. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
function headOf({ edition, editions }: CasePage, facts: Facts | null): View {
  const title = facts !== null && isWithheld(facts.title) ? withheldBy(facts.title.by) : titleOf(facts);
  return heading(
    "screen.published.purpose",
    title === null ? "screen.published.title" : { thing: title, card: [] },
    joined(
      [
        said({ key: "screen.published.edition", values: { edition: edition.edition } }),
        together(said("screen.published.signed-on"), called(" "), caseWhen(edition.signedAt)),
        together(said("screen.published.published-on"), called(" "), moment(edition.publishedAt)),
        ...editions
          .filter((one) => one.edition !== edition.edition)
          .map((one) => {
            const stood = stoodAs(one.standing);
            return together(
              link(
                editionAddress({ case: edition.case, edition: one.edition }),
                said({ key: "screen.published.edition", values: { edition: one.edition } }),
              ),
              stood === null ? null : together(called(" "), stood),
            );
          }),
      ],
      " · ",
    ),
    { as: "published" },
  );
}

/** A document of the edition by its title, where its text states one that may be shown, and by its fingerprint. */
function namedIn(facts: Facts | null, material: string): View {
  const all = facts === null ? null : told(facts.materials);
  const one = (all ?? []).find((held) => !isWithheld(held) && held.sha256 === material);
  const title = one === undefined || isWithheld(one) ? null : (told(one.title) as string | null);
  return title === null ? shortly(material) : together(called(title), called(" "), shortly(material));
}

/** The document whose files a path of the case file is one of, by the fingerprint the text states of it, or `null` for
 *  the path of anything else. */
const documentAt = (path: string): string | null =>
  /^materials\/([0-9a-f]{64})\/(?:original|copy|extracted-text\.json)$/.exec(path)?.[1] ?? null;

/** What stands in the place of each document destroyed alone in the edition, or withheld from it now by an order: what
 *  was done, on what ground, and why, or the entry that says it. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const goneFrom = ({ edition: { case: id, standing } }: CasePage): Gone =>
  new Map([
    ...standing.withheld.flatMap(({ part, by }) => {
      const material = part.part === "material" ? part.material : part.part === "file" ? documentAt(part.path) : null;
      const why = standing.stamps.flatMap((one) =>
        one.is === "ordered" && one.by.case === by.case && one.by.entry === by.entry ? [one.why] : [],
      )[0];
      return material === null
        ? []
        : [[material, layout("note", withheldBy(by), why === undefined ? null : reasoned(why))] as const];
    }),
    ...standing.stamps.flatMap((stamp) =>
      stamp.is === "document_deleted"
        ? [
            [
              stamp.material,
              layout(
                "note",
                said(codeWord("public-docket", stamp.ground)),
                called(". "),
                deletedBy({ case: id as EntryRef["case"], entry: stamp.entry }),
              ),
            ] as const,
          ]
        : [],
    ),
  ]);

/** Why something was done, in its entry's words, or the order that withholds that entry. */
const reasoned = (why: string | { readonly withheld: EntryRef }): View =>
  together(called(" · "), typeof why === "string" ? called(why) : withheldBy(why.withheld));

/** What an order did, and to which parts: a document by its title, everything else by what it is. */
const orderedTo = ({ effect, parts }: Extract<Stamp, { readonly is: "ordered" }>, facts: Facts | null): View => {
  const kinds = [...new Set(parts.flatMap(({ part }) => (part === "material" ? [] : [part])))];
  const materials = [...new Set(parts.flatMap((one) => (one.part === "material" ? [one.material] : [])))];
  return together(
    said(codeWord("public-docket", effect)),
    called(": "),
    joined(
      [...materials.map((one) => namedIn(facts, one)), ...kinds.map((one) => said(codeWord("public-docket", one)))],
      ", ",
    ),
  );
};

/** What has become of the edition: a newer one, said and never followed; and each stamp, with the entry that put it. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const stampOf = (caseId: string, stamp: Stamp, facts: Facts | null): View => {
  const [entry, reason] =
    stamp.is === "ordered"
      ? [entryAddress(stamp.by), stamp.why]
      : [entryAddress({ case: caseId, entry: stamp.entry }), stamp.reason];
  return paragraph(
    changed(codeWord("public-docket", stamp.is)),
    called(" "),
    stamp.is === "document_deleted"
      ? together(
          namedIn(facts, stamp.material),
          called(" · "),
          said(codeWord("public-docket", stamp.ground)),
          called(" · "),
        )
      : stamp.is === "ordered"
        ? together(called("· "), orderedTo(stamp, facts), called(" · "))
        : null,
    moment(stamp.at),
    called(" · "),
    link(entry, said("screen.published.stamp-entry")),
    reasoned(reason),
    stamp.is !== "ordered" || stamp.endedBy.length === 0
      ? null
      : together(
          called(" · "),
          said("screen.published.order-ended"),
          called(" "),
          joined(
            stamp.endedBy.map((ended) =>
              link(
                entryAddress({ case: stamp.by.case, entry: ended }),
                said({ key: "screen.docket-public.entry", values: { n: ended } }),
              ),
            ),
            ", ",
          ),
        ),
  );
};
/** For whoever would build on the edition: that something was taken from it, that its conclusions weren't changed, and
 *  which later edition to rely on instead. What was done and why stands in the stamps above it. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
const toBuildOn = ({ edition: { case: id }, removed }: CasePage): readonly View[] =>
  removed === null
    ? []
    : [
        paragraph(
          sentences(
            changed("screen.published.removed"),
            said(codeWord("publication", removed.conclusions)),
            removed.next === null
              ? said("screen.published.removed-none")
              : sentences(
                  together(
                    said("screen.published.removed-next"),
                    called(" "),
                    link(
                      editionAddress({ case: id, edition: removed.next }),
                      said({ key: "screen.published.edition", values: { edition: removed.next } }),
                    ),
                    called("."),
                  ),
                  said("screen.published.removed-next-differs"),
                ),
          ),
        ),
      ];
/** All of that, below what may be missing of it here. */
const standingOf = (page: CasePage, facts: Facts | null): readonly View[] => {
  const later = laterNote(page.laterMissing);
  return [...(later === null ? [] : [later]), ...stampsOf(page, facts), ...toBuildOn(page)];
};
const stampsOf = ({ edition: { case: id, edition, standing } }: CasePage, facts: Facts | null): readonly View[] => [
  ...(standing.newest !== null && standing.newest !== edition
    ? [
        paragraph(
          changed("screen.published.superseded"),
          called(" "),
          link(
            editionAddress({ case: id, edition: standing.newest }),
            said({ key: "screen.published.edition", values: { edition: standing.newest } }),
          ),
        ),
      ]
    : []),
  ...standing.stamps.map((stamp) => stampOf(id, stamp, facts)),
];

/** Whose work it is, and how to read it. */
// canon:jdkw13 — The public reader is spoken to from zero, layer by layer, never sold to
const howToRead = ({ identity, edition, matterStake }: CasePage, printing: boolean): View =>
  together(
    layout(
      "explain",
      said("screen.published.work-of"),
      called(" "),
      identityOf(identity),
      called(". "),
      said("screen.published.two-strengths"),
      edition.displayName === null
        ? null
        : together(called(" "), said({ key: "screen.published.name-then", values: { name: edition.displayName } })),
    ),
    layer(
      printing,
      "how-to-read",
      "screen.published.how-to-read",
      list([
        said("screen.published.read-role"),
        said("screen.published.read-capture"),
        said("screen.published.read-connection"),
        said("screen.published.read-testimony"),
        said("screen.published.read-check"),
      ]),
    ),
    stakesOf(identity, matterStake),
  );

/** Corrections, withdrawals and orders are the docket's. */
const docketOf = ({ edition, docketEntries }: CasePage): View =>
  article({
    key: "docket",
    over: "screen.published.corrections",
    body: together(
      paragraph(
        docketEntries === 0
          ? said("screen.published.corrections-none")
          : together(said("screen.published.corrections-some"), called(" "), figure(docketEntries)),
      ),
      paragraph(link(docketAddress(edition.case), said("screen.published.to-docket"))),
    ),
  });

/** The findings that reach what the reader asks for, or all of them. */
function findingsOf(view: Shown, page: CasePage, facts: Facts | null, publishedOf: PublishedOf): ViewPart {
  const { floor, printing } = view.memory;
  const { findings } = page;
  if (!isGiven(findings)) return "withheld" in findings ? withheldBy(findings.withheld) : deletedBy(findings.deleted);
  const held = heldIn(facts);
  return findings.flatMap((opening, at) => {
    if (!isGiven(opening)) return floor === null ? [withheldBy(opening.withheld)] : [];
    if (floor !== null && !reaches(opening, floor)) return [];
    return [findingOf(page, held, opening, at, publishedOf, printing)];
  });
}

const LETTERS = ["C", "B", "A"] as const;
const asLetter = (value: string | null): Floor["capture"] => LETTERS.find((one) => one === value) ?? null;

/** Where a reader names the weakest they take on each side. */
const minimum = ({ remember }: Shown): View => {
  const side = (
    name: "floor-capture" | "floor-connection",
    label: "screen.published.held-well" | "screen.published.linked-firmly",
  ) =>
    field({
      name,
      label,
      takes: {
        one: [
          { value: "none", words: said("screen.published.floor-none") },
          ...LETTERS.map((value) => ({ value, words: said(`screen.published.floor-${value}` as const) })),
        ],
      },
      choices: "menu",
    });
  return section(
    "screen.published.floor",
    form(
      layout("note", said("screen.published.floor-says")),
      side("floor-capture", "screen.published.held-well"),
      side("floor-connection", "screen.published.linked-firmly"),
      layout(
        "acts",
        press({
          label: "screen.published.floor-go",
          means: "screen.published.floor-means",
          does: ({ chosen }) => {
            const floor = {
              capture: asLetter(chosen("floor-capture")),
              connection: asLetter(chosen("floor-connection")),
            };
            remember({ floor: floor.capture === null && floor.connection === null ? null : floor });
          },
        }),
      ),
    ),
    { means: "screen.published.floor-means" },
  );
};

const wholeAgain = ({ remember }: Shown, tone?: "primary"): View =>
  press({
    label: "screen.published.whole",
    means: "screen.published.whole-means",
    icon: "back",
    ...(tone !== undefined && { tone }),
    does: () => remember({ floor: null, printing: false }),
  });
const toPrint = ({ remember }: Shown): View =>
  press({
    label: "screen.published.print",
    means: "screen.published.print-means",
    does: () => remember({ printing: true }),
  });

/** How many findings a reader's own view shows of how many. */
function partly(page: CasePage, floor: Floor): View {
  const all = isGiven(page.findings) ? page.findings : [];
  const shown = all.filter((one) => isGiven(one) && reaches(one, floor)).length;
  return together(
    paragraph(
      said({
        key: "screen.published.filtered",
        values: { capture: floor.capture ?? "–", connection: floor.connection ?? "–" },
      }),
      called(" "),
      said({ key: "screen.published.filtered-count", values: { shown, all: all.length } }),
      called(" "),
      said("screen.published.filtered-signed"),
    ),
    shown === 0 ? layout("note", said("screen.published.filtered-none")) : null,
  );
}

/** The weekly seals opened for the edition, with what they do not prove. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
const sealsOf = (reading: Reading<SealsPage> | undefined): ViewPart =>
  reading === undefined
    ? null
    : section(
        "screen.published.seals",
        state(reading, ({ openings, next }) =>
          !isGiven(openings)
            ? "withheld" in openings
              ? withheldBy(openings.withheld)
              : deletedBy(openings.deleted)
            : together(
                openings.length === 0
                  ? layout("note", said("screen.published.seals-none"))
                  : list(
                      openings.map((one) =>
                        isGiven(one)
                          ? line(
                              identifier(one.week),
                              together(said("screen.published.seal-opened"), called(" "), moment(one.openedAt)),
                              link(fileAt(one.sha256), said("screen.published.seal-file")),
                            )
                          : withheldBy(one.withheld),
                      ),
                    ),
                next === null ? null : layout("note", said("screen.published.seals-more")),
                layout("note", said("screen.published.seals-prove")),
                layout(
                  "small",
                  link(specificationAt("civicsmith-weekly-seal/1"), said("screen.published.specification")),
                ),
              ),
        ),
        { means: "screen.published.seals-means" },
      );

/** The page as it was signed, whole, but for its last line, which says the same again for a program to read; and where an
 *  order withholds part of it, all the rest that it states, field by field. */
const signedText = ({ edition: { document } }: CasePage, facts: Facts | null): ViewPart =>
  document.shown === "whole"
    ? pageText({
        passages: document.text
          .trimEnd()
          .split("\n")
          .slice(0, -1)
          .flatMap((text, at) => (text.trim() === "" ? [] : [{ key: String(at), text }])),
      })
    : facts === null
      ? layout("note", said("screen.published.text-not-shown"))
      : together(
          layout("note", said("screen.published.text-in-part")),
          fieldsOf(facts),
          layout("small", link(specificationAt("civicsmith-case/1"), said("screen.published.specification"))),
        );

/** Everything the case states, in the order a reader can stop early in. */
function contentsOf(view: Shown, { given: page, each: others }: Read, facts: Facts | null): View {
  const { printing, floor } = view.memory;
  const asked = askedOf(page);
  const publishedOf: PublishedOf = (question) => {
    const at = asked.indexOf(question);
    return at < 0 ? null : ((others[at] ?? null) as Reading<FindingPage> | null);
  };
  const findings = findingsOf(view, page, facts, publishedOf);
  if (floor !== null) return together(findings);
  const seals = others.at(-1) as Reading<SealsPage> | undefined;
  return together(
    findings,
    beneathOf(heldIn(facts), printing, publishedOf),
    docketOf(page),
    facts === null
      ? null
      : together(
          peopleOf(facts),
          accountOf(facts),
          timelineOf(facts),
          section("screen.published.details", detailsOf(facts)),
          leftOutOf(facts),
          contradictionsOf(facts),
          lensOf(facts, printing),
          section("screen.published.evidence", evidenceOf(facts, printing, goneFrom(page)), {
            means: "screen.published.evidence-means",
          }),
          restOf(facts, printing),
        ),
    sealsOf(seals),
    printing
      ? section("screen.published.signed-text", signedText(page, facts))
      : fold("signed-text", "screen.published.signed-text", signedText(page, facts)),
  );
}

/** The case to print: every layer open, the signed text whole, and at its foot who signed it and whether it is whole.
 *  What is about the printing itself stays on the screen. */
function toBePrinted(view: Shown, read: Read, facts: Facts | null): View {
  const { floor } = view.memory;
  const page = read.given;
  return together(
    layout(
      "onscreen",
      layout("note", said("screen.published.print-says")),
      layout(
        "acts",
        press({
          label: "screen.published.print",
          means: "screen.published.print-now-means",
          tone: "primary",
          does: () => view.print(),
        }),
        wholeAgain(view),
      ),
    ),
    headOf(page, facts),
    howToRead(page, true),
    ...standingOf(page, facts),
    floor === null ? null : partly(page, floor),
    contentsOf(view, read, facts),
    signatureSection(page, facts, asked(view.readings.checker), view.memory.signature),
    layout("small", said(floor === null ? "screen.published.print-whole" : "screen.published.print-part")),
    page.address === null ? null : layout("small", identifier(page.address)),
  );
}

function shown(view: Shown, read: Read): View {
  const { memory, remember } = view;
  const page = read.given;
  const facts = factsOf(page.edition);
  if (memory.printing) return toBePrinted(view, read, facts);
  if (memory.floor !== null)
    return together(
      headOf(page, facts),
      ...standingOf(page, facts),
      partly(page, memory.floor),
      layout("acts", wholeAgain(view, "primary"), toPrint(view)),
      contentsOf(view, read, facts),
    );
  return together(
    headOf(page, facts),
    ...standingOf(page, facts),
    howToRead(page, false),
    contentsOf(view, read, facts),
    layout(
      "acts",
      checkButton(page, (signature) => remember({ signature })),
      toPrint(view),
    ),
    filesOf(page),
    signatureSection(page, facts, asked(view.readings.checker), memory.signature),
    isGiven(page.findings) && page.findings.length > 0 ? minimum(view) : null,
    fileSection(page, facts, memory.held, asked(view.readings.held), (held) => remember({ held })),
  );
}

/** What stands at the foot of the page: the team's short name, that an owner signed, and the edition's digest. */
const footOf = ({ readings }: Shown): ViewPart => {
  const page = asked(readings.page);
  if (page.is !== "read") return null;
  const { identity, edition } = page.value.given;
  return line(
    typeof identity.team === "string" ? null : identifier(identity.team.slug),
    said("screen.published.foot-signed"),
    shortly(edition.sha256),
  );
};

const screenOf = (id: "published" | "published-edition", at: readonly string[]): Screen<Reads, Memory> => ({
  id,
  at,
  frame: "published",
  title: "screen.published.title",
  named: ({ address, readings }) => {
    if (address.subject === null) return said("screen.cases.title");
    const page = asked(readings.page);
    return page.is === "read" ? titleOf(factsOf(page.value.given.edition)) : null;
  },
  path: ({ address }) => (address.subject === null ? [] : [toCases]),
  memory: { floor: null, printing: false, signature: null, held: null, turned: [] },
  asks: (address, { held, turned }) =>
    address.subject === null
      ? { cases: look(OPS.listCases, { project: null, after: pageAt(turned), limit: PAGE }) }
      : {
          page: eachOf(look(OPS.readCase, { case: address.subject, edition: editionAt(address) }), beside),
          checker: look(OPS.readCheckerPage, {}),
          ...(held !== null && "sha256" in held && { held: look(OPS.checkFingerprint, { sha256: held.sha256 }) }),
        },
  // A reader who prints from their browser's own menu gets the whole case too, and the page as it was after it.
  begins: ({ window, remember }) => {
    const before = (): void => remember({ printing: true });
    const after = (): void => remember({ printing: false });
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  },
  foot: footOf,
  draw: (view) => {
    if (view.address.subject === null)
      return casesOf(asked(view.readings.cases), view.memory.turned, (turned) => view.remember({ turned }));
    const page = asked(view.readings.page);
    return page.is === "read"
      ? shown(view, page.value)
      : together(
          heading("screen.published.purpose", "screen.published.title"),
          state(page, () => null),
        );
  },
});

// canon:bas156 — Published case
export const publishedCase = screenOf("published", AT.case);
export const publishedEdition = screenOf("published-edition", AT.edition);
