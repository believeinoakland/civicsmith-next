// What the handle offers the packages above and the composition root: the feeds of what happened and of what went under
// a hold, what moved an edition, what would pause if a member left, and the slot of the package that keeps projects.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type MoveNumber, moveNumbered, movesInHand } from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { armBoth } from "./acting.ts";
import { editionOf } from "./held.ts";
import { FEED_MOST } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { ImportState } from "./state.ts";
import { APPLIED_UNDER_HOLD, BRINGING, CHANGE, ENTRY_UNDER_HOLD, UNDER_HOLD, WATCH, WATCHER } from "./tables.ts";
import { idOf, jsonOrNull, limitOf, numberOrNull, textOrNull } from "./values.ts";

export const registerProjects: typeof C.registerProjects = (importing, reader) => {
  const state = ImportState.of(importing);
  if (state.projects !== null) return refuse("projects_registered");
  state.projects = reader;
  return accept(true);
};

type Told = Extract<C.ImportChange, { readonly happened: "publisher_moved" }>["move"];
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const importChangesAfter: typeof C.importChangesAfter = (importing, after, limit) => {
  const state = ImportState.of(importing);
  const items = state
    .rows(
      sql`SELECT * FROM ${CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row): C.ImportChange => {
      const base = {
        position: Number(row.position) as C.ImportFeedPosition,
        at: { imported: String(row.imported) as C.ImportId, edition: Number(row.number) },
        edition: String(row.edition) as C.ImportedEditionId,
        when: String(row.at) as Instant,
        findings: jsonOrNull<readonly C.ImportedFindingId[]>(row.findings),
      };
      const happened = String(row.happened) as C.ImportChange["happened"];
      return happened === "publisher_moved"
        ? { ...base, happened, move: moveNumbered(state.given.held, Number(row.move) as MoveNumber) as Told }
        : { ...base, happened };
    });
  return { items, next: items.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const importsExpungedUnderHold: typeof C.importsExpungedUnderHold = (importing, after, limit) => {
  const expunged = ImportState.of(importing)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.ImportFeedPosition,
      at: { imported: String(row.imported) as C.ImportId, edition: numberOrNull(row.number) },
      ground: String(row.ground) as "confidential",
      by: String(row.by_actor) as Actor,
      when: String(row.at) as Instant,
      over: null,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const entriesExpungedUnderHold: typeof C.entriesExpungedUnderHold = (importing, after, limit) => {
  const expunged = ImportState.of(importing)
    .rows(
      sql`SELECT * FROM ${ENTRY_UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.EntryPosition,
      imported: String(row.imported) as C.ImportId,
      entry: Number(row.entry),
      over: null,
      ground: String(row.ground) as "confidential",
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const appliedExpungedUnderHold: typeof C.appliedExpungedUnderHold = (importing, after, limit) => {
  const expunged = ImportState.of(importing)
    .rows(
      sql`SELECT * FROM ${APPLIED_UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.AppliedPosition,
      application: String(row.application) as C.ApplicationId,
      over: textOrNull<Id<string>>(row.project),
      ground: String(row.ground) as "confidential",
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const movesOf: typeof C.movesOf = (importing, edition) => {
  const state = ImportState.of(importing);
  return editionOf(state, edition) === null ? [] : movesInHand(state.given.held, edition).map(({ move }) => move);
};

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const importsStandingBehind: typeof C.importsStandingBehind = (importing) => {
  const state = ImportState.of(importing);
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

export const armImports: typeof C.armImports = (importing) => armBoth(ImportState.of(importing));
