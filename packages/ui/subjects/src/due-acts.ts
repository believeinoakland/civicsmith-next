// Making a table of the acts that one duty covers, from the duty's page. The member says of which days and for which project;
// which acts are taken nobody picks.

import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { Obligation } from "@civicsmith/substrate-obligations";
import {
  act,
  field,
  form,
  layout,
  type Reading,
  type ScreenView,
  said,
  together,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { changed, type MeetingView, stands } from "./due-met.ts";
import { projectsOf } from "./joined.ts";
import { OPS } from "./ops.ts";
import { atTimes, formButton, menu, note, tableAt, thisMinute } from "./parts.ts";

export type TablingMemory = {
  /** Whether the form for a table of the duty's acts stands open. */
  readonly isTabling: boolean;
  /** How many times it was opened or shut, so that its fields begin blank each time. */
  readonly tabled: number;
};
export const NO_TABLING = { isTabling: false } as const;
type TablingView = MeetingView & {
  readonly memory: TablingMemory;
  readonly readings: { readonly projects?: Reading<readonly ProjectStanding[] | undefined> | undefined };
  readonly go: ScreenView<object, object>["go"];
};

/** The button and the form: of a duty alone that an event sets off, since under a prohibition nothing is owed that could
 *  stand one way or another, and while it stands, since nobody needs the acts of one entered by mistake. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function tablingActs(view: TablingView, duty: Obligation, change: (isTabling: boolean) => void): ViewPart {
  const { modality, trigger } = duty.fields;
  if (modality !== "duty" || trigger.kind !== "event" || duty.withdrawn !== null) return null;
  const { isTabling, tabled } = view.memory;
  const at = (name: string): string => `acts-${name}-${tabled}`;
  const projects = atTimes(view.readings.projects);
  const mine = projects?.is === "read" ? projectsOf(projects.value ?? []) : [];
  return together(
    layout(
      "acts",
      formButton(isTabling ? "acts" : "", (open) => change(open !== ""), "acts", "screen.due-date.acts-table", false, [
        OPS.freezeOccurrences,
      ]),
    ),
    !isTabling
      ? null
      : form(
          note("screen.due-date.acts-table-says"),
          field({ name: at("from"), label: "screen.power.table-from", takes: "day" }),
          field({ name: at("to"), label: "screen.power.table-to", takes: "day" }),
          projects?.is === "refused" || projects?.is === "unreached"
            ? note("screen.calculation.projects-unread")
            : null,
          mine.length === 0
            ? null
            : menu(at("project"), "screen.power.table-project", [
                { value: "", words: said("screen.power.table-project-none") },
                ...mine,
              ]),
          note("screen.due-date.acts-table-who-sees"),
          layout(
            "acts",
            act(OPS.freezeOccurrences, {
              key: "table",
              label: "screen.power.table-do",
              tone: "primary",
              args: ({ typed, chosen }) => {
                const [from, to] = [typed(at("from")), typed(at("to"))];
                if (from === "" || to === "") return { missing: "screen.due-date.acts-table-days-needed" };
                if (from > to) return { missing: "screen.power.table-days-turned" };
                return {
                  ...{ obligation: duty.id, asOf: thisMinute(view.now), from, to, classBy: null },
                  focus: chosen(at("project")) || null,
                };
              },
              first: async (args, _, send) => ((await stands(view, duty, send)) ? args : changed(view)),
              then: ({ written: { table } }) => view.go(tableAt(table.key)),
            }),
          ),
        ),
  );
}
