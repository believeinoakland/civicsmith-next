// What an escalation wants before it may end, and what showed it once it did: one reading for its page and for the act
// that ends it.
import { call } from "@civicsmith/kernel-ops";
import { type AllAddressed, breachEnded, consequencesOf } from "@civicsmith/slice-breach-effects";
import {
  type CureShown,
  type DeterminationHeld,
  type DeterminationId,
  determinationOf,
} from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { type Reader, type Seen, shownTo } from "./eyes.ts";
import { keyOf, type Line, lastOf, lineFrom, normsPursued } from "./line.ts";
import type { State } from "./state.ts";

type NormExit = C.ExitShown["norms"][number];
/** A norm pursued as it is now, with whether the call may see it. */
export type NormNow = NormExit & { readonly seen: boolean };
/** All of the exit that can be answered at once; one that ends an escalation asks it within its transaction. */
export type ExitNow = {
  readonly norms: readonly NormNow[];
  /** Whether the harm was put right, as the record has it and not as the call sees it. */
  readonly addressed: AllAddressed;
  readonly judgedAnew: C.JudgedAnew | null;
};

/** The norms that a line's determinations name, as the call may see them, by their key. */
export const normsShown = (shown: readonly (DeterminationHeld | null)[]): ReadonlySet<string> =>
  new Set(shown.flatMap((one) => one?.norms.map(keyOf) ?? []));

/** The cures that stand along a line and that the call may see, each with the key of the breach it cures. A breach's
 *  cures are read under the last determination that finds it. */
// canon:vs0tsj — Compliance is restored by a cure: a later act determined compliant and linked by a member as the cure
export function curesSeen(
  line: Line,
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

/** Who judged anew, as the determination that took the other's place says it. */
// canon:kx7enk — An escalation can end with "no breach", which says who judged anew, when and why
export const judgedBy = (one: DeterminationHeld | null | undefined): C.JudgedAnew | null =>
  one?.supersedes ? { determination: one.determination, by: one.by, at: one.at, why: one.supersedes.why } : null;

/** How the norms pursued stand by the last determination of the line and by what shows each restored: a determination
 *  in the old one's place, or a cure, one from before the opening too. A new determination that finds a norm complied
 *  with doesn't say whether it was ever broken, and nothing here does. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
export function exitNow(state: State, reader: Reader, line: Line): ExitNow {
  const shown = shownTo(state, reader.ctx, line);
  const visible = normsShown(shown);
  const last = lastOf(line);
  const judged = new Map(last.norms.map((one) => [keyOf(one), one.outcome]));
  const cures = curesSeen(line, shown);
  const pursued = normsPursued(state, line);
  const ended = breachEnded(state.given.effects, reader.ctx, line[0].determination, [...pursued.values()]);
  const restored = new Map(ended?.restored.map((one) => [keyOf(one), one.by]));
  const restoredBy = (key: string): NormExit["restoredBy"] => {
    const by = restored.get(key) ?? null;
    if (by === "determination") return { shownBy: by, determination: last.determination };
    const cure = by === "cure" ? cures.find((one) => one.key === key)?.cure : undefined;
    if (cure === undefined) return null;
    return { shownBy: "cure", determination: "followed" in cure.by ? cure.by.followed : null };
  };
  const norms = [...pursued].map(([key, { norm, portion }]) => ({
    norm,
    portion,
    now: judged.get(key) ?? ("not_judged" as const),
    restoredBy: restoredBy(key),
    seen: visible.has(key),
  }));
  // Of norms that are held no more nothing is shown, and so not that they were followed.
  const anew = last.standing.is === "live" && norms.length > 0 && norms.every(({ now }) => now === "compliant");
  return { norms, addressed: ended?.addressed ?? "undetermined", judgedAnew: anew ? judgedBy(shown.at(-1)) : null };
}

/** Whether what the breach did was all put right, over the determinations of the line, each as the call sees it: joined
 *  as `breachEnded` joins the parts of all of them. */
export async function harmShown(state: State, reader: Reader, line: Line): Promise<AllAddressed> {
  const each = await Promise.all(
    line.map(async ({ determination }): Promise<AllAddressed> => {
      const read = await call(state.given.ops, reader.ctx, consequencesOf, { determination });
      return read.ok ? read.value.addressed : "undetermined";
    }),
  );
  return (["not_addressed", "undetermined", "addressed"] as const).find((one) => each.includes(one)) ?? "none_recorded";
}

/** The norms of whose breaches the call sees a cure by which the office undid the act, standing or not, by their key: a
 *  cure is read under the last determination that names its norm, one after the ending too. */
// canon:m3nb22 — A count is a disclosure
const undoneSeen = (state: State, reader: Reader, line: Line): ReadonlySet<string> =>
  new Set(
    shownTo(state, reader.ctx, lineFrom(state, line[0].determination) ?? line)
      .flatMap((one) => one?.curedBy ?? [])
      .flatMap(({ by, norm, portion }) => ("undone" in by && norm !== null ? [keyOf({ norm, portion })] : [])),
  );
const shownNorm = ({ seen: _, ...norm }: NormNow): NormExit => norm;
/** What ending an escalation wants, or of one ended as restored what showed it then; `null` for one that ended with "no
 *  breach"; and whether a norm of it is kept from the call. */
export async function exitShown(
  state: State,
  { stands: { ended }, line, reader }: Seen,
): Promise<{ readonly exit: C.ExitShown | null; readonly withheld: boolean }> {
  if (ended === null) {
    const { norms, judgedAnew } = exitNow(state, reader, line);
    const seen = norms.filter((one) => one.seen).map(shownNorm);
    const consequences = await harmShown(state, reader, line);
    return { exit: { norms: seen, consequences, judgedAnew }, withheld: seen.length < norms.length };
  }
  const shown = shownTo(state, reader.ctx, line);
  const visible = normsShown(shown);
  if (ended.ending === "no_breach")
    return { exit: null, withheld: [...normsPursued(state, line).keys()].some((key) => !visible.has(key)) };
  const undone = undoneSeen(state, reader, line);
  const norms = ended.norms.map((kept) => {
    const { norm, portion, now } = kept as unknown as Pick<NormExit, "norm" | "portion" | "now">;
    const { shownBy, determination } = kept;
    // A cure by what the call may not see, a determination or, naming none, the office's document, is as none.
    const held =
      determination === null
        ? undone.has(keyOf({ norm, portion }))
        : determinationOf(state.given.determinations, reader.ctx, determination).ok;
    const restoredBy =
      held && shownBy !== null ? { shownBy, determination: determination as DeterminationId | null } : null;
    return { norm, portion, now, restoredBy, seen: visible.has(keyOf({ norm, portion })) };
  });
  const seen = norms.filter((one) => one.seen).map(shownNorm);
  const anew = norms.every(({ now }) => now === "compliant");
  return {
    exit: { norms: seen, consequences: "addressed", judgedAnew: anew ? judgedBy(shown.at(-1)) : null },
    withheld: seen.length < norms.length,
  };
}
