// What a project is left with if a member goes, from it or from the team.
import type { Actor } from "@civicsmith/kernel-store";
import { standingBehind } from "@civicsmith/slice-operations";
import type * as C from "../contract.ts";
import { standingAccounts } from "./accounts.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { joinedAs, ownsAs, type Reading } from "./sight.ts";

/** Which of the project's fetches present as the member, `null` where that cannot be read. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
async function behindIn({ state, project }: Reading, member: Actor): Promise<C.IfTheyLeave["behind"]> {
  const found: NonNullable<C.IfTheyLeave["behind"]>[number][] = [];
  for (const kind of ["watch", "sweep"] as const) {
    const all = await standingBehind(state.given.operating, kind)(member);
    if (all === null) return null;
    found.push(...all.filter((one) => one.project === project).map(({ ref }) => ({ kind, ref })));
  }
  return found;
}

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:2v5tcg — A project always has an owner
// canon:r8gy5z — Only an owner removes a participant
export const leavesRun: RunOf<typeof C.ifTheyLeave> = async (state, ctx, args) => {
  const isOther = args.member !== null && args.member !== ctx.caller;
  const read = isOther ? ownsAs(state, ctx, args.project) : joinedAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const member = (args.member ?? ctx.caller) as Actor;
  const { joined, owners } = state.given;
  if (!joined(reading.project, member)) return refuse("member_not_joined");
  const active = owners(reading.project)?.active ?? [];
  return accept({
    onlyOwner: active.length === 1 && active[0] === member,
    accounts: standingAccounts(reading.shelf, member),
    behind: await behindIn(reading, member),
    confidential: state.confidential?.(reading.project, member) ?? null,
  });
};
