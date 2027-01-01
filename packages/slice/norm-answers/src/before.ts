// What a call had been told of a norm by a time, as before an event was withdrawn that the act goes by: by what was noted
// until then alone, so that nothing which came to count later, and that the call may not see, changes the answer.
import { sql } from "@civicsmith/kernel-store";
import { gate } from "@civicsmith/slice-project-stances";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { isSeen, toldOf } from "./counts.ts";
import { handedKept } from "./handed.ts";
import { pairFrom } from "./named.ts";
import { eachHad, tellsAll } from "./reading.ts";
import { pairNamed, spellingsOf } from "./spelling.ts";
import { rowsOf } from "./standing.ts";
import { State } from "./state.ts";
import { ACT, ASKED, TURNED } from "./tables.ts";
import { readAs } from "./values.ts";

// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const wasTold: typeof C.wasTold = (handle, ctx, of, that, before) => {
  const state = State.of(handle).during(ctx);
  const given = gate(state.given.stances, ctx, of.project);
  if (!given.ok) return false;
  const eyes = { ctx, gate: given.value };
  const pair = pairFrom(state, of);
  // Of two events joined since the withdrawal each goes by what was held of it alone: only who sees a paper that the call
  // doesn't see can have joined them.
  const then = (event: string) => eventWithdrawn(state.given.time, ctx, event)[0]?.event;
  const its = then(of.event);
  const spelled = spellingsOf(state, pair).filter((one) => {
    const held = pairNamed(state, one);
    return its === undefined || (held !== null && then(held.event) === its);
  });
  const isTold = (documents: readonly string[]) => tellsAll(toldOf(state, eyes, documents), documents);
  const stood = spelled
    .flatMap((one) =>
      state.rows(
        sql`SELECT n, outcome, documents FROM ${TURNED} WHERE pair = ${one} AND from_at < ${before} ORDER BY n DESC LIMIT 1`,
      ),
    )
    .sort((one, other) => Number(other.n) - Number(one.n));
  const turned = stood.flatMap(({ documents }) => readAs<readonly string[]>(documents));
  const kept = handedKept(state, eyes, rowsOf(state, pair));
  if (stood.length === 0 || !isTold(turned) || turned.some((one) => kept.has(one))) return false;
  if (stood[0]?.outcome === that) return true;
  // It read otherwise by then, so it was told only to whom all of it was: its history, and what was asked for it.
  const asked = spelled.flatMap((one) =>
    state.rows(
      sql`SELECT a.question FROM ${ASKED} a JOIN ${ACT} c ON c.act = a.act WHERE a.pair = ${one} AND c.at < ${before}`,
    ),
  );
  return (
    isTold(eachHad(state, pair, spelled).flatMap(({ had, documents }) => (had.until < before ? documents : []))) &&
    asked.every(({ question }) => isSeen(state, ctx, String(question)))
  );
};
