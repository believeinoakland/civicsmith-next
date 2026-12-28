// The two feeds of what was removed. Neither applies a sight: each is for a package that tells of it under its own.
import { CAPTURE_PAGE_MAX } from "@civicsmith/intake-capture";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { holdersYet, remainsOf } from "./remains.ts";
import { State } from "./state.ts";
import { PUBLISHED_IN, REMOVED } from "./tables.ts";
import { limitOf } from "./values.ts";

type Gone = ReturnType<typeof C.documentsGone>["gone"][number];
type UnderHold = ReturnType<typeof C.expungedUnderHold>["expunged"][number];
type Position = Gone["position"];

const place = (after: Position | null): number => after ?? 0;
const groundOf = (row: Row): Gone["ground"] => JSON.parse(String(row.ground));
/** What each removal is told by, in both feeds. */
const said = (row: Row) => ({
  position: Number(row.n) as Position,
  document: String(row.document) as Gone["document"],
  by: String(row.by_actor) as Gone["by"],
  at: String(row.at) as Gone["at"],
});

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungedUnderHold: typeof C.expungedUnderHold = (withholding, after, limit) => {
  const expunged = State.of(withholding)
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE n > ${place(after)} AND hold <> 'none' ORDER BY n LIMIT ${limitOf(limit, CAPTURE_PAGE_MAX)}`,
    )
    .map((row) => ({ ...said(row), ground: groundOf(row).ground, hold: String(row.hold) as UnderHold["hold"] }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const documentsGone: typeof C.documentsGone = (withholding, after, limit) => {
  const state = State.of(withholding);
  const gone = state
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE n > ${place(after)} AND passage = 0 ORDER BY n LIMIT ${limitOf(limit, CAPTURE_PAGE_MAX)}`,
    )
    .map((row): Gone => {
      const { position, ...of } = said(row);
      const ground = groundOf(row);
      const isConfided = ground.ground === "confidential";
      return {
        position,
        ...of,
        ground,
        remains: remainsOf(state, position),
        stillHeld: isConfided ? null : holdersYet(state, position),
        publishedIn: isConfided ? null : placesOf(state, position),
      };
    });
  return { gone, next: gone.at(-1)?.position ?? after };
};
const placesOf = (state: State, removal: number): readonly C.PublishedPlace[] =>
  state
    .rows(sql`SELECT place FROM ${PUBLISHED_IN} WHERE removal = ${removal} ORDER BY i`)
    .map((row) => JSON.parse(String(row.place)));
