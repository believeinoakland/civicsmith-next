// A policy captured from confidential material goes along once that material is shared with more projects: its sight is
// what its material's is. Norms live in another scope than documents, and no transaction spans two, so it follows by how
// both stand, looked at whenever something runs; until then the new project is answered as if no such policy were held.
// The feed of norms tells nothing of it: nothing that the norm says changed, and whoever the feed wakes on its account,
// such as a check of a case in the first project, would show there that something was done for a project unseen.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, wholeRestriction, widenRestriction } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import { documentsIn } from "./changes-seen.ts";
import { namesOf } from "./named.ts";
import { accept, must, refuse } from "./outcome.ts";
import { text } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { NORM } from "./tables.ts";

/** After what brings documents in and reads them, with the marks of norms' texts. */
const PHASE = 31;
const REASON = "What this was captured from was shared with more projects.";

/** Every document that a passage of the norm's declaration lies in: what it was captured from (`capturedFrom` as it was
 *  declared). */
const materialOf = (state: NormsState, norm: Row): readonly Id<string>[] => {
  const said = [norm.held, norm.copy, norm.period, norm.basis].map((one) =>
    one === null ? null : (JSON.parse(text(one)) as unknown),
  );
  return [...new Set(documentsIn([said, namesOf(state, text(norm.id))]))] as Id<string>[];
};

/** The projects that all of a norm's limited material was shared with and the norm wasn't. Of a policy captured from two
 *  documents, sharing the one shows nobody the words of the other. */
function lacking(state: NormsState, norm: Id<string>, material: readonly Id<string>[]): readonly Id<string>[] {
  const own = wholeRestriction(state.record, norm);
  if (own === null) return [];
  const limits = material.flatMap((document) => {
    const limitedTo = wholeRestriction(state.record, document);
    return limitedTo === null ? [] : [limitedTo];
  });
  return (limits[0] ?? []).filter(
    (project) => !own.includes(project) && limits.every((limitedTo) => limitedTo.includes(project)),
  );
}

/** Shares one norm with one project, by the record's own judgment of its material: a document that is held no more, or
 *  that a project keeps, lets it go no further; and so does a project that is there no more. */
const share = (state: NormsState, ctx: CallContext, norm: Id<string>, project: Id<string>, follows: Id<string>[]) =>
  state.transact(ctx, (tx) => {
    const widened = widenRestriction(state.record, tx, ctx, {
      bundle: norm,
      projects: [project],
      reason: REASON,
      follows,
    });
    if (!widened.ok) {
      if (widened.code === "release_not_owner" || widened.code === "restriction_not_project")
        return refuse(widened.code);
      throw new TypeError(`norms: the record refused to share a policy with its material (${widened.code})`);
    }
    return accept(true);
  });

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m3nb22 — A count is a disclosure
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const materialConsumer = (state: NormsState): ConsumerSpec => ({
  name: "norms-follow-material",
  phase: must(parsePhase(PHASE), "the phase of what follows a norm's material"),
  wake: () => null,
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx) {
    for (const row of state.rows(sql`SELECT id, held, copy, period, basis FROM ${NORM} WHERE restricted = 1`)) {
      const norm = text(row.id) as Id<string>;
      if (!bundleHeld(state.record, norm)) continue;
      const material = materialOf(state, row);
      for (const project of lacking(state, norm, material)) share(state, ctx, norm, project, [...material]);
    }
    return { endedRows: false };
  },
});
