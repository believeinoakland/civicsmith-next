// What a call is told went, with a letter's old file or with a document, of what a plan works out itself: the events its
// options' dates are counted from, who holds the offices they address, and the duties its phases wait on. Who is told,
// and of which day, was judged by the package beneath that gives each note; here they are joined, at each read, and kept
// nowhere. Of a date under an action, an escalation or a determination, that thing's own page tells.
import type { Id } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { occurrencesFor } from "@civicsmith/substrate-obligations";
import { eventsRemoved } from "@civicsmith/substrate-time";
import { eventOf, statedAt } from "./option-dates.ts";
import { holderNow, seesTo } from "./option-shown.ts";
import { waitedOf } from "./phases.ts";
import { type Door, wholeEyes } from "./sight.ts";

type Notes = readonly RemovedNote[];

/** Of the days that the events of its options' dates have. An event kept from the call tells nothing here; one that went
 *  whole is told of by what it was read in. Nor does one that the call didn't know by the id stated, though it was joined
 *  to another since. */
function ofDates({ rows, eyes }: Door): Notes {
  const { state, ctx } = eyes;
  const events = new Set(
    rows.options.flatMap(({ states }) =>
      states.dates.flatMap((date) => {
        const event = eventOf(date.basis);
        return event !== null && eyes.knew(event, statedAt(rows, date)) ? [event] : [];
      }),
    ),
  );
  return [...events].flatMap((id) => {
    const named = { kind: "event", id } as const;
    const isKept = !eyes.sees(named, rows) && wholeEyes(eyes).sees(named, rows);
    return isKept ? [] : eventsRemoved(state.given.time, ctx, { event: id as Id<string> }, "other");
  });
}
/** Of who held the offices that its options address. */
async function ofHolders(door: Door): Promise<Notes> {
  const offices = door.rows.options.flatMap(({ states: { to } }) =>
    to?.is === "office" && seesTo(door, to) ? [to.office] : [],
  );
  const each = await Promise.all([...new Set(offices)].map((office) => holderNow(door.eyes, office)));
  return each.flatMap(({ removed }) => removed);
}
/** Of the duties that its phases wait on, by the occurrences each start may go by. */
async function ofDuties(door: Door): Promise<Notes> {
  const { rows, eyes } = door;
  const waited = await Promise.all(rows.scenarios.map((scenario) => waitedOf(door, scenario)));
  const reads = waited.flatMap(({ duties }) => [...duties.values()]);
  // One occurrence read by its key doesn't say what went of those that its duty gives no more: the duty does, whatever
  // days it is asked for.
  const { state, ctx } = eyes;
  const today = state.today();
  const named = await Promise.all(
    [...new Set(reads.flatMap(({ named: duty }) => duty ?? []))].map(async (obligation) => {
      const ask = { obligation, asOf: state.asOf(), from: today, to: today };
      const read = await occurrencesFor(state.given.obligations, ctx, ask);
      return read.ok ? read.value.removed : [];
    }),
  );
  return [...reads.flatMap(({ removed }) => removed), ...named.flat()];
}

/** All of it, each letter or document once, with the last day told of it. Whoever a published case alone let in hears of
 *  none that would tell of a source the case withholds. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export async function planRemoved(door: Door): Promise<Notes> {
  const notes = [ofDates(door), ...(await Promise.all([ofHolders(door), ofDuties(door)]))].flat();
  const last = new Map<string, RemovedNote>();
  for (const note of notes)
    if (!door.eyes.tellsOfSource(note.document) && (last.get(note.document)?.on ?? "") < note.on)
      last.set(note.document, note);
  return [...last.values()].toSorted((one, other) => (one.document < other.document ? -1 : 1));
}
