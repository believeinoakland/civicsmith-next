// What an act of the history put in the place of what stood, read from what it wrote then, as a call may see it now. So
// a title, a wording, a layout or a decision that another took the place of stays readable at the act that made it.
import type * as C from "../contract.ts";
import { optionPut } from "./option-shown.ts";
import { hiddenStarts } from "./phases.ts";
import type { ActHeld, LayoutHeld } from "./rows.ts";
import { type Door, seesAct, Withheld } from "./sight.ts";
import type { Did } from "./state.ts";
import type { AboutHeld } from "./values.ts";
import { writtenAt, writtenOrNone } from "./words.ts";

type Putting = Door & {
  readonly withheld: Withheld;
  readonly isHidden: (starts: C.PhaseStart) => boolean;
};
type Put = C.PutByAct;
type About = Extract<Put, { readonly about: unknown }>["about"];

const aboutPut = ({ eyes, withheld }: Putting, is: AboutHeld, was: AboutHeld | null): Put => {
  const seen = (about: AboutHeld) => withheld.of(eyes.seesAbout(about) ? about : null) as About;
  return { about: seen(is), was: was === null ? null : seen(was) };
};
function layoutPut({ rows, eyes, withheld, isHidden }: Putting, { name, phases }: LayoutHeld): Put {
  return {
    name: writtenAt(rows, eyes, name),
    phases: phases.map(({ key, name: its, options, starts, answersHostile, checkpoint }) => ({
      ...{ key: key as C.PhaseKey, options: options as readonly C.OptionId[], answersHostile },
      name: writtenAt(rows, eyes, its),
      starts: isHidden(starts) ? withheld.of<C.PhaseStart>(null) : starts,
      checkpoint: checkpoint && {
        afterDays: checkpoint.afterDays,
        condition: writtenAt(rows, eyes, checkpoint.condition),
      },
    })),
  };
}
const optionBy = (door: Putting, { act, at }: ActHeld): Put | null => {
  const states = door.rows.stated.get(act);
  return states === undefined ? null : { option: optionPut(door, states, at, door.withheld) };
};

/** What each act that puts something in the place of another says of it; every other only adds. */
const PUTS: { readonly [K in Did]?: (door: Putting, act: ActHeld<K>) => Put | null } = {
  opened: ({ rows, eyes }, { said }) => ({ title: writtenAt(rows, eyes, said.title) }),
  title: ({ rows, eyes }, { said }) => ({ title: writtenAt(rows, eyes, said.title) }),
  matter_added: (door, { said }) => aboutPut(door, said.about, null),
  matter_determined: (door, { said }) => aboutPut(door, said.is, said.was),
  matter_suspected: (door, { said }) => aboutPut(door, said.is, said.was),
  infraction: (_door, { said }) => ({ infraction: said.infraction }),
  wants: ({ rows, eyes }, { said }) => ({ wants: writtenOrNone(rows, eyes, said.wants) }),
  rhythm: (_door, { said }) => ({ rhythm: said.rhythm }),
  paused: (_door, { said }) => ({ lookAgain: said.lookAgain }),
  option_written: optionBy,
  option_adopted: optionBy,
  option_decided: (_door, { said }) => ({ as: said.as }),
  scenario_laid_out: (door, { act, on }) => {
    const layout = on === null ? undefined : door.rows.layoutsOf(on).find((one) => one.act === act);
    return layout === undefined ? null : layoutPut(door, layout);
  },
  checkpoint_judged: (_door, { said }) => ({ phase: said.phase as C.PhaseKey, met: said.met }),
};

/** What every act of a plan that the call is told of put, by the act; and whether something of one is withheld. All are
 *  read at once, so that every page of the history says the same of what is withheld. */
export const putsOf = (door: Door): Promise<{ readonly puts: ReadonlyMap<string, Put>; readonly withheld: boolean }> =>
  door.eyes.once("puts", async () => {
    const { rows, eyes } = door;
    const acts = rows.everyAct.filter((act) => PUTS[act.did] !== undefined && seesAct(rows, eyes, act));
    const starts = rows.scenarios.flatMap(({ scenario }) =>
      rows.layoutsOf(scenario).flatMap(({ phases }) => phases.map((phase) => phase.starts)),
    );
    const withheld = new Withheld();
    const putting: Putting = { ...door, withheld, isHidden: await hiddenStarts(door, starts) };
    const puts = new Map<string, Put>();
    for (const act of acts) {
      const put = (PUTS[act.did] as ((door: Putting, act: ActHeld) => Put | null) | undefined)?.(putting, act);
      if (put != null) puts.set(act.act, put);
    }
    return { puts, withheld: withheld.is };
  });
