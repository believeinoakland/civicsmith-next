// The statement of a norm as it is shown on a page of the team.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { RuleList, Worked } from "@civicsmith/found-rule-questions";
import { civicsmithSays } from "@civicsmith/slice-case-facts";
import type { NormRead } from "@civicsmith/slice-norm-answers";
import { entityOf } from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import { detailsTold } from "./acting.ts";
import type { Eyes } from "./eyes.ts";

/** The whole of what Civicsmith says of a norm, by the list that it is read by; `null` where none is stated. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function saysOf({ state, ctx }: Eyes, act: { readonly event: string; readonly office: string }, read: NormRead) {
  const { shows } = read;
  if (!("by" in shows)) return null;
  const held = ruleList(shows.by.list);
  const event = eventOf(state.given.time, ctx, act.event);
  const office = entityOf(state.given.entities, ctx, act.office);
  if (held === null || held.sha256 !== shows.by.sha256 || !event.ok || !office.ok) return null;
  return civicsmithSays(held.holds as unknown as RuleList, shows.worked as unknown as Worked, {
    what: detailsTold(state, ctx, act, read.dated, null, () => true, "team").what,
    office: office.value.label,
    reaches: shows.reaches,
    leftOut: shows.aboutOthers,
  });
}
