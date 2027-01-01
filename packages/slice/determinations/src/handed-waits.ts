// What a member is told of a paper that an office handed to another: that it waits for their agreement. Which papers wait
// for whom is `slice/norm-answers`' to say, at each reading; here it is told on the determination where the paper is laid.
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { agreeHanded, type HandedWaiting, handedWaiting } from "@civicsmith/slice-norm-answers";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { determinationSeen } from "./eyes.ts";
import { supersededBy } from "./kept.ts";
import { eventNow, officeNow, sameNorm } from "./spelling.ts";
import { isActSeenAs } from "./standing.ts";
import type { State } from "./state.ts";
import { DETERMINATION } from "./tables.ts";
import { accept, must } from "./values.ts";

// canon:aaf77f — A surface never infers a To-do's resolving act from its class
export const HANDED_WAITS = must(
  declareItemKind<C.HandedUnagreedCode>({
    owner: PACKAGE_NAME,
    name: "handed_agreement_wanted",
    // Never given to another kind: what members did with items is kept under it.
    id: "determinations-3",
    aboutBody: false,
    machineWork: false,
    says: ["handed_unagreed"],
    class: "to_do",
    resolves: [agreeHanded],
  }),
  "the kind of item for a paper that waits for a second member's agreement",
);

/** The newest determination that the call sees of the act and the norm for which a paper is laid, where the paper is
 *  read and agreed to; `null` for none. One of which it isn't told that it is of that act is none. */
function readOn(state: State, ctx: CallContext, { of }: HandedWaiting): C.DeterminationId | null {
  const rows = state.rows(
    sql`SELECT determination FROM ${DETERMINATION} WHERE project = ${of.project} ORDER BY n DESC`,
  );
  for (const row of rows) {
    const determination = String(row.determination) as C.DeterminationId;
    const seen = determinationSeen(state, ctx, determination);
    if (seen === null || supersededBy(state, determination) !== null) continue;
    const { kept, eyes } = seen;
    const isOfAct =
      eventNow(state, kept.event) === eventNow(state, of.event) && officeNow(state, kept.office) === of.office;
    const isOfNorm = kept.norms.some((one) => sameNorm(one, of));
    if (isOfAct && isOfNorm && isActSeenAs(eyes, kept, of.event)) return determination;
  }
  return null;
}

/** To each who may agree by their own name: any one of them ends it for all. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const handedProducer = (state: State): ItemProducerSpec => ({
  name: "determinations_handed",
  raises: [HANDED_WAITS],
  async read(ctx, after, limit) {
    const items: Item[] = [];
    const waiting = [...handedWaiting(state.given.answers, ctx)].sort((one, other) => (one.word < other.word ? -1 : 1));
    for (const one of waiting) {
      if (after !== null && one.word <= after) continue;
      const determination = readOn(state, ctx, one);
      if (determination === null) continue;
      if (items.length === limit) return accept({ items, next: items.at(-1)?.key ?? null });
      const on = { kind: "determination", id: determination } as const;
      const says = { code: "handed_unagreed", values: { by: one.by } } as const;
      const item: Item<C.HandedUnagreedCode> = {
        kind: HANDED_WAITS,
        key: one.word,
        subject: { ...on, title: null },
        instances: [],
        case: { kind: "project", id: one.of.project },
        summary: says,
        detail: says,
        basis: { rests: [on, { kind: "document", id: one.document }], derivation: null },
        door: [{ op: agreeHanded, on }],
        options: [],
        raised: { at: one.at },
        deadline: null,
        addressed: [{ to: "member", member: ctx.caller }],
      };
      items.push(item);
    }
    return accept({ items, next: null });
  },
});
