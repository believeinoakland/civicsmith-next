// What is done over this package's tables once a team's copy is put back. The keys of matters are made again from the
// matters. Nothing of what the consumer keeps for itself leaves with a copy, so it goes on from the end of each feed, and
// by its own first work notes how every option and phase stands and asks after the promises, marking nothing.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { takeKey } from "./changing.ts";
import { beginAnew, passFeeds } from "./consumer.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { rowsOf } from "./rows.ts";
import { runIn, State } from "./state.ts";
import { BASELINE, MATTER_KEY, PLAN, PROMISES_MET } from "./tables.ts";
import { accept, must } from "./values.ts";

const BATCH = 100;
/** Where a rebuild goes on: at the feeds, or after a plan by its place in the lists. */
const FEEDS = "feeds";

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const plansRebuild: typeof C.plansRebuild = (plans) => {
  const state = State.of(plans);
  return {
    owner: PACKAGE_NAME,
    tables: [MATTER_KEY.name],
    rebuild: (after) => {
      if (after === null)
        state.transact(null, (tx) => {
          for (const table of [MATTER_KEY, BASELINE, PROMISES_MET]) runIn(tx, sql`DELETE FROM ${table}`);
          return accept(beginAnew(tx));
        });
      if (after === null || after === FEEDS) return passFeeds(state) ? "0" : FEEDS;
      const from = state.rows(sql`SELECT n, plan FROM ${PLAN} WHERE n > ${Number(after)} ORDER BY n LIMIT ${BATCH}`);
      state.transact(null, (tx) => {
        for (const { plan } of from) {
          const rows = rowsOf(state, plan);
          if (rows === null || rows.is === "closed") continue;
          for (const { matter, about } of rows.matters)
            must(takeKey({ tx, state }, rows, matter, about), "a matter's key");
        }
        return accept(true);
      });
      return from.length < BATCH ? null : String(from.at(-1)?.n);
    },
  };
};
