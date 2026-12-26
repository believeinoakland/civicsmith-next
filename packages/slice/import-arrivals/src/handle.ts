// What the handle offers the composition root and the edge: what would pause if a member left, and the alarm set.
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { armBoth } from "./acting.ts";
import { ArrivalsState } from "./state.ts";
import { BRINGING, WATCH, WATCHER } from "./tables.ts";
import { idOf } from "./values.ts";

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const importsStandingBehind: typeof C.importsStandingBehind = (arrivals) => {
  const state = ArrivalsState.of(arrivals);
  return async (member) => {
    // A watch that somebody else still on the team set too goes on in their name.
    const alone = state
      .rows(
        sql`SELECT w.watch, w.imported FROM ${WATCH} w JOIN ${WATCHER} r ON r.imported = w.imported WHERE r.member = ${member} ORDER BY w.watch`,
      )
      .filter(({ imported }) =>
        state
          .rows(sql`SELECT member FROM ${WATCHER} WHERE imported = ${imported ?? null} AND member <> ${member}`)
          .every((row) => !state.given.activeMember(String(row.member) as Actor)),
      );
    const bringing = state.rows(
      sql`SELECT bringing FROM ${BRINGING} WHERE member = ${member} AND listed = 1 AND state IN ('taking_files', 'coming') ORDER BY n`,
    );
    return [...alone.map(({ watch }) => watch), ...bringing.map((row) => row.bringing)].map((ref) => ({
      ref: idOf(ref),
      project: null,
    }));
  };
};

export const armImports: typeof C.armImports = (arrivals) => armBoth(ArrivalsState.of(arrivals));
