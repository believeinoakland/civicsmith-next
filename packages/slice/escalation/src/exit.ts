// What an escalation wants before it may end, and what settled each norm once it did: one reading for its page and for the
// act that ends it. Which ending there may be is said here alone (`mayEnd`).
import { type AllAddressed, breachEnded, cureOf } from "@civicsmith/slice-breach-effects";
import type { CureShown, DeterminationHeld } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { pursuedTold, type Told, toldOf } from "./breach.ts";
import { mayMove } from "./effects.ts";
import { documentsSeen, type Reader, type Seen } from "./eyes.ts";
import { type HeldNorms, heldNorms, isUnnoted, keyOf, lastOf, type Norm, partOf } from "./line.ts";
import type { NormEnded } from "./standing.ts";
import type { State } from "./state.ts";

type NormExit = C.ExitShown["norms"][number];
/** The exit as the call is told it, and whether anything of it is kept from the call. */
export type ExitNow = { readonly exit: C.ExitShown; readonly isWhole: boolean };

/** The cures that stand along a line and that the call may see, each with the key of the breach it cures. A breach's
 *  cures are read under the last determination that names its norm. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function curesSeen(
  line: readonly DeterminationHeld[],
  shown: readonly (DeterminationHeld | null)[],
): readonly { readonly key: string; readonly cure: CureShown }[] {
  const keys = new Map(
    line.flatMap(({ curedBy }) =>
      curedBy.flatMap(({ cure, norm, portion }) => (norm === null ? [] : [[cure, keyOf({ norm, portion })] as const])),
    ),
  );
  const seen = new Map(shown.flatMap((one) => (one?.curedBy ?? []).map((cure) => [cure.cure, cure] as const)));
  return [...seen.values()].flatMap((cure) => {
    const key = keys.get(cure.cure);
    return cure.stands && key !== undefined ? [{ key, cure }] : [];
  });
}

/** What the evidence shows of a norm that had read as not followed, on every part that was broken, and how it came to: every
 *  change from the last time it read so on. Each outcome is told with the part of the norm it speaks of. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
function noBreachOf(one: Norm, held: HeldNorms): C.ShownNoBreach | null {
  const { reads, had } = one;
  const [latest] = had;
  const last = had.findIndex(({ outcome }) => outcome === "not_followed");
  // Until the change is noted it can't be said since when there was none, nor by what.
  if ((reads !== "followed" && reads !== "asked_nothing") || last < 0 || isUnnoted(one, held)) return null;
  const changes = had
    .slice(0, last + 1)
    .map(({ outcome, part, until, moved, by }) => ({ outcome, part, until, moved, by }));
  return { reads, part: partOf(one), since: (latest as Norm["had"][number]).until, changes };
}

/** Which ending the evidence and the cures allow, or none: never a choice of two, since the one asks for a cure and the
 *  other for none. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
export function endingOf(norms: readonly NormExit[], harm: AllAddressed): C.EscalationEnding | null {
  if (norms.length === 0 || norms.some(({ settled }) => settled === null)) return null;
  if (norms.every(({ settled }) => settled !== null && "noBreach" in settled)) return "no_breach";
  return harm === "addressed" ? "restored" : null;
}

/** What of the harm is told where how a norm reads is kept from the call: that none is recorded, or all put right, may be
 *  otherwise then. */
const harmTold = (harm: AllAddressed, { isWhole }: Told): AllAddressed =>
  isWhole || harm === "not_addressed" ? harm : "undetermined";

/** How the norms pursued stand now, by the evidence and by the cures, one from before the opening too. */
export function exitNow(state: State, one: Seen): ExitNow {
  const { line, shown, reader } = one;
  const told = toldOf(state, one);
  const pursued = pursuedTold(state, one, told);
  const ended = breachEnded(state.given.effects, reader.ctx, line[0].determination, [...pursued.values()]);
  const settledBy = new Map(ended?.restored.map((each) => [keyOf(each), each.by]));
  const cures = curesSeen(line, shown);
  const held = heldNorms(state, line);
  const isUnsettled = lastOf(line).standing.is === "undetermined";
  const norms = [...pursued].map(([key, { norm, portion }]): NormExit => {
    const reading = told.norms.get(key) as Norm;
    const by = settledBy.get(key) ?? null;
    const cured = by === "cure" ? cures.find((each) => each.key === key)?.cure : undefined;
    const noBreach = by === "determination" ? noBreachOf(reading, held) : null;
    // While the last determination reads undetermined no breach is cleared, of a norm that it leaves out either.
    const isOpen = isUnsettled && reading.reads !== null && reading.reads !== "not_followed";
    return {
      norm,
      portion,
      now: isOpen ? "undetermined" : reading.reads,
      part: partOf(reading),
      settled:
        cured !== undefined
          ? { cured: { cure: cured.cure, part: cured.part, by: cured.by } }
          : noBreach !== null
            ? { noBreach }
            : null,
    };
  });
  const consequences = harmTold(ended?.addressedSeen ?? "undetermined", told);
  // One that is stopped is reopened first.
  const mayEnd = told.isWhole && mayMove(one.stands.state, "ended") ? endingOf(norms, consequences) : null;
  return { exit: { norms, consequences, mayEnd }, isWhole: told.isWhole };
}

/** What settled a norm as it is read once the escalation ended: a cure by what the call may not see is as none, and a
 *  document that is gone is left out. `undefined` where one is kept from the call. */
// canon:m3nb22 — A count is a disclosure
function settledThen(
  state: State,
  reader: Reader,
  { part, cured, noBreach }: NormEnded,
): NormExit["settled"] | undefined {
  if (cured !== null) {
    const held = cureOf(state.given.effects, reader.ctx, cured.cure);
    return held.ok && cured.by in held.value.by ? { cured: { cure: cured.cure, part, by: held.value.by } } : null;
  }
  if (noBreach === null) return null;
  const changes = noBreach.changes.map((change) => ({
    ...change,
    by: change.by.map(({ question, documents }) => ({
      question,
      documents: documentsSeen(state, reader, documents),
    })),
  }));
  if (changes.some(({ by }) => by.some(({ documents }) => documents === null))) return undefined;
  return { noBreach: { ...noBreach, changes: changes as C.ShownNoBreach["changes"] } };
}
/** What ending an escalation wants, or of one that ended what settled each norm then. */
export function exitShown(state: State, one: Seen): ExitNow {
  const { ended } = one.stands;
  if (ended === null) return exitNow(state, one);
  const told = toldOf(state, one);
  let isWhole = told.isWhole;
  const norms = [...ended.norms].flatMap(([key, kept]): readonly NormExit[] => {
    if (!told.norms.has(key)) return [];
    const settled = settledThen(state, one.reader, kept);
    if (settled === undefined) isWhole = false;
    const { norm, portion, now, part } = kept;
    return settled === undefined ? [] : [{ norm, portion, now, part, settled }];
  });
  // Which ending it was tells how every norm pursued read, and so does this.
  const asked = ended.ending === "restored" ? "addressed" : null;
  return { exit: { norms, consequences: isWhole ? asked : "undetermined", mayEnd: null }, isWhole };
}

/** Which ending an escalation had, as the call may be told: `null` for one not ended, and where how a norm pursued reads is
 *  kept from the call, since an ending tells how every one of them read. */
// canon:m3nb22 — A count is a disclosure
export const endingTold = (state: State, one: Seen): C.EscalationEnding | null =>
  one.stands.ended !== null && exitShown(state, one).isWhole ? one.stands.ended.ending : null;
