// A published case, as anyone reads it, at the edition its address names or at its newest.

import { codeWord } from "@civicsmith/edge-words";
import type { Stamp } from "@civicsmith/slice-public-docket";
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
import { accountOf, contradictionsOf, detailsOf, leftOutOf, lensOf, peopleOf, restOf, timelineOf } from "./about.ts";
import { AT, docketAddress, editionAddress, entryAddress, fileAt, specificationAt } from "./addresses.ts";
import { casesOf, toCases } from "./cases.ts";
import { checkButton, fileSection, filesOf, type HeldFile, type SignatureCheck, signatureSection } from "./checking.ts";
import { materialOf } from "./cites.ts";
import { evidenceOf } from "./evidence.ts";
import { type Facts, factsOf } from "./facts.ts";
import { type AgainstOf, beneathOf, dividedElsewhere, findingOf, type PublishedOf } from "./findings.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  becameOf,
  caseWhen,
  deletedBy,
  identityOf,
  joined,
  laterNote,
  layer,
  line,
  newerShown,
  noEntry,
  PAGE,
  pageAt,
  shortly,
  stakesOf,
  type Turned,
  toBuildOn,
} from "./parts.ts";
import { actsOf, againstIn, correctionsOf, type Shown as RuleShown, restingOn, type Stated } from "./rules.ts";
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
  readonly rule: RuleShown | null;
};
type Shown = ScreenView<Reads, Memory>;

/** The edition an address names: `null` for the newest, and one no case has where what it names is no number, so that a
 *  mistaken address is never answered with another edition. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
const editionAt = ({ within }: Address): number | null =>
  within === null ? null : /^[1-9][0-9]{0,8}$/.test(within) ? Number(within) : 0;

/** The questions asked after: those of its findings, and those they were divided from or beside. */
const askedOf = (page: CasePage): readonly string[] => [
  ...new Set<string>([...page.findings.map(({ question }) => question), ...dividedElsewhere(factsOf(page.edition))]),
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

/** The case's name, its edition, when that was signed and when it was published; and beneath, its other editions. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
export const headOf = (page: CasePage, { title }: Facts): View =>
  together(
    heading(
      "screen.published.purpose",
      { thing: called(title), card: [] },
      line(
        said({ key: "screen.published.edition", values: { edition: page.edition.edition } }),
        together(said("screen.published.signed-on"), called(" "), caseWhen(page.edition.signedAt)),
        together(said("screen.published.published-on"), called(" "), moment(page.edition.publishedAt)),
      ),
      { as: "published" },
    ),
    othersOf(page),
  );
/** The other editions, each with what became of it in brackets right behind it, so that nobody takes that as said of this
 *  one. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
function othersOf({ edition: { case: id, edition }, editions }: CasePage): View | null {
  const others = editions.filter((one) => one.edition !== edition);
  return others.length === 0
    ? null
    : paragraph(
        said("screen.published.other-editions"),
        called(" "),
        joined(
          others.map((one) => {
            const stood = becameOf(one.standing);
            return together(
              link(
                editionAddress({ case: id, edition: one.edition }),
                said({ key: "screen.published.edition", values: { edition: one.edition } }),
              ),
              stood === null ? null : together(called(" ("), stood, called(")")),
            );
          }),
          "; ",
        ),
      );
}

/** A document of the edition by its title, where its text states one, and by its fingerprint. */
function namedIn(facts: Facts, material: string): View {
  const title = materialOf(facts, material)?.title ?? null;
  return title === null ? shortly(material) : together(called(title), called(" "), shortly(material));
}

/** What stands in the place of each document destroyed alone in the edition: that it was, on what ground, and the entry
 *  that says why. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function goneFrom({ edition: { standing }, documentsTaken }: CasePage): ReadonlyMap<number, View> {
  const gone = new Map<number, View>();
  for (const { at, deleted } of documentsTaken) {
    const stamp = standing.stamps.find((one) => one.is === "document_deleted" && one.entry === deleted.entry);
    const note = layout(
      "note",
      stamp?.is === "document_deleted" ? together(said(codeWord("public-docket", stamp.ground)), called(". ")) : null,
      deletedBy(deleted),
    );
    gone.set(at, together(gone.get(at) ?? null, note));
  }
  return gone;
}

/** What has become of the edition: a newer one, said and never followed; and each stamp, with the entry that put it. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const stampOf = (caseId: string, stamp: Stamp, facts: Facts): View =>
  paragraph(
    changed(codeWord("public-docket", stamp.is)),
    called(" "),
    stamp.is === "document_deleted"
      ? together(
          namedIn(facts, stamp.material),
          called(" · "),
          said(codeWord("public-docket", stamp.ground)),
          called(" · "),
        )
      : null,
    moment(stamp.at),
    called(" · "),
    link(entryAddress({ case: caseId, entry: stamp.entry }), said("screen.published.stamp-entry")),
    called(" · "),
    called(stamp.reason),
  );
/** All of that, below what may be missing of it here. */
const standingOf = (page: CasePage, facts: Facts): readonly View[] => {
  const later = laterNote(page.laterMissing);
  const build = toBuildOn(page.edition, page);
  return [
    ...(later === null ? [] : [later]),
    ...stampsOf(page, facts),
    ...(build === null ? [] : [paragraph(build)]),
    ...correctionsOf(facts, page.listsCorrected),
  ];
};
const stampsOf = ({ edition: { case: id, edition, standing } }: CasePage, facts: Facts): readonly View[] => [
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

/** Corrections and withdrawals are the docket's; while it has no entry, each newer edition is told of here. */
const docketOf = ({ edition, editions, docketEntries, laterMissing }: CasePage): View => {
  const newer = docketEntries > 0 ? [] : editions.filter((one) => one.edition > edition.edition);
  return article({
    key: "docket",
    over: "screen.published.corrections",
    body: together(
      newerShown(edition.case, newer),
      paragraph(
        docketEntries === 0
          ? said(noEntry(laterMissing, newer.length > 0))
          : together(
              said(
                laterMissing === null ? "screen.published.corrections-some" : "screen.published.corrections-some-here",
              ),
              called(" "),
              figure(docketEntries),
            ),
      ),
      paragraph(link(docketAddress(edition.case), said("screen.published.to-docket"))),
    ),
  });
};

/** The findings that reach what the reader asks for, or all of them. */
const findingsOf = (
  view: Shown,
  page: CasePage,
  facts: Facts,
  publishedOf: PublishedOf,
  againstOf: AgainstOf,
): ViewPart => {
  const { floor, printing } = view.memory;
  return page.findings.flatMap((opening, at) =>
    floor !== null && !reaches(opening, floor)
      ? []
      : [findingOf(page, facts, opening, at, publishedOf, againstOf, printing)],
  );
};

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
            remember({ floor: floor.capture === null && floor.connection === null ? null : floor, rule: null });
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
    does: () => remember({ printing: true, rule: null }),
  });

/** How many findings a reader's own view shows of how many. */
function partly(page: CasePage, floor: Floor): View {
  const all = page.findings;
  const shown = all.filter((one) => reaches(one, floor)).length;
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
          together(
            openings.length === 0
              ? layout("note", said("screen.published.seals-none"))
              : list(
                  openings.map((one) =>
                    line(
                      identifier(one.week),
                      together(said("screen.published.seal-opened"), called(" "), moment(one.openedAt)),
                      link(fileAt(one.sha256), said("screen.published.seal-file")),
                    ),
                  ),
                ),
            next === null ? null : layout("note", said("screen.published.seals-more")),
            layout("note", said("screen.published.seals-prove")),
            layout("small", link(specificationAt("civicsmith-weekly-seal/1"), said("screen.published.specification"))),
          ),
        ),
        { means: "screen.published.seals-means" },
      );

/** The page as it was signed, whole, but for its last line, which says the same again for a program to read. */
const signedText = ({ edition: { document } }: CasePage): View =>
  pageText({
    passages: document.text
      .trimEnd()
      .split("\n")
      .slice(0, -1)
      .flatMap((text, at) => (text.trim() === "" ? [] : [{ key: String(at), text }])),
  });

/** What the acts of the edition are drawn from. */
function statedIn({ memory, remember }: Shown, page: CasePage, facts: Facts): Stated {
  const { printing, floor, rule } = memory;
  const gone = new Set(page.documentsTaken.flatMap(({ at }) => facts.materials[at]?.sha256 ?? []));
  const bring: Stated["toRule"] = (at) => remember({ rule: { ...at, times: (rule?.times ?? 0) + 1 } });
  return {
    facts,
    corrected: page.listsCorrected,
    gone,
    published: true,
    printing,
    shown: rule,
    // While only findings of a strength are shown no act is, so nothing leads to one.
    toRule: floor !== null ? null : printing ? "named" : bring,
  };
}

/** Everything the case states, in the order a reader can stop early in. */
function contentsOf(view: Shown, { given: page, each: others }: Read, facts: Facts): View {
  const { printing, floor, rule } = view.memory;
  const asked = askedOf(page);
  const publishedOf: PublishedOf = (question) => {
    const at = asked.indexOf(question);
    return at < 0 ? null : ((others[at] ?? null) as Reading<FindingPage> | null);
  };
  const stated = statedIn(view, page, facts);
  const againstOf: AgainstOf = (finding) => againstIn(stated, page.againstOffice, finding);
  const findings = findingsOf(view, page, facts, publishedOf, againstOf);
  if (floor !== null) return together(findings);
  const seals = others.at(-1) as Reading<SealsPage> | undefined;
  return together(
    findings,
    beneathOf(facts, printing, againstOf, publishedOf),
    actsOf(stated),
    docketOf(page),
    peopleOf(facts),
    accountOf(facts),
    timelineOf(facts),
    section("screen.published.details", detailsOf(facts)),
    leftOutOf(facts),
    contradictionsOf(facts),
    lensOf(facts, printing),
    section("screen.published.evidence", evidenceOf(facts, printing, goneFrom(page), restingOn(facts)), {
      means: "screen.published.evidence-means",
    }),
    restOf(facts, printing, rule),
    sealsOf(seals),
    printing
      ? section("screen.published.signed-text", signedText(page))
      : fold("signed-text", "screen.published.signed-text", signedText(page)),
  );
}

/** The case to print: every layer open, the signed text whole, and at its foot who signed it and whether it is whole.
 *  What is about the printing itself stays on the screen. */
function toBePrinted(view: Shown, read: Read, facts: Facts): View {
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
    page.findings.length > 0 ? minimum(view) : null,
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
    return page.is === "read" ? called(factsOf(page.value.given.edition).title) : null;
  },
  path: ({ address }) => (address.subject === null ? [] : [toCases]),
  memory: { floor: null, printing: false, signature: null, held: null, turned: [], rule: null },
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
    const before = (): void => remember({ printing: true, rule: null });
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
