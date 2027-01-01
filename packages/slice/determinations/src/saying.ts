// The statement of a norm as it is shown on a page of the team.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { RuleList, Worked } from "@civicsmith/found-rule-questions";
import { civicsmithSays, thingCalled } from "@civicsmith/slice-case-facts";
import type { NormRead } from "@civicsmith/slice-norm-answers";
import { eventOf } from "@civicsmith/substrate-time";
import { detailsTold, officeTold } from "./acting.ts";
import type { Eyes } from "./eyes.ts";

/** The whole of what Civicsmith says of a norm, by the list that it is read by; `null` where none is stated. It names the
 *  office as a letter and a case do, with those of its published numbers whose papers the call sees: whether such a paper
 *  may stand outside is asked where the statement goes out. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function saysOf(eyes: Eyes, act: { readonly event: string; readonly office: string }, read: NormRead) {
  const { state, ctx } = eyes;
  const { shows } = read;
  if (!("by" in shows)) return null;
  const held = ruleList(shows.by.list);
  const event = eventOf(state.given.time, ctx, act.event);
  if (held === null || held.sha256 !== shows.by.sha256 || !event.ok) return null;
  const office = officeTold(state, ctx, act.office, (passages) =>
    passages.every(({ document }) => eyes.sees(document)),
  );
  // An office that the registry doesn't hold has no name to state it by.
  if (office.name === null) return null;
  return civicsmithSays(held.holds as unknown as RuleList, shows.worked as unknown as Worked, {
    what: detailsTold(state, ctx, act, read.dated, null, () => true, "team").what,
    office: thingCalled(office),
    reaches: shows.reaches,
    leftOut: shows.aboutOthers,
  });
}
