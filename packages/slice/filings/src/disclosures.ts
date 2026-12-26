// What a text or a packet says of what it rests on, and the stamp it leaves with. Both are asked at once, so that a file
// says what stood in its own commit.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DisclosureHeld } from "@civicsmith/slice-action";
import { actionOf } from "@civicsmith/slice-action";
import type { RestsOnHeld } from "@civicsmith/slice-determinations";
import { type ImportedFindingRef, workNamed } from "@civicsmith/slice-import";
import { barOf } from "@civicsmith/slice-project-stances";
import { stampRendering } from "@civicsmith/slice-public-read";
import type * as C from "../contract.ts";
import { actionWhole, determinationWhole } from "./rests.ts";
import { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { accept, asJson, must, refuse } from "./values.ts";

const same = (value: unknown): string => canonicalJson(asJson(value));

/** Another team's finding, with whose it is as that is read now. Why this team accepted it, and what a member found
 *  missing, stay inside. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function anotherTeams(state: State, finding: ImportedFindingRef): C.FaceDisclosure {
  const named = workNamed(state.given.importing, finding);
  if (named === null) return { discloses: "another_team", finding, work: null } as C.FaceDisclosure;
  const { team, case: of, edition, shown, says, acceptedAt } = named;
  const work = { team, case: of, edition, shown, says, acceptedAt };
  return { discloses: "another_team", finding, work } as C.FaceDisclosure;
}
/** What a finding discloses: nothing, where it is the team's own and published. */
// canon:tytt9b — Everything prepared from an action resting on held findings says so
function ofFinding(eyes: Eyes, rests: RestsOnHeld): readonly C.FaceDisclosure[] {
  if (rests.from === "published") return [];
  if (rests.from === "accepted") return [anotherTeams(eyes.state, rests.finding)];
  return eyes.sees(rests.finding) ? [{ discloses: "checked_not_published", checkedAt: rests.checkedAt }] : [];
}
/** What an action itself discloses. What it discloses is so whoever asks, so whatever of that the call isn't shown is
 *  withheld from it. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
function ofAction(eyes: Eyes, action: string): readonly C.FaceDisclosure[] {
  const { state, ctx } = eyes;
  const held = actionOf(state.given.actions, ctx, action);
  const mine = held.ok ? held.value.discloses : [];
  const seen = new Set(mine.map(same));
  return actionWhole(state, action).discloses.flatMap((one: DisclosureHeld): readonly C.FaceDisclosure[] => {
    if (!seen.has(same(one))) eyes.withheld = true;
    // An override is read whole or in part: that a determination carries the claim since may be kept from a call.
    if (one.discloses === "override")
      return mine.flatMap((each) => (each.discloses === "override" && !eyes.tells(each.reason.act) ? [each] : []));
    if (!seen.has(same(one))) return [];
    if (one.discloses !== "another_team") return [one];
    const under = determinationWhole(state, one.determination)?.rests ?? [];
    return under.flatMap((rests) => (rests.from === "accepted" ? ofFinding(eyes, rests) : []));
  });
}
/** Everything that what is made of an action and of these findings discloses, each once. */
export function disclosedBy(eyes: Eyes, action: string | null, rests: readonly RestsOnHeld[]) {
  const all = [...(action === null ? [] : ofAction(eyes, action)), ...rests.flatMap((one) => ofFinding(eyes, one))];
  return [...new Map(all.map((one) => [same(one), one] as const)).values()];
}
export const disclosuresFor: typeof C.disclosuresFor = (handle, ctx, action, rests) => {
  const state = State.of(handle);
  const eyes = action === null ? Eyes.onTemplates(state, ctx) : Eyes.on(state, ctx, action);
  if (eyes === null) return { discloses: [], withheld: true };
  return { discloses: disclosedBy(eyes, action, rests), withheld: eyes.withheld };
};

/** The stake a project declares in its matter, and since when, none where there is no project; or that it can't be read. */
export function stakeDeclared(state: State, project: Id<string> | null) {
  const declared = project === null ? { stake: null, since: null } : state.given.stake(project);
  if (declared === null) return refuse("stake_unread");
  const { stake: says, since } = declared;
  if (says === null) return accept(null);
  return since === null ? refuse("stake_unread") : accept({ says, since });
}
/** Whether a credit is one its member may choose for themself: their own handle, or the cover the roster has of them. */
function creditIsTheirs(state: State, ctx: CallContext, credit: Parameters<typeof C.stampFor>[4]): boolean {
  if (credit.level === "name") return credit.name === String(ctx.caller);
  return credit.level !== "cover" || credit.name === state.given.cover(ctx.caller);
}
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stampFor: typeof C.stampFor = (handle, ctx, project, bytes, credit) => {
  const state = State.of(handle);
  const { publicRead, stances, whole } = state.given;
  if (!creditIsTheirs(state, ctx, credit)) return refuse("credit_not_yours");
  const matterStake = stakeDeclared(state, project);
  if (!matterStake.ok) return matterStake;
  // What leaves says the bar the project has, whoever sends it.
  const bar = project === null ? null : (must(barOf(stances, whole(), project), "a project's bar")?.bar ?? null);
  const stamped = { bytes, date: state.instant(), author: credit, bar, matterStake: matterStake.value };
  return accept(stampRendering(publicRead, stamped));
};
