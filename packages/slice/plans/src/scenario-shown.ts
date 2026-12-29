// A scenario as it is read: its phases as they were laid out, and how each stands for whoever reads.
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { PhaseStood } from "./answers.ts";
import { checkpointClaim } from "./days.ts";
import { phasesOf } from "./phases.ts";
import type { ScenarioHeld } from "./rows.ts";
import { type Door, Withheld } from "./sight.ts";
import { toldOf } from "./told.ts";
import { writtenAt, writtenOrNone } from "./words.ts";

type PhaseShown = C.ScenarioShown["phases"][number];
type Checkpoint = NonNullable<PhaseShown["checkpoint"]>;

function judgedShown({ rows, eyes }: Door, { judged }: PhaseStood): Checkpoint["judged"] {
  if (judged === null) return null;
  const { by, at, why } = rows.act(judged.act);
  return { met: judged.met, note: writtenOrNone(rows, eyes, why), by: by as Actor, at };
}
function phaseShown(door: Door, held: ScenarioHeld, stood: PhaseStood, withheld: Withheld): PhaseShown {
  const { rows, eyes } = door;
  const { phase, started, on, due, unseen, untold, ended } = stood;
  if (untold) withheld.note();
  const { key, name, options, starts, checkpoint, answersHostile } = phase;
  return {
    ...{ key: key as C.PhaseKey, options: options as readonly C.OptionId[], started, on, answersHostile },
    name: writtenAt(rows, eyes, name),
    starts: unseen ? null : starts,
    sourceEnded: ended,
    checkpoint:
      checkpoint === null
        ? null
        : {
            afterDays: checkpoint.afterDays,
            condition: writtenAt(rows, eyes, checkpoint.condition),
            day: due,
            with: toldOf(door, checkpointClaim(rows, held, stood)).with,
            judged: judgedShown(door, stood),
          },
  };
}

/** A scenario as a door reads it. Who laid it out, and when, is told of its latest layout; `plan` gathers what is
 *  withheld for the whole plan. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
export async function scenarioShown(
  door: Door,
  held: ScenarioHeld,
  plan: Withheld = new Withheld(),
): Promise<C.ScenarioShown> {
  const { rows, eyes } = door;
  const withheld = new Withheld(plan);
  const phases = (await phasesOf(door, held)).map((stood) => phaseShown(door, held, stood, withheld));
  const aside = held.aside === null ? null : rows.act(held.aside);
  const { by, at } = rows.act(held.written);
  return {
    scenario: held.scenario,
    name: writtenAt(rows, eyes, held.name),
    phases,
    aside:
      aside === null || aside.why === null
        ? null
        : { by: aside.by as Actor, at: aside.at, why: writtenAt(rows, eyes, aside.why) },
    by: by as Actor,
    at,
    // Last, since every phase may note it.
    withheld: withheld.is,
  };
}
