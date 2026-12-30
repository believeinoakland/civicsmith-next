// Telling a machine's proposal: its free words, and why a member set it aside, only to a call that may see all that the
// run which proposed it had read by then.
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { FreeWords, MadeBy, RunReads, SetAside, WorkHold } from "../contract.ts";
import { Hold } from "./kernel.ts";

type Whole = { readonly proposal: JsonValue; readonly aside?: SetAside | null };

/** A value with what `leaves` makes of what stands at a place in it; `*` is each item of a list, and each field of an
 *  object. Where nothing stands there it is the value itself. */
function at(value: JsonValue, place: readonly string[], leaves: (found: JsonValue) => JsonValue): JsonValue {
  const [step, ...rest] = place;
  if (step === undefined) return leaves(value);
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return step === "*" ? value.map((one) => at(one, rest, leaves)) : value;
  const entries = Object.entries(value as Readonly<Record<string, JsonValue>>);
  // `fromEntries` defines each field, so an own key `__proto__` stays a key.
  return Object.fromEntries(
    entries.map(([key, one]) => [key, step === "*" || key === step ? at(one, rest, leaves) : one]),
  );
}

/** Whether anything is said at a place: anything but `null`, a text of nothing, and nothing at all. */
function says(proposal: JsonValue, place: string): boolean {
  let isSaid = false;
  at(proposal, place.split("."), (found) => {
    if (found !== null && found !== "") isSaid = true;
    return found;
  });
  return isSaid;
}
const emptied = (proposal: JsonValue, place: string): JsonValue =>
  at(proposal, place.split("."), (found) => {
    // Words told because their place was named wrongly would be found out by nobody.
    if (found !== null && typeof found !== "string")
      throw new TypeError(`work: free words stand in a text, and at ${place} stands none`);
    return found === null ? null : "";
  });

export function proposalsTold(
  hold: WorkHold,
  ctx: CallContext,
  { whole, beside }: FreeWords,
): <T extends Whole>(made: MadeBy, held: T) => T | null {
  const kernel = Hold.of(hold);
  let seen: ReturnType<RunReads["seen"]> | null = null;
  return ({ by, machine, at: made }, held) => {
    if (!machine || whole.length + beside.length === 0) return held;
    seen ??= kernel.readsSeen(ctx);
    if (seen({ by, at: made })) return held;
    if (whole.some((place) => says(held.proposal, place))) return null;
    const told = { ...held, proposal: beside.reduce(emptied, held.proposal) };
    return held.aside == null ? told : { ...told, aside: { ...held.aside, reason: null } };
  };
}
