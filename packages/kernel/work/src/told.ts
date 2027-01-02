// Telling a machine's proposal: that there is one, its free words, and why another member set it aside, only to a call
// that may see all that the run which proposed it had read by then.
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { FreeWords, MadeBy, RunReads, SetAside, Uptake, WorkHold } from "../contract.ts";
import { Hold } from "./kernel.ts";

export function freeWordsOf(texts: Readonly<Record<string, keyof FreeWords | null>>): FreeWords {
  const places = (are: keyof FreeWords) =>
    Object.freeze(Object.entries(texts).flatMap(([place, is]) => (is === are ? [place] : [])));
  return Object.freeze({ whole: places("whole"), beside: places("beside") });
}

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

/** What stands at a place, wherever it is found there. */
function standing(value: JsonValue, place: string): readonly JsonValue[] {
  const found: JsonValue[] = [];
  at(value, place.split("."), (one) => {
    found.push(one);
    return one;
  });
  return found;
}
/** Whether anything is said at a place: anything but `null`, a text of nothing, and nothing at all. */
const says = (proposal: JsonValue, place: string): boolean =>
  standing(proposal, place).some((found) => found !== null && found !== "");
const emptied = (proposal: JsonValue, place: string): JsonValue =>
  at(proposal, place.split("."), (found) => {
    // Words told because their place was named wrongly would be found out by nobody.
    if (found !== null && typeof found !== "string")
      throw new TypeError(`work: free words stand in a text, and at ${place} stands none`);
    return found === null ? null : "";
  });

/** The places where the words are still the AI's, once a member took the proposal up: those that they changed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function ofTheAi({ whole, beside }: FreeWords, proposal: JsonValue, taken: Uptake<JsonValue> | null): FreeWords {
  if (taken === null) return { whole, beside };
  if (taken.uptake === "as_proposed") return { whole: [], beside: [] };
  // What a member wrote in its place may have gone with a document it cited.
  const content = taken.content ?? null;
  const isChanged = (place: string) =>
    canonicalJson(standing(proposal, place)) !== canonicalJson(standing(content, place));
  return { whole: whole.filter(isChanged), beside: beside.filter(isChanged) };
}

export function withoutFreeWords<P extends JsonValue>(
  free: FreeWords,
  proposal: P,
  taken: Uptake<P> | null = null,
): P | null {
  const { whole, beside } = ofTheAi(free, proposal, taken);
  if (whole.some((place) => says(proposal, place))) return null;
  const said = beside.filter((place) => says(proposal, place));
  return said.length === 0 ? proposal : (said.reduce<JsonValue>(emptied, proposal) as P);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const uptakeKept = <P extends JsonValue>(held: P, told: P, taken: Uptake<P>): Uptake<P> =>
  taken.uptake !== "as_proposed" || canonicalJson(told) === canonicalJson(held)
    ? taken
    : { uptake: "edited", content: told };

export function proposalsTold(
  hold: WorkHold,
  ctx: CallContext,
  free: FreeWords,
): <T extends Whole>(made: MadeBy, held: T, taken?: Uptake<JsonValue> | null) => T | null {
  const kernel = Hold.of(hold);
  let seen: ReturnType<RunReads["seen"]> | null = null;
  return ({ by, machine, at: made }, held, taken = null) => {
    if (!machine) return held;
    seen ??= kernel.readsSeen(ctx);
    const reads = seen({ by, at: made });
    if (reads === true) return held;
    // Nothing is kept from the system's own calls: to them `false` says only that nothing is known of the run, and a job
    // that goes over what is open would else lose it. An open proposal is told to nobody else from whom something is kept.
    // Whoever set it aside was told it once, and its going would tell them that something is hidden.
    const isKept = reads === false && ctx.class !== "scheduler";
    const isAnybodys = taken !== null || held.aside?.by === ctx.caller;
    if (isKept && !isAnybodys) return null;
    // Whoever set it aside knows what they wrote: their own reason, gone, would tell them that something is hidden.
    const silent = (told: typeof held): typeof held =>
      held.aside == null || held.aside.by === ctx.caller ? told : { ...told, aside: { ...held.aside, reason: null } };
    // With no words of the AI's own nothing goes with what is gone; from whom something is kept, another's reason is.
    if (free.whole.length + free.beside.length === 0) return isKept ? silent(held) : held;
    const proposal = withoutFreeWords(free, held.proposal, taken);
    return proposal === null ? null : silent({ ...held, proposal });
  };
}

export const keptByReads: typeof C.keptByReads = (hold, ctx) => {
  const kernel = Hold.of(hold);
  const [isOverSeen, seen] = [kernel.overSeen(ctx), kernel.readsSeen(ctx)];
  return ({ by, machine, at: made }) => machine && isOverSeen(by) && seen({ by, at: made }) === false;
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedToForget: typeof C.askedToForget = ({ ground, follows }, over = { form: "whole" }) => ({
  over,
  ground: ground.ground,
  ...(follows === undefined ? {} : { follows }),
});
