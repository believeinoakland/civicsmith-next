// What members are told: that a determination came to read undetermined, once for each time, until somebody looks again.
import {
  type Addressed,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { LookAgainCode } from "../contract.ts";
import { reevaluate, supersede } from "./declare.ts";
import { determinationRead } from "./held.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { unsettledBy } from "./standing.ts";
import { type DeterminationsState, isSession, seesProject } from "./state.ts";
import { DETERMINATION } from "./tables.ts";
import { idOf } from "./values.ts";

const LOOK_AGAIN: ItemKind<LookAgainCode> = must(
  declareItemKind<LookAgainCode>({
    owner: PACKAGE_NAME,
    name: "determination_look_again",
    id: "determination-1",
    aboutBody: false,
    machineWork: false,
    says: ["check_void", "check_unread", "source_moved", "acceptance_ended", "edition_withdrawn", "edition_deleted"],
    class: "to_do",
    resolves: [reevaluate, supersede],
  }),
  "the kind of item for a determination to look at again",
);
export const DETERMINATIONS_ITEMS = Object.freeze([LOOK_AGAIN] as const);

/** Whom it is for: the member who last looked at the determination, or, once they left its project, its owners. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressedTo(state: DeterminationsState, project: string, member: string): Addressed {
  const { joined } = state.given;
  return joined(idOf(project), member as Actor)
    ? [{ to: "member", member: member as Actor }]
    : [{ to: "owners", project: idOf(project) }];
}

function lookAgain(eyes: Eyes, row: Row): Item<LookAgainCode> | null {
  const { state, ctx } = eyes;
  const held = determinationRead(row);
  if (!seesProject(ctx, held.project) || held.unsettledAt === null) return null;
  const [code] = unsettledBy(state, held);
  if (code === undefined) return null;
  const on = { kind: "determination", id: held.id } as const;
  const words = { code, values: { at: held.at } } as const;
  return {
    kind: LOOK_AGAIN,
    key: `look_again:${held.id}:${held.unsettled}`,
    subject: { ...on, title: null },
    instances: [],
    case: { kind: "project", id: idOf(held.project) },
    summary: words,
    detail: words,
    basis: { rests: [on], derivation: null },
    door: null,
    options: [],
    raised: { at: held.unsettledAt },
    deadline: null,
    addressed: addressedTo(state, held.project, held.lookedBy),
  };
}

export const producer = (state: DeterminationsState): ItemProducerSpec => ({
  name: "determinations",
  raises: DETERMINATIONS_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    const list = ["items", ctx.caller];
    const from = orderAfter(state, list, after, 0);
    if (!from.ok) return refuse("position_malformed" as ForeignCode);
    // It is resolved by a member's own act, in their session.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const rows = batches(from.value, (n) =>
      state.rows(
        sql`SELECT * FROM ${DETERMINATION} WHERE unsettled_at IS NOT NULL AND superseded_by IS NULL AND n > ${n} ORDER BY n LIMIT 100`,
      ),
    );
    return accept(await pageOf<Item>(state, list, rows, limit, (row) => lookAgain(eyes, row) as Item | null));
  },
});
