// What the handle offers the packages above and the composition root: the slot of the package that keeps projects, and
// the feed of what went under a hold.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { FEED_MOST } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { LensState } from "./state.ts";
import { APPLIED_UNDER_HOLD } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";

export const registerProjects: typeof C.registerProjects = (lens, reader) => {
  const state = LensState.of(lens);
  if (state.projects !== null) return refuse("projects_registered");
  state.projects = reader;
  return accept(true);
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const appliedExpungedUnderHold: typeof C.appliedExpungedUnderHold = (lens, after, limit) => {
  const expunged = LensState.of(lens)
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
