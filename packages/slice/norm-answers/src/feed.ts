// What happened here, for the packages above: written by `note` with what it tells of (`noted.ts`), and read by position.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { pairNamed } from "./spelling.ts";
import { State } from "./state.ts";
import { CHANGED } from "./tables.ts";
import { limitOf, orNullText, readAs } from "./values.ts";

const PAGE_MAX = 500;
export const normAnswersChangedAfter: typeof C.normAnswersChangedAfter = (handle, after, limit) => {
  const state = State.of(handle);
  const rows = state.rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, PAGE_MAX)}`,
  );
  const changes = rows.flatMap((row): readonly C.NormAnswersChanged[] => {
    const held = pairNamed(state, String(row.pair));
    if (held === null) return [];
    const { project, event, office, norm, portion } = held;
    return [
      {
        position: Number(row.position) as C.NormAnswersPosition,
        of: { project, event, office, norm, portion },
        did: String(row.did) as C.NormAnswersChanged["did"],
        had: orNullText(row.had),
        part: row.part === null ? null : readAs<C.NormAnswersChanged["part"]>(row.part),
        by: orNullText(row.by_actor) as Actor | null,
        at: String(row.at) as Instant,
        events: row.events === null ? null : readAs<C.NormAnswersChanged["events"]>(row.events),
      },
    ];
  });
  const last = rows.at(-1);
  return { changes, next: last === undefined ? after : (Number(last.position) as C.NormAnswersPosition) };
};
