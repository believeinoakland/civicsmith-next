// What made a turn so, or not so: each part taken by itself, by the keys of what it rests on.
import type { Turn } from "../contract.ts";

/** What makes it so and what makes it not so, `null` where it can't be that. */
export type Rests = { readonly yes: ReadonlySet<string> | null; readonly no: ReadonlySet<string> | null };

const join = (sets: readonly ReadonlySet<string>[]): ReadonlySet<string> => new Set(sets.flatMap((s) => [...s]));

export function restOf(t: Turn, of: (question: string) => Rests): Rests {
  if ("question" in t) return of(t.question);
  if ("not" in t) {
    const { yes, no } = restOf(t.not, of);
    return { yes: no, no: yes };
  }
  // Of an `all` that is so and of an `any` that isn't, every part made it; else the parts that did.
  const [parts, whole, part] = "all" in t ? ([t.all, "yes", "no"] as const) : ([t.any, "no", "yes"] as const);
  const each = parts.map((x) => restOf(x, of));
  const every = each.map((r) => r[whole]).filter((s) => s !== null);
  const some = each.map((r) => r[part]).filter((s) => s !== null);
  const [wholly, partly] = [every.length === each.length ? join(every) : null, some.length > 0 ? join(some) : null];
  return whole === "yes" ? { yes: wholly, no: partly } : { yes: partly, no: wholly };
}
