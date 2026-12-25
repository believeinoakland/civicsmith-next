// How something a plan relies on stands, asked of its owner each time and kept nowhere. The one place that asks.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { followSeen, watchStands } from "@civicsmith/slice-following";
import { watchReader } from "@civicsmith/slice-operations";
import { obligationOf } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** A watch as a call that may see it finds it: what it goes by, the address watched or what the duty asks, `null` where
 *  its owner tells none; its own project, `null` for none; the projects by which it is seen, `null`
 *  where whoever sees the plan sees it as far as its owner tells; its last day, `null` for none set, and for a duty
 *  always, which has none of its own; whether it has ended; whether it is a policy's; and the one member who sees it,
 *  `null` where it isn't one member's. */
export type Watched = {
  readonly title: string | null;
  readonly project: Id<string> | null;
  readonly seenBy: readonly Id<string>[] | null;
  readonly until: string | null;
  readonly ended: boolean;
  readonly policy: boolean;
  readonly only: Actor | null;
};

/** Takes the call's context and a watch, and answers how it stands; `null` alike for one not held and one the call may
 *  not see. */
export function watchOf(state: State, ctx: CallContext, { of, id: asked }: C.WatchRef): Watched | null {
  const id = asked as Id<string>;
  const { following, operating, obligations } = state.given;
  if (of === "follow") {
    if (!followSeen(following, ctx, id)) return null;
    const stands = watchStands(following, id);
    if (stands === null) return null;
    const { project, seenBy, until, policy } = stands;
    return { title: null, project, seenBy, until, ended: stands.state !== "standing", policy, only: null };
  }
  if (of === "address") {
    const reader = watchReader(operating);
    const stands = reader.seen(ctx, id) ? reader.standing(id) : null;
    if (stands === null) return null;
    const { address, project, until, ended } = stands;
    return {
      title: address,
      project,
      seenBy: project === null ? null : [project],
      until,
      ended,
      policy: false,
      only: null,
    };
  }
  if (of === "duty") {
    const duty = obligationOf(obligations, ctx, id, state.today().day);
    if (!duty.ok) return null;
    const ended = duty.value.withdrawn !== null;
    const { act } = duty.value.fields.performance;
    return { title: act, project: null, seenBy: null, until: null, ended, policy: false, only: null };
  }
  const question = state.questions?.read(ctx, id) ?? null;
  if (question === null) return null;
  const { member, until, ended } = question;
  return { title: null, project: null, seenBy: null, until, ended, policy: false, only: member };
}
