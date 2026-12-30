// What members are told: that what an action under way rests on moved. An item is worked out at each reading, under the
// caller's own sight, so it is there for as long as the determination reads so.
import {
  type Addressed,
  declareItemKind,
  type ItemAct,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type ActionHeld, actionOf, actionsHeld, sightOf, toldOfAction } from "@civicsmith/slice-action-keeping";
import { determinationOf } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { changeAction, changeWithReason, moveAction } from "./declare.ts";
import { PACKAGE_NAME } from "./name.ts";
import { type State, UNDER_WAY } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const MOVED = must(
  declareItemKind<C.BasisMovedCode>({
    owner: PACKAGE_NAME,
    name: "action_basis_moved",
    // Never given to another kind: what members did with items is kept under it.
    id: "action-1",
    aboutBody: true,
    machineWork: false,
    says: ["basis_undetermined", "basis_superseded", "breach_not_found", "statement_moved"],
    class: "status",
  }),
  "the kind of item for an action whose basis moved",
);
export const ACTION_ITEMS: typeof C.ACTION_ITEMS = Object.freeze([MOVED] as const);

type Moved = { readonly determination: string; readonly code: C.BasisMovedCode };
/** The determinations an action rests on that no longer read as it needs, of those the caller sees: each once, by what
 *  first makes it so. Of a statement whose norm's answers are withheld from them nothing is said. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
const movedUnder = ({ rests, states, claimsBreach }: ActionHeld): readonly Moved[] =>
  rests.flatMap(({ on, as }): readonly Moved[] => {
    if (as !== "rests_on" || !("determination" in on)) return [];
    const { determination, breach } = on;
    if (breach?.is === "undetermined") return [{ determination, code: "basis_undetermined" }];
    if (breach?.is === "superseded") return [{ determination, code: "basis_superseded" }];
    const isStated = ({ determination: of, stands }: C.StatementShown) =>
      of === determination && (stands === "moved" || stands === "gone");
    if (states.some(isStated)) return [{ determination, code: "statement_moved" }];
    return breach?.is === "no_breach" && claimsBreach ? [{ determination, code: "breach_not_found" }] : [];
  });
/** When it moved, where that is told: a determination says by which it was superseded, and not since when it falls. */
function raisedAt(state: State, ctx: CallContext, { determination, code }: Moved) {
  const held = determinationOf(state.given.determinations, ctx, determination);
  if (held.ok && held.value.standing.is === "superseded") {
    const later = determinationOf(state.given.determinations, ctx, held.value.standing.by);
    if (later.ok) return { at: later.value.at };
  }
  return { at: null, why: code } as const;
}
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressed(state: State, { action, project }: ActionHeld): Addressed {
  const told = toldOfAction(state.handle, action);
  if (told === "all_who_see") return told;
  const [first, ...others] = told.map((member) => ({ to: "member", member }) as const);
  if (first !== undefined) return [first, ...others];
  return project === null ? "all_who_see" : [{ to: "owners", project }];
}

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const producer = (state: State): ItemProducerSpec => ({
  name: "actions",
  raises: ACTION_ITEMS,
  async read(ctx, after, limit) {
    const by = { project: null, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: true };
    const page = actionsHeld(state.handle, ctx, by, after, limit);
    if (!page.ok) return refuse(page.code as string as ForeignCode);
    const items = page.value.items.flatMap((brief) => {
      if (!UNDER_WAY.includes(brief.state) || sightOf(state.handle, ctx, brief.action) !== "sees") return [];
      const held = must(actionOf(state.handle, ctx, brief.action), "an action just listed");
      const moved = movedUnder(held);
      const [first] = moved;
      if (first === undefined) return [];
      const on: ItemRef = { kind: "action", id: held.action };
      const says = { code: first.code, values: { determinations: moved.length } };
      const to = (op: ItemAct<never>["op"]): ItemAct<never> => ({ op, on });
      return [
        {
          kind: MOVED,
          // Another determination, or the same one reading another way, is another item.
          key: `${held.action} ${first.determination} ${first.code}`,
          subject: { ...on, title: held.name.words },
          instances: [],
          case: held.project === null ? null : ({ kind: "project", id: held.project } as const),
          summary: says,
          detail: says,
          basis: {
            rests: moved.map(({ determination }) => ({
              kind: "determination",
              id: determination,
            })) as readonly ItemRef[],
            derivation: { shown: true, how: says } as const,
          },
          door: [to(changeAction as never), to(changeWithReason as never), to(moveAction as never)] as const,
          options: [],
          raised: raisedAt(state, ctx, first),
          deadline: null,
          addressed: addressed(state, held),
        },
      ];
    });
    return accept({ items, next: page.value.next });
  },
});
