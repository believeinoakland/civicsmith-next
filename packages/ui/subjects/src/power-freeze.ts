// Making a table of the acts that used an office's powers, from the page of one of them. The member says of which powers,
// of which days and how those concerned are classed; which acts are taken nobody picks.

import type { ClassBy } from "@civicsmith/substrate-datasets";
import {
  type Ask,
  act,
  called,
  field,
  form,
  type Given,
  layout,
  look,
  type Missing,
  said,
  state,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { projectsOf } from "./calculation-asking.ts";
import { askTables, chooseTable } from "./calculation-tables.ts";
import { OPS } from "./ops.ts";
import { atTimes, menu, menuAtOnce, note, tableAt } from "./parts.ts";
import { askPowers } from "./person-powers.ts";
import type { Memory, PowerView, Reads } from "./power-page.ts";

/** The most of an office's powers that are offered to be taken together. */
const POWERS = 100;
const CLASSES = {
  none: "screen.power.table-class-none",
  kind: "screen.power.table-class-kind",
  sector: "screen.power.table-class-sector",
  locality: "screen.power.table-class-locality",
  table: "screen.power.table-class-table",
} as const;
type Classing = keyof typeof CLASSES;

/** What the form is made from. */
export const askFreezing = ({ office, classBy, turnedTables }: Memory, now: () => number) => ({
  powers: askPowers(office, [], now, POWERS) as Ask<NonNullable<Reads["powers"]>>,
  projects: look(OPS.ownProjects, {}),
  ...(classBy === "table" && { tables: askTables(turnedTables) }),
});

const at = ({ memory }: PowerView, name: string): string => `table-${name}-${memory.made}`;
/** The columns of the table chosen that can give a class: not the one that names whom each row is of. */
const columnsIn = ({ memory: { table } }: PowerView): readonly string[] =>
  table === null ? [] : table.columns.filter(({ resolves }) => resolves === null).map(({ name }) => name);
/** The column chosen, where the table chosen has it. */
const columnOf = (view: PowerView): string | null =>
  columnsIn(view).find((one) => one === view.memory.classColumn) ?? null;
/** By the table and the column too: what was said of one is never said of another. */
const peopleAt = (view: PowerView, column: string): string =>
  at(view, `people-${view.memory.table?.key ?? ""}-${encodeURIComponent(column)}`);

/** How those concerned are classed, from what the member chose; or what is missing. */
// canon:7cyfr6 — The group a person belongs to is taken from a cited document, never guessed
function classGiven(view: PowerView, { chosen }: Given): { readonly classBy: ClassBy | null } | Missing {
  const { table } = view.memory;
  const by = view.memory.classBy as Classing | "";
  if (by === "") return { missing: "screen.power.table-class-needed" };
  if (by === "none") return { classBy: null };
  if (by !== "table") return { classBy: { by } };
  if (table === null) return { missing: "screen.power.table-which-needed" };
  const column = columnOf(view);
  if (column === null) return { missing: "screen.power.table-column-needed" };
  const ofPeople = chosen(peopleAt(view, column));
  if (!ofPeople) return { missing: "screen.power.table-people-needed" };
  return { classBy: { by, table: table.key, column, ofPeople: ofPeople === "yes" } };
}

/** The class to be picked, and of a table that was read in which it is, by which column, and whether that is of people. */
// canon:1q03pn — People may be compared by race, ethnicity, sex, age or the like, inside the team
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function classing(view: PowerView): ViewPart {
  const { memory, remember } = view;
  const { classBy, table } = memory;
  const column = columnOf(view);
  return [
    menuAtOnce(
      at(view, "class"),
      "screen.power.table-class",
      (Object.keys(CLASSES) as readonly Classing[]).map((value) => ({ value, words: said(CLASSES[value]) })),
      classBy,
      (chosen) => remember({ classBy: chosen, classColumn: "", table: null, turnedTables: [] }),
      "screen.power.table-class-help",
    ),
    classBy === "table" ? chooseTable(view, "screen.power.table-which", ({ capture }) => capture !== null) : null,
    classBy !== "table" || table === null
      ? null
      : menuAtOnce(
          at(view, "column"),
          "screen.power.table-column",
          columnsIn(view).map((value) => ({ value, words: called(value) })),
          column ?? "",
          (classColumn) => remember({ classColumn }),
        ),
    classBy !== "table" || column === null
      ? null
      : field({
          name: peopleAt(view, column),
          label: "screen.power.table-people",
          takes: {
            one: [
              { value: "yes", words: said("screen.power.table-people-yes") },
              { value: "no", words: said("screen.power.table-people-no") },
            ],
          },
          choices: "plain",
        }),
  ];
}

/** The form: the powers, this one ticked to begin with; the days; the class; and for which project. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
export function freezing(view: PowerView, power: string): View {
  const { memory, readings, go } = view;
  const projects = atTimes(readings.projects);
  const mine = projects?.is === "read" ? projectsOf(projects.value) : [];
  return form(
    note("screen.power.table-says"),
    state(atTimes(readings.powers) ?? { is: "waiting" }, ({ given: { items, next } }) => {
      // The page's own is always there to tick, one that was withdrawn too.
      const all = items.some(({ id }) => id === power)
        ? items
        : [...(readings.power.is === "read" ? [readings.power.value.given] : []), ...items];
      return [
        field({
          name: at(view, "powers"),
          label: "screen.power.table-powers",
          help: "screen.power.table-powers-help",
          takes: { any: all.map(({ id, fields }) => ({ value: id, words: called(fields.performance.act) })) },
          held: [power],
          choices: "plain",
        }),
        next === null ? null : note("screen.power.table-powers-more"),
        field({
          name: at(view, "from"),
          label: "screen.power.table-from",
          help: "screen.power.table-day-help",
          takes: "day",
        }),
        field({
          name: at(view, "to"),
          label: "screen.power.table-to",
          help: "screen.power.table-day-help",
          takes: "day",
        }),
        classing(view),
        projects?.is === "refused" || projects?.is === "unreached" ? note("screen.calculation.projects-unread") : null,
        mine.length === 0
          ? null
          : menu(
              at(view, "project"),
              "screen.power.table-project",
              [{ value: "", words: said("screen.power.table-project-none") }, ...mine],
              "screen.power.table-project-help",
            ),
        layout(
          "acts",
          act(OPS.freezeUses, {
            key: "table",
            label: "screen.power.table-do",
            tone: "primary",
            args: (given) => {
              const { ticked, typed, chosen } = given;
              const powers = ticked(at(view, "powers"));
              const [from, to] = [typed(at(view, "from")), typed(at(view, "to"))];
              if (powers.length === 0) return { missing: "screen.power.table-powers-needed" };
              if (from !== "" && to !== "" && from > to) return { missing: "screen.power.table-days-turned" };
              const classed = classGiven(view, given);
              if ("missing" in classed) return classed;
              return {
                powers,
                office: memory.office,
                from: from || null,
                to: to || null,
                ...classed,
                focus: chosen(at(view, "project")) || null,
              };
            },
            then: ({ written: { table } }) => go(tableAt(table.key)),
          }),
        ),
      ];
    }),
  );
}
