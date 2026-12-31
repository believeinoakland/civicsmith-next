// What is made of a state: taken up again after it was put away, what the exchange came to, and all that may stay of it.

import type {
  CodeName,
  Counts,
  FormRepair,
  Job,
  JsonValue,
  Outcome,
  Repair,
  SourceRepair,
  State,
} from "../contract.ts";
import { isFlaw, orderOf } from "./codes.ts";
import { countAll, isFields, type Tally } from "./reading.ts";
import { digestOf, findingsOf, madeOf, markOf, openOf } from "./rounds.ts";

const isStateOf = (job: Job, stored: JsonValue): stored is State & { readonly [name: string]: JsonValue } =>
  isFields(stored) && stored.made === madeOf(job) && stored.mark === markOf(job);
export function takenUp(job: Job, stored: JsonValue): State | null {
  if (!isStateOf(job, stored)) return null;
  // The message that waits has to come out as it was sent, or its reply would be read for another.
  return stored.waits === null || digestOf(job, stored) === stored.sent.at(-1) ? stored : null;
}

const SOURCE: { readonly [R in SourceRepair]: true } = {
  count_of_its_days: true,
  words_that_differ: true,
  filled_from_source: true,
  label_from_source: true,
};
const isOfSource = (repair: Repair): repair is SourceRepair => Object.hasOwn(SOURCE, repair);
/** What was put right in the versions that stand, in those from which parts were kept, and in the replies they came in. */
function putRightOf(state: State): Outcome["putRight"] {
  const all: Tally = {};
  const tries = new Set<number>();
  for (const [id, chosen] of Object.entries(state.chosen))
    for (let at: number | null = chosen; at !== null; ) {
      const version: State["versions"][string][number] | undefined = state.versions[id]?.[at];
      if (version === undefined) break;
      countAll(all, version.repairs);
      tries.add(version.try);
      at = version.keeps;
    }
  for (const each of tries) countAll(all, state.rounds[each - 1]?.repairs ?? {});
  const form: { [R in FormRepair]?: number } = {};
  const source: { [R in SourceRepair]?: number } = {};
  for (const [name, times] of Object.entries(all)) {
    const repair = name as Repair;
    if (isOfSource(repair)) source[repair] = times;
    else if (repair !== "kept_as_it_stood") form[repair] = times;
  }
  return { form, source };
}

export function outcomeOf(job: Job, state: State): Outcome | null {
  if (state.ended === null && state.rounds.length === 0) return null;
  const findings = findingsOf(job, state);
  const elements = job.elements.map(({ id }) => {
    const version = state.versions[id]?.[state.chosen[id] ?? -1];
    const own = [...(findings.get(id) ?? [])].sort((one, other) => orderOf(other) - orderOf(one));
    // The words made for the AI alone aren't handed on.
    const told = own.map(({ says: _, ...rest }) => rest);
    return { id, value: version?.value ?? null, open: openOf(state, id), findings: told };
  });
  const lacking = elements.filter((one) => one.findings.some(({ code }) => isFlaw(code))).map(({ id }) => id);
  const { made, ended, rounds } = state;
  const last = rounds.at(-1);
  const isLater = last !== undefined && last.purpose !== "first" && last.purpose !== "again";
  const later = isLater ? { beside: last.beside, better: last.better } : null;
  return { made, ended, tries: rounds.length, lacking, elements, later, putRight: putRightOf(state) };
}

// canon:hrs4jx — Of a member's exchange with an AI only counts, codes, tokens and times are kept, and no words
export function countsOf(job: Job, state: State): Counts {
  const codes: { [C in CodeName]?: number } = {};
  for (const own of findingsOf(job, state).values())
    for (const { code } of own) if (isFlaw(code)) codes[code] = (codes[code] ?? 0) + 1;
  const repairs: Tally = {};
  for (const { repairs: own } of [...state.rounds, ...Object.values(state.versions).flat()]) countAll(repairs, own);
  return { made: state.made, ended: state.ended, tries: state.rounds.length, codes, repairs };
}
