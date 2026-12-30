// The consumer that removes an AI's own words which an expunging of a packet's act left, by a hold elsewhere in the team or
// a stop midway. Until then they are told to nobody (`isWaiting`). What is left is found from the words themselves, so
// nothing else is kept of it but when a hold last kept some (`TRIED`): since nothing tells here that a hold ended, that is
// asked again a day later.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, tombstonesFor } from "@civicsmith/kernel-store";
import { removeAis, TRIED } from "./remove.ts";
import type { State } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS, REMOVED, THEORY, VERSION, WORDS } from "./tables.ts";
import { proposalHeld } from "./theories.ts";
import { must } from "./values.ts";

const AGAIN = 24 * 60 * 60 * 1000;
const BATCH = 20;

/** The AI's proposals whose words stand though those of an act that took them were expunged, each with the last such act.
 *  What a hold may keep comes last. */
const leftBehind = (state: State, most: number) =>
  state.rows(
    sql`SELECT w.proposal, r.what, r.project, r.reason, max(r.position) AS last FROM ${PROPOSAL_WORDS} w JOIN ${PROPOSAL} p ON p.proposal = w.proposal AND p.machine = 1 JOIN ${THEORY} t ON t.proposal = w.proposal JOIN ${VERSION} v ON v.packet = t.packet AND v.version = t.version JOIN ${REMOVED} r ON r.what = v.act WHERE w.slot = 'proposal' AND NOT EXISTS (SELECT 1 FROM ${WORDS} x WHERE x.act = v.act) GROUP BY w.proposal ORDER BY r.ground = 'confidential', last LIMIT ${most}`,
  );
function due(state: State, now: Instant): Instant | null {
  if (leftBehind(state, 1).length === 0) return null;
  const tried = state.kept(TRIED);
  const at = tried === null ? now : instantAt(Date.parse(tried) + AGAIN, "millisecond");
  return compareInstants(at, now) < 0 ? now : at;
}
/** Removes some of them, each on the ground and in the name of the act that left it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function run(state: State): Promise<{ readonly endedRows: boolean }> {
  const left = leftBehind(state, BATCH);
  for (const { proposal, what, project, reason } of left) {
    const held = proposalHeld(state, String(proposal));
    const [act] = must(
      tombstonesFor(state.given.store, WORDS, { act: String(what) }, 0, 1),
      "an act's removal",
    ).tombstones;
    if (held === null || act === undefined) continue;
    const { ground, by } = act;
    const of = { ctx: null, project: project as Id<string> | null, ground, reason: String(reason), by };
    must(await removeAis(state, [held], of), "the removal of an AI's words");
  }
  return { endedRows: left.length > 0 };
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const leavingConsumer = (state: State): ConsumerSpec => ({
  name: "counsel-packets-left",
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => due(state, now),
  due: (now) => due(state, now),
  holdsItself: false,
  run: () => run(state),
});
