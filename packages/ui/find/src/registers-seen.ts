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
  type Phrase,
  type Reading,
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

export type Register = Answer<"registers">["items"][number];
export type Import = Answer<"imports">["items"][number];
export type Plan = Answer<"readPlan">;
export type Filter = Plan["filter"];
export type Row = Answer<"searchRegisters">["items"][number];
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
  readonly all: Answer<"registers">;
  readonly imports: Answer<"imports">;
  readonly prefill: Answer<"prefillFilter">;
  readonly plan: Plan;
  readonly found: { readonly given: Answer<"searchRegisters">; readonly each: readonly Reading<Labeled>[] };
  readonly questions: Answer<"questions">;
  readonly looked: Answer<"search">;
  readonly followed: Answer<"follows">;
  readonly services: Answer<"alertServices">;
  readonly alerts: Answer<"alerts">;
};
export type Memory = {
  /** The register that is brought in, `null` until one is chosen here, when the one the address names stands. */
  readonly register: string | null;
  readonly plan: Plan | null;
  readonly begun: { readonly stood: boolean } | null;
  readonly document: Chosen | null;
  readonly looking: Looking;
  readonly turned: Turned;
  /** Searching what is held: in which register, what was asked, and the page. */
  readonly within: string | null;
  readonly sought: Sought | null;
  readonly on: Turned;
  /** What was made of rows: how each cited one is cited; and what stands open under one. */
  readonly cited: Readonly<Record<string, { readonly document: string; readonly address: string }>>;
  readonly legs: readonly string[];
  readonly matching: { readonly row: string; readonly heading: string } | null;
  readonly entity: Chosen | null;
  /** Watching by number: in which register. */
  readonly watching: string | null;
  /** Naming a register: the one that is corrected, and what was found in its file. */
  readonly naming: string | null;
  readonly file: FoundFile | null;
  readonly fileAt: string | null;
  readonly named: string | null;
};
export const BEGINS: Memory = {
  register: null,
  plan: null,
  begun: null,
  document: null,
  looking: null,
  turned: [],
  within: null,
  sought: null,
  on: [],
  cited: {},
  legs: [],
  matching: null,
  entity: null,
  watching: null,
  naming: null,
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

const MANY = 200;
const PAGE = 25;
export function asks(address: Address, memory: Memory): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const project = projectOf(address);
  const register = registerOf(address, memory);
  const looked = lookedFor(memory.looking, [memory.looking?.for === "entity" ? "subjects" : "documents"]);
  return {
    ...(project !== null && { project: look(OPS.projectStanding, { project }) }),
    all: look(OPS.registers, { which: "all", after: null, limit: MANY }),
    imports: refreshed(
      look(OPS.imports, {
        register: null,
        project: null,
        watched: false,
        after: pageAt(memory.turned),
        limit: PAGE,
      }),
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
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: MANY }),
    }),
    ...(looked !== null && { looked }),
    followed: look(OPS.follows, {
      which: "all",
      of: "register_query",
      project: null,
      about: null,
      after: null,
      limit: MANY,
    }),
    services: look(OPS.alertServices, {}),
    alerts: look(OPS.alerts, { project: null, after: null, limit: MANY }),
  };
}

/** A register among those listed. */
export const registerIn = ({ all }: RegistersView["readings"], id: string | null): Register | null =>
  all.is === "read" ? (all.value.items.find(({ register }) => register === id) ?? null) : null;

/** A figure, with how it was come by; or that it can't be told, and why. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const figureSaid = (given: Figure, of: Phrase): View =>
  given.figure === null
    ? together(said(of), called(": "), undetermined(said(codeWord("registers", given.why))))
    : together(said(of), called(": "), figure(given.figure), called(", "), said(codeWord("registers", given.how)));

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
export const missing = (what: Phrase): Missing => ({ missing: what });
