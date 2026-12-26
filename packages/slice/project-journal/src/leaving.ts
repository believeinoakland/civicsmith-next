// What a project is left with if a member goes. It changes nothing, and keeps nobody.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { type ActKind, actsInOrder } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { accountsKept } from "./accounts.ts";
import { takingPart } from "./eyes.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** A named request presents as its member as a watch does, and authority has one name for the two. */
const KIND: Readonly<Record<ActKind, NonNullable<C.IfTheyLeave["behind"]>[number]["kind"]>> = Object.freeze({
  watch: "watch",
  request: "watch",
  sweep: "sweep",
});
const PAGE = 100;
/** The project's acts that present as the member as they stand; `null` where they can't be read. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function behind(state: State, ctx: CallContext, project: Id<string>, member: Actor): C.IfTheyLeave["behind"] {
  type One = NonNullable<C.IfTheyLeave["behind"]>[number];
  const all: One[] = [];
  let after: string | null = null;
  do {
    const page: ReturnType<typeof actsInOrder<One>> = actsInOrder<One>(
      state.given.acts,
      ctx,
      { kinds: ["watch", "request", "sweep"], project, among: null, order: "newest", after, limit: PAGE },
      (act) =>
        act.behind.member === member && (act.state === "standing" || act.state === "in_force")
          ? { kind: KIND[act.kind], ref: act.act as string as Id<string> }
          : null,
    );
    if (!page.ok) return null;
    all.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return all;
}

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:2v5tcg — A project always has an owner
export async function ifTheyLeaveRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly member: string | null },
) {
  const opened = takingPart(state, ctx, args.project);
  if (!opened.ok) return opened;
  const { project, acts } = opened.value.gate;
  const member = (args.member ?? ctx.caller) as Actor;
  if (member !== ctx.caller) {
    if (!acts.may || !acts.owns) return refuse("not_an_owner");
    if (!state.given.joined(project, member)) return refuse("member_not_joined");
  }
  const active = state.given.owners(project)?.active ?? [];
  const answer: C.IfTheyLeave = {
    onlyOwner: active.length === 1 && active[0] === member,
    accounts: accountsKept(state, project).filter(({ by, withdrawn }) => by === member && !withdrawn).length,
    behind: behind(state, ctx, project, member),
    confidential: state.confidential?.(project, member) ?? null,
  };
  return accept(answer);
}
