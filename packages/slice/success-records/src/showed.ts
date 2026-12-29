// By which determinations a breach was shown, and what cured it, of an outcome that was carried to a case. What the
// evidence shows can change afterwards, and another determination take the place of one: what a sentence was carried on
// is still what showed it then. It is asked of the whole record, and says nothing of who may see any of them.
import { coversPart, type ListPart } from "@civicsmith/found-rule-questions";
import { consequenceOf, cureOf } from "@civicsmith/slice-breach-effects";
import { determinationLine, determinationOf } from "@civicsmith/slice-determinations";
import type { Carried } from "./outcomes.ts";
import { partOf } from "./ruling.ts";
import type { State } from "./state.ts";

/** `broken`: of what cured a breach, the part of the norm that was broken, of which a later outcome on another says nothing. */
type Named = { readonly norm: string | null; readonly portion: string | null; readonly broken?: ListPart | null };
/** The determinations that show that a norm reads as `says`, the oldest first, given the one of their line under which it
 *  is read now: that one alone, while it does read so. Once it reads otherwise, or can't be told, the one that stood when
 *  the outcome was carried and each that took its place: how a norm read as one was made isn't kept with it, so any of
 *  these may be what showed it to whoever was told of the outcome. */
function shownUnder(
  { given: { determinations, whole } }: State,
  { at }: Carried,
  last: string,
  { norm, portion, broken }: Named,
  says: "not_followed" | "followed",
): readonly string[] {
  const read = (id: string) => {
    const one = determinationOf(determinations, whole(), id);
    return one.ok ? one.value : null;
  };
  const now = read(last);
  const isOfPart = (one: NonNullable<typeof now>["norms"][number]) =>
    broken === undefined || coversPart(partOf(one), broken);
  const isShown =
    now?.norms.some(
      (one) => one.norm === norm && one.portion === portion && one.reads === says && isOfPart(one),
    ) === true;
  if (now === null || isShown) return [last];
  const line: readonly string[] = determinationLine(determinations, now.determination).map((one) => one.determination);
  const upTo = line.slice(0, line.indexOf(last) + 1);
  // One made in the very instant of the carrying may have come after it.
  const stood = upTo.findLastIndex((id) => Date.parse(read(id)?.at ?? at) < Date.parse(at));
  return upTo.slice(Math.max(stood, 0));
}
/** The determinations that an outcome rests on: those that show its breach, and those that show the later act that cured
 *  it. A success has neither, and a cure by which the office undid the act has none of the second. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function showedBy(
  state: State,
  one: Carried,
): { readonly breach: readonly string[]; readonly cured: readonly string[] } {
  const { effects, whole } = state.given;
  const { kind, id } = one.of;
  if (kind === "addressed") {
    const part = consequenceOf(effects, whole(), id);
    const breach = part.ok ? shownUnder(state, one, part.value.determination, part.value, "not_followed") : [];
    return { breach, cured: [] };
  }
  const cure = kind === "cure" ? cureOf(effects, whole(), id) : null;
  if (cure?.ok !== true) return { breach: [], cured: [] };
  const { breach, by, norm, portion, part: broken } = cure.value;
  return {
    breach: shownUnder(state, one, breach, cure.value, "not_followed"),
    cured: "undone" in by ? [] : shownUnder(state, one, by.followed, { norm, portion, broken }, "followed"),
  };
}
