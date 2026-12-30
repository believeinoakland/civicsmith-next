// What rests on a member and on a document: what pauses when somebody leaves, and which readings and counts under way
// take rows from a document that is to be limited.
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { documentOutside, restingOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { alertsStanding } from "./alerts.ts";
import { underWay } from "./runs.ts";
import { makerOf, State, standingFrom } from "./state.ts";
import { IMPORT } from "./tables.ts";
import { isOver } from "./watching.ts";

/** What the members named stand behind, each thing once, though a member stand behind both an import and its reading. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: typeof C.standingBehind = (importing) => {
  const state = State.of(importing);
  return async (member) => {
    const watched = state
      .rows(sql`SELECT * FROM ${IMPORT} WHERE watched = 1 AND behind = ${member}`)
      .map(standingFrom)
      .filter((held) => !isOver(state, held))
      .map((held) => [held.import, held.project] as const);
    const readings = underWay(state, (row) => row.by_actor === member)
      .filter(({ kind }) => kind === "reading")
      .map((run) => [run.owner, run.project] as const);
    const alerts = alertsStanding(state)
      .filter(({ behind }) => behind === member)
      .map(({ alert, project }) => [alert, project] as const);
    const behind = new Map<string, string | null>([...watched, ...readings, ...alerts]);
    return [...behind].map(([ref, project]) => ({ ref: ref as Id<string>, project: project as Id<string> | null }));
  };
};

/** An import is seen by whoever sees its project, or by everybody; a plan by its maker alone, who may see one of the
 *  projects a document is limited to. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registerImportsResting: typeof C.registerImportsResting = (importing): RestingReader => {
  const state = State.of(importing);
  return (documents, within, projects) => {
    const { record, joined } = state.given;
    const asked = { documents, within, projects };
    const stands = documentOutside(record, asked);
    const taken = underWay(
      state,
      (row) => row.document !== null && (documents as readonly unknown[]).includes(row.document),
    );
    const kept = taken.map((run) => {
      const id = run.owner as Id<string>;
      const maker = run.kind === "count" ? makerOf(state, run.owner) : null;
      const isWithin = maker !== null && within.some((project) => joined(project, maker));
      return { id, on: ["goes" as const, isWithin ? ("hidden" as const) : stands(id)] };
    });
    return restingOutside(record, asked, kept);
  };
};
