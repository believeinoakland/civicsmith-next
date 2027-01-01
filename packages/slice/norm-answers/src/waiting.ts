// The papers of which a member said who handed them over, and to which the caller may agree: for whoever tells them so.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { named } from "./named.ts";
import { normShown } from "./reading.ts";
import { pairNamed } from "./spelling.ts";
import { idOf, State } from "./state.ts";
import { ACT, HANDED } from "./tables.ts";

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const handedWaiting: typeof C.handedWaiting = (handle, ctx) => {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return [];
  const state = State.of(handle).during(ctx);
  // Whether one may be agreed to is `handedShown`'s alone to say. Here only what it would refuse in any case is left out.
  const rows = state.rows(
    sql`SELECT h.act, h.pair, h.document, a.by_actor, a.at FROM ${HANDED} h JOIN ${ACT} a ON a.act = h.act WHERE h.agrees_to IS NULL AND h.over IS NULL AND h.digest IS NOT NULL AND a.by_actor <> ${ctx.caller} AND NOT EXISTS (SELECT 1 FROM ${HANDED} g WHERE g.agrees_to = h.act AND g.over IS NULL AND g.digest = h.digest) ORDER BY h.n`,
  );
  return rows.flatMap((row) => {
    const [pair, document] = [pairNamed(state, String(row.pair)), idOf(row.document)];
    const at = pair === null ? null : named(state, ctx, pair);
    if (at === null || !at.ok) return [];
    const { eyes, pair: of } = at.value;
    const laid = normShown(state, eyes, of).answers.flatMap(({ laid }) => laid);
    const waits = laid.some(
      ({ handed, documents }) =>
        handed?.mayAgree === true && handed.said?.act === row.act && documents.some((one) => one.document === document),
    );
    if (!waits) return [];
    const { project, event, office, norm, portion } = at.value.own;
    const word = String(row.act) as C.AnswerActId;
    return [
      {
        of: { project, event, office, norm, portion },
        document,
        word,
        by: String(row.by_actor) as C.HandedWaiting["by"],
        at: String(row.at) as C.HandedWaiting["at"],
      },
    ];
  });
};
