// A plan as its page reads it, put together from what each part answers of its own. Whether anything is withheld is
// told once for the whole, after every part was read, and what turns on it is worked out last.
import { type KindOfWork, type ProjectId, projectMarks } from "@civicsmith/kernel-authority";
import { call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { checksOf } from "./checks.ts";
import { plansMarks } from "./marks.ts";
import { matterShown } from "./matters.ts";
import { optionShown } from "./option-shown.ts";
import { scenarioShown } from "./scenario-shown.ts";
import { seenOf } from "./seen.ts";
import { type Door, mattersSeen, Withheld } from "./sight.ts";
import { writtenAt } from "./words.ts";

/** The slot of a closing act that says what the team would do differently, beside its reason (`why`). */
export const DIFFERENTLY = "differently";
/** A plan as a list has it. `withheld` says whether anything of the plan is, in which case nobody is told that it rests
 *  on suspected matters alone. */
// canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
export function headOf({ rows, eyes }: Door, withheld: boolean): C.PlanListed {
  const matters = mattersSeen(rows, eyes);
  const suspected = matters.every(({ about }) => "question" in about);
  const { by, at } = rows.opening;
  const moved = rows.act(rows.moved);
  return {
    plan: rows.plan,
    project: rows.project,
    title: writtenAt(rows, eyes, rows.title),
    state: rows.is,
    matters: matters.length,
    suspectedAlone: suspected && withheld ? "undetermined" : suspected && matters.length > 0,
    closed:
      moved.did !== "closed" || moved.why === null
        ? null
        : {
            by: moved.by as Actor,
            at: moved.at,
            why: writtenAt(rows, eyes, moved.why),
            differently: Object.hasOwn(moved.wrote, DIFFERENTLY)
              ? writtenAt(rows, eyes, { act: moved.act, slot: DIFFERENTLY })
              : null,
          },
    by: by as Actor,
    at,
  };
}

/** The kinds of work a plan's project declares, which its marks tell to whoever sees it in full. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
async function kindsOfWork({ rows, eyes }: Door, withheld: Withheld): Promise<readonly KindOfWork[]> {
  if (rows.project === null) return [];
  const { state, ctx } = eyes;
  const marks = await call(state.given.ops, ctx, projectMarks, { project: rows.project as ProjectId });
  if (!marks.ok) withheld.note();
  return marks.ok ? marks.value.kinds : [];
}

function pausedShown({ rows, eyes }: Door): C.PlanShown["paused"] {
  const moved = rows.act(rows.moved);
  if (moved.did !== "paused" || moved.why === null) return null;
  const { by, at, said, why } = moved;
  return { by: by as Actor, at, why: writtenAt(rows, eyes, why), lookAgain: said.lookAgain, with: null };
}
function rhythmShown({ rows }: Door): C.PlanShown["rhythm"] {
  if (rows.rhythm === null) return null;
  const { by, said } = rows.actThat(rows.rhythm, "rhythm");
  return said.rhythm === null ? null : { ...said.rhythm, by: by as Actor, with: null, next: null };
}

// canon:mfsxfm — Action plan
export async function planShown(door: Door): Promise<C.PlanShown> {
  const { rows, eyes } = door;
  const withheld = new Withheld();
  const matters = withheld.among(rows.matters, (matter) => eyes.seesMatter(matter));
  const [about, options, scenarios, kinds] = await Promise.all([
    Promise.all(matters.map((matter) => matterShown(door, matter, withheld))),
    Promise.all(rows.options.map((option) => optionShown(door, option, withheld))),
    Promise.all(rows.scenarios.map((scenario) => scenarioShown(door, scenario, withheld))),
    kindsOfWork(door, withheld),
  ]);
  const marks = plansMarks(door, withheld);
  const checks = await checksOf(door, withheld.is);
  return {
    ...headOf(door, withheld.is),
    kindsOfWork: kinds,
    about,
    options,
    scenarios,
    checks,
    marks,
    paused: pausedShown(door),
    rhythm: rhythmShown(door),
    closing: null,
    withheld: withheld.is,
    seen: seenOf(rows, eyes),
  };
}
