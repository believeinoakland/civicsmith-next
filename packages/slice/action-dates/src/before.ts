// What starting an action would do, told before anything is written.
import type { When } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { judgeAddressee, judgeStated } from "@civicsmith/slice-action";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import { Eyes } from "./eyes.ts";
import { disclosed } from "./page.ts";
import { eachOnce, ruleDates, type StartsOf } from "./proposed.ts";
import type { State } from "./state.ts";
import { accept, inField, refuse } from "./values.ts";

type Before = Parameters<typeof judgeStated>[2];
/** What an action states is judged by `slice/action` alone; here its dates are added, and whose finding it discloses. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export async function beforeStartingRun(
  state: State,
  ctx: CallContext,
  {
    states,
    countedFrom,
  }: {
    readonly states: Before;
    readonly countedFrom: ({ readonly starts: string } & ({ readonly at: When } | { readonly event: string })) | null;
  },
) {
  const eyes = new Eyes(state, ctx);
  const event = countedFrom !== null && "event" in countedFrom ? (countedFrom.event as EventId) : null;
  if (event !== null && !eyes.sees(event)) return refuse("event_unknown", inField("event"));
  // A day starts the time of those rules alone that count from what it is the day of.
  const starts: StartsOf = (_view, rule) => {
    if (countedFrom === null || rule.starts !== countedFrom.starts) return [{ start: null, letter: null }];
    const start = "at" in countedFrom ? { at: countedFrom.at } : { event: countedFrom.event as EventId };
    return [{ start, letter: null }];
  };
  const judged = judgeStated(state.given.actions, ctx, states);
  if (!judged.ok) return judged;
  const { refusedFor, kind, rests, states: carried, discloses, openWithOffice } = judged.value;
  // An addressee that is refused is nobody's office, for the dates as for the kind.
  const isOffice = states.to.is === "office" && judgeAddressee(state.given.actions, ctx, states.to).ok;
  const to = { office: isOffice ? (states.to.office as EntityId) : null, follows: states.follows?.action ?? null };
  const whole = await disclosed(state, ctx, discloses);
  return accept({
    refusedFor: refusedFor.map(({ code }) => code),
    kind,
    dates: kind === null ? [] : eachOnce(ruleDates(eyes, states.kind, to, starts)),
    ...{ rests, states: carried },
    discloses: whole.discloses,
    openWithOffice,
  });
}
