// What Public registers reads and remembers, and how a filter of rows is asked for and said.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Address,
  type Ask,
  called,
  day,
  each,
  field,
  figure,
  type Given,
  look,
  type Missing,
  moment,
  type Phrase,
  type Reading,
  type RefusalCame,
  refreshed,
  type ScreenView,
  said,
  taken,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Chosen, type Looking, lookedFor } from "./choosing.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, isProject, joined, pageAt, space, type Turned } from "./parts.ts";
import type { Covering, Stated } from "./registers-files.ts";

export type Register = Answer<"registers">["items"][number];
export type Import = Answer<"imports">["items"][number];
export type Plan = Answer<"readPlan">;
export type Filter = Plan["filter"];
export type Cut = NonNullable<Import["last"]["cut"]>;
export type Row = Answer<"searchRegisters">["items"][number];
export type HeldFile = Answer<"filesOfRegister">["items"][number];
export type Between = Answer<"rowsBetween">;
export type Figure = Register["bytes"];
export type Column = Register["columns"][number];
export type Role = Extract<Column, { readonly keeps: true }>["role"];
export type IdentifierIs = Register["asksOne"][number];
export type FoundFile = Answer<"lookAtRegister">;
type Order = "latest" | "largest" | "as_filed";

export type Sought = { readonly registers: readonly string[] | null; readonly filter: Filter; readonly order: Order };
export type Labeled = readonly { readonly id: string; readonly label: string | null }[];

export type Reads = {
  readonly project: Answer<"projectStanding">;
  /** The team's own time zone, in which a day that a member dates a file by is placed. */
  readonly zone: Answer<"teamZone">;
  readonly all: Answer<"registers">;
  /** With where the member stands in the projects they were brought in for, which gives their names. */
  readonly imports: {
    readonly given: Answer<"imports">;
    readonly each: readonly Reading<Answer<"projectStanding">>[];
  };
  readonly prefill: Answer<"prefillFilter">;
  readonly plan: Plan;
  readonly found: { readonly given: Answer<"searchRegisters">; readonly each: readonly Reading<Labeled>[] };
  readonly questions: Answer<"questions">;
  readonly files: Answer<"filesOfRegister">;
  readonly between: Between;
  /** One row with its versions, and the rows of the same entry. */
  readonly opened: { readonly given: Answer<"readRow">; readonly each: readonly Reading<Answer<"readRow">>[] };
  readonly looked: Answer<"search">;
  readonly followed: Answer<"follows">;
  readonly services: Answer<"alertServices">;
  readonly alerts: Answer<"alerts">;
};
export type Memory = {
  /** The pages turned to of the registers, of the numbers watched and of the alerts. */
  readonly listedOn: Turned;
  readonly followedOn: Turned;
  readonly alertsOn: Turned;
  /** The register that is brought in, `null` until one is chosen here, when the one the address names stands. */
  readonly register: string | null;
  readonly plan: Plan | null;
  /** What the member said of the files of the plan as it was last worked out; and what is chosen now of what each file
   *  asked about covers, by its fields' name. */
  readonly stated: readonly Stated[];
  readonly covering: Readonly<Record<string, Covering>>;
  readonly begun: { readonly stood: boolean } | null;
  readonly document: Chosen | null;
  readonly looking: Looking;
  /** The register whose site has to be asked even for rows from a document, as an act that asks none was refused: for
   *  that one the acts that say they go out are offered in its place. `null` for none met. */
  readonly siteNeeded: string | null;
  readonly turned: Turned;
  /** The import that is read again from a newer document, and that document. */
  readonly again: string | null;
  readonly newer: Chosen | null;
  /** Searching what is held: in which register, what was asked, and the page. */
  readonly within: string | null;
  readonly sought: Sought | null;
  readonly on: Turned;
  /** The passages chosen for where a file's source says how final it is, by its fields' name. */
  readonly passages: Readonly<Record<string, Chosen | null>>;
  /** The register whose files are shown, and the page; the file a member is saying something of (`settlingAt`), which
   *  may stand in the list of files and under an import; the one chosen to be set
   *  beside another; the two that stand side by side, which of their rows, and the page. */
  readonly filesOf: string | null;
  readonly filesOn: Turned;
  readonly settling: string | null;
  readonly first: HeldFile | null;
  readonly pair: { readonly first: string; readonly second: string } | null;
  readonly did: Between["items"][number]["did"];
  readonly pairOn: Turned;
  /** The differences made something to cite, by the two files and the row. */
  readonly differs: readonly string[];
  /** The row whose versions are shown, and the page. */
  readonly opened: string | null;
  readonly openedOn: Turned;
  /** The rows, or versions of one, made something to cite, and those cited in a question, each by its key; and what
   *  stands open under a row. */
  readonly cited: readonly string[];
  readonly legs: readonly string[];
  readonly matching: { readonly row: string; readonly heading: string } | null;
  readonly entity: Chosen | null;
  /** What came of removing a row, or a register's older words, for good. */
  readonly removed: Answer<"removeRow"> | null;
  readonly expunged: Answer<"expungeRegisterWords"> | null;
  /** Watching by number: in which register. */
  readonly watching: string | null;
  /** What the member last asked to be watched and was watched already, so that what they gave with it was not taken. */
  readonly stood: "number" | "docket" | null;
  /** Naming a register: the one that is corrected; the document its file is looked at in, where it is not at an address;
   *  and what was found in the file, with the address it was looked at. */
  readonly naming: string | null;
  readonly fileIn: Chosen | null;
  readonly file: FoundFile | null;
  readonly fileAt: string | null;
  readonly named: string | null;
};
export const BEGINS: Memory = {
  listedOn: [],
  followedOn: [],
  alertsOn: [],
  register: null,
  plan: null,
  stated: [],
  covering: {},
  passages: {},
  begun: null,
  document: null,
  looking: null,
  siteNeeded: null,
  turned: [],
  again: null,
  newer: null,
  within: null,
  sought: null,
  on: [],
  filesOf: null,
  filesOn: [],
  settling: null,
  first: null,
  pair: null,
  did: "added",
  pairOn: [],
  differs: [],
  opened: null,
  openedOn: [],
  cited: [],
  legs: [],
  matching: null,
  entity: null,
  removed: null,
  expunged: null,
  watching: null,
  stood: null,
  naming: null,
  fileIn: null,
  file: null,
  fileAt: null,
  named: null,
};
export type RegistersView = ScreenView<Reads, Memory>;

/** The project what is brought in is for, where the screen was opened for one. */
export const projectOf = ({ subject, within }: Address): string | null =>
  within ?? (subject !== null && isProject(subject) ? subject : null);
export const registerOf = ({ subject }: Address, { register }: Memory): string | null =>
  register ?? (subject !== null && !isProject(subject) ? subject : null);

/** Whether what is asked of a register is done here, from a document that the record holds: its own act asks no site.
 *  One whose site turned out to be needed is asked for by the act that says so. */
export const isReadHere = ({ siteNeeded }: Memory, register: string, document: string | null): document is string =>
  document !== null && siteNeeded !== register;
/** Of an act that asks no site, refused since one would have to be asked: from then on that is offered, and said. */
export const metBy =
  ({ remember }: RegistersView, register: string) =>
  ({ code }: RefusalCame): void => {
    if (code === "site_needed") remember({ siteNeeded: register });
  };

/** The name by which the passage is looked for that says how final a file is, by the file's fields' name. */
export const passageFor = (name: string): string => `standing-${name}`;
const isPassage = (name: string): boolean => name.startsWith("standing-");
/** Where a file's form stands: in the list of a register's files, or under an import. */
export const settlingAt = (file: string, under: string | null): string => (under === null ? file : `${under}/${file}`);

const MANY = 200;
const PAGE = 25;
export function asks(address: Address, memory: Memory): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const project = projectOf(address);
  const register = registerOf(address, memory);
  const { looking } = memory;
  // The document that holds a register's file is known by the words in it as well as by its name.
  const looked = lookedFor(
    looking,
    looking?.for === "entity" ? ["subjects"] : isPassage(looking?.for ?? "") ? ["passages"] : ["documents", "passages"],
  );
  return {
    ...(project !== null && { project: look(OPS.projectStanding, { project }) }),
    zone: look(OPS.teamZone, {}),
    all: look(OPS.registers, { which: "all", after: pageAt(memory.listedOn), limit: MANY }),
    imports: each(
      refreshed(
        look(OPS.imports, {
          register: null,
          project: null,
          watched: false,
          after: pageAt(memory.turned),
          limit: PAGE,
        }),
      ),
      ({ items }) =>
        [...new Set(items.flatMap((one) => (one.for === "team" ? [] : [asText(one.for.project)])))].map((one) =>
          look(OPS.projectStanding, { project: one }),
        ),
    ),
    ...(project !== null && register !== null && { prefill: look(OPS.prefillFilter, { register, project }) }),
    ...(memory.plan !== null && { plan: refreshed(look(OPS.readPlan, { plan: asText(memory.plan.plan) })) }),
    ...(memory.sought !== null && {
      found: each(
        look(OPS.searchRegisters, { ...memory.sought, standing: false, after: pageAt(memory.on), limit: PAGE }),
        ({ items }): readonly Ask<Labeled>[] => {
          const ids = [...new Set(items.flatMap(({ matches }) => matches.map(({ entity }) => asText(entity))))];
          return ids.length === 0 ? [] : [taken(look(OPS.labelsOf, { ids }), (all): Labeled => all)];
        },
      ),
    }),
    ...((memory.sought !== null || memory.pair !== null) && {
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: MANY }),
    }),
    ...(memory.filesOf !== null && {
      files: look(OPS.filesOfRegister, {
        register: memory.filesOf,
        part: null,
        after: pageAt(memory.filesOn),
        limit: PAGE,
      }),
    }),
    ...(memory.pair !== null && {
      between: look(OPS.rowsBetween, { ...memory.pair, which: memory.did, after: pageAt(memory.pairOn), limit: PAGE }),
    }),
    ...(memory.opened !== null && {
      opened: each(look(OPS.readRow, { row: memory.opened, after: pageAt(memory.openedOn), limit: PAGE }), ({ row }) =>
        amendingOf(row)
          .slice(0, AMENDING_SHOWN)
          .map((other) => look(OPS.readRow, { row: other, after: null, limit: 1 })),
      ),
    }),
    ...(looked !== null && { looked }),
    followed: look(OPS.follows, {
      which: "all",
      of: "register_query",
      project: null,
      about: null,
      after: pageAt(memory.followedOn),
      limit: MANY,
    }),
    services: look(OPS.alertServices, {}),
    alerts: look(OPS.alerts, { project: null, after: pageAt(memory.alertsOn), limit: MANY }),
  };
}

/** The rows held of the same entry as a row: the one it amends and those that amend it. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const amendingOf = ({ amendment: { of, by } }: Row): readonly string[] =>
  [...(of === null || of === "not_held" ? [] : [of]), ...by].map(asText);
/** The most of them that are shown with a row. */
export const AMENDING_SHOWN = 20;

/** A register among those listed. */
export const registerIn = ({ all }: RegistersView["readings"], id: string | null): Register | null =>
  all.is === "read" ? (all.value.items.find(({ register }) => register === id) ?? null) : null;

/** When a register held was last read; or that nothing read of it has come to its end yet. */
export const lastReadSaid = (at: { readonly charAt: unknown } | null): View =>
  at === null
    ? said("screen.registers.read-not-ended")
    : together(said("screen.registers.read-on"), space, moment(asText(at)));

/** A figure, with how it was come by; or that it can't be told, and why. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const figureSaid = (given: Figure, of: Phrase): View =>
  given.figure === null
    ? together(said(of), called(": "), undetermined(said(codeWord("register-list", given.why))))
    : together(said(of), called(": "), figure(given.figure), called(", "), said(codeWord("register-list", given.how)));

// ---- which rows ----

const rolesOf = (registers: readonly Register[]): readonly Role[] =>
  registers.flatMap(({ columns }) => columns.flatMap((column) => (column.keeps ? [column.role] : [])));
const numbersIn = (registers: readonly Register[]): readonly IdentifierIs[] => [
  ...new Set(rolesOf(registers).flatMap((role) => (role.holds === "identifier" ? [role.is] : []))),
];

const linesOf = (all: readonly string[] | null | undefined): string => (all ?? []).join("\n");
/** The fields by which rows are chosen, those alone that the registers keep a column for. A number is asked for in one
 *  register, since two may give the same number to different people. What stands in them to begin with is there to be
 *  changed. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export function filterFields(name: string, registers: readonly Register[], starts: Filter | null): readonly View[] {
  const roles = rolesOf(registers).map(({ holds }) => holds);
  const some = (...holds: readonly Role["holds"][]): boolean => holds.some((one) => roles.includes(one));
  const several = (part: string, label: Phrase, help: Phrase, begins: string): View =>
    field({ name: `${name}-${part}`, label, help, takes: "lines", ...(begins !== "" && { starts: begins }) });
  const one = (part: string, label: Phrase, takes: "line" | "day", begins: string | null | undefined): View =>
    field({ name: `${name}-${part}`, label, takes, ...(begins && { starts: begins }) });
  return [
    ...(some("name", "organization")
      ? [several("names", "screen.registers.names", "screen.registers.names-help", linesOf(starts?.names))]
      : []),
    ...(some("organization")
      ? [
          several(
            "organizations",
            "screen.registers.organizations",
            "screen.registers.organizations-help",
            linesOf(starts?.organizations),
          ),
        ]
      : []),
    ...(some("amount")
      ? [
          one("least", "screen.registers.least", "line", starts?.amount?.from),
          one("most", "screen.registers.most", "line", starts?.amount?.to),
        ]
      : []),
    ...(some("day")
      ? [
          one("since", "screen.registers.since", "day", starts?.days?.from),
          one("until", "screen.registers.until", "day", starts?.days?.to),
        ]
      : []),
    ...(registers.length === 1 ? numbersIn(registers) : []).map((is) =>
      field({
        name: `${name}-number-${is}`,
        label: codeWord("following", is),
        help: "screen.registers.numbers-help",
        takes: "lines",
        ...(starts?.identifiers?.some((entry) => entry.is === is) && {
          starts: linesOf(starts.identifiers.filter((entry) => entry.is === is).map(({ value }) => value)),
        }),
      }),
    ),
    ...(some("place", "address")
      ? [several("places", "screen.registers.places", "screen.registers.places-help", linesOf(starts?.places))]
      : []),
    ...(some("entry_kind")
      ? [several("entries", "screen.registers.entries", "screen.registers.entries-help", linesOf(starts?.entryKinds))]
      : []),
  ];
}
/** The filter as the member left it: a field left empty asks nothing. */
export function filterOf(name: string, { typed }: Given, registers: readonly Register[]): Filter {
  const read = (part: string): string | null => typed(`${name}-${part}`).trim() || null;
  const several = (part: string): readonly string[] | null => {
    const all = typed(`${name}-${part}`)
      .split("\n")
      .map((one) => one.trim())
      .filter((one) => one !== "");
    return all.length === 0 ? null : all;
  };
  const between = (from: string | null, to: string | null) => (from === null && to === null ? null : { from, to });
  const amount = (part: string): string | null => read(part)?.replace(/[$,\s]/g, "") ?? null;
  const numbers = (registers.length === 1 ? numbersIn(registers) : []).flatMap((is) =>
    (several(`number-${is}`) ?? []).map((value) => ({ is, space: null, value })),
  );
  return {
    names: several("names"),
    organizations: several("organizations"),
    identifiers: numbers.length === 0 ? null : numbers,
    amount: between(amount("least"), amount("most")),
    days: between(read("since"), read("until")),
    places: several("places"),
    entryKinds: several("entries"),
  };
}
export const asksNothing = (filter: Filter): boolean => Object.values(filter).every((one) => one === null);

/** What a filter asks for, in a line. */
export function filterSaid(filter: Filter): View {
  if (asksNothing(filter)) return said("screen.registers.in-whole");
  const { names, organizations, identifiers, amount, days, places, entryKinds } = filter;
  const several = (label: Phrase, all: readonly string[] | null): View | null =>
    all === null ? null : together(said(label), called(": "), called(all.join(", ")));
  const between = (label: Phrase, bounds: Filter["amount"], show: (bound: string) => View): View | null =>
    bounds === null
      ? null
      : together(
          said(label),
          called(": "),
          bounds.from === null ? said("screen.registers.no-bound") : show(bounds.from),
          called(" – "),
          bounds.to === null ? said("screen.registers.no-bound") : show(bounds.to),
        );
  return joined(
    [
      several("screen.registers.names", names),
      several("screen.registers.organizations", organizations),
      ...(identifiers ?? []).map(({ is, value }) => together(said(codeWord("following", is)), space, called(value))),
      between("screen.registers.amounts", amount, called),
      between("screen.registers.days", days, day),
      several("screen.registers.places", places),
      several("screen.registers.entries", entryKinds),
    ],
    "; ",
  );
}
/** What was asked of a register: the filter and, where not every part of it was asked for, which parts. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const askedSaid = (
  { parts, filter }: { readonly parts: readonly string[] | null; readonly filter: Filter },
  register: Register | null,
): View =>
  joined(
    [
      filterSaid(filter),
      parts === null
        ? null
        : together(
            said("screen.registers.of-parts"),
            space,
            called(parts.map((part) => register?.parts.find((one) => one.part === part)?.name ?? part).join(", ")),
          ),
    ],
    "; ",
  );
/** Whether the registers read are part of all there are, so that one that isn't among them may still be listed. */
export const inPart = ({ memory, readings: { all } }: RegistersView): boolean =>
  memory.listedOn.length > 0 || (all.is === "read" && all.value.next !== null);
export const missing = (what: Phrase): Missing => ({ missing: what });
