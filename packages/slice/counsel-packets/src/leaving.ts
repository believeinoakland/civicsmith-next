// The consumer that removes an AI's own words which an expunging of a packet's act left, by a stop midway, or since a
// hold refused it: one placed meanwhile that covers the packet, one that can't be read, or, before locks are
// registered, any in the team. Any other lets them go, and the store keeps a locked copy. Until then they are told to
// nobody (`isWaiting`). What is left is found from the words themselves, so nothing else is kept of it but when some
// were last refused (`TRIED`): since nothing tells here that a hold ended, that is asked again a day later.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, tombstonesFor } from "@civicsmith/kernel-store";
import { removeAis, TRIED } from "./remove.ts";
import type { State } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS, REMOVED, THEORY, VERSION, WORDS } from "./tables.ts";
import { proposalHeld } from "./theories.ts";
import { must } from "./values.ts";

const AGAIN = 24 * 60 * 60 * 1000;
const BATCH = 20;

/** The AI's proposals whose words stand though those of an act that took them were expunged, each with the first such act,
 *  one whose ground no hold refuses before any other; and so in order. */
const leftBehind = (state: State, most: number) =>
  state.rows(
    sql`SELECT w.proposal, r.what, r.project, r.reason, r.ground, r.at, min((r.ground = 'confidential') * 1000000000 + r.position) AS place FROM ${PROPOSAL_WORDS} w JOIN ${PROPOSAL} p ON p.proposal = w.proposal AND p.machine = 1 JOIN ${THEORY} t ON t.proposal = w.proposal JOIN ${VERSION} v ON v.packet = t.packet AND v.version = t.version JOIN ${REMOVED} r ON r.what = v.act WHERE w.slot = 'proposal' AND NOT EXISTS (SELECT 1 FROM ${WORDS} x WHERE x.act = v.act) GROUP BY w.proposal ORDER BY place LIMIT ${most}`,
  );
/** When it goes: at once, or a day after some were last refused where a hold may refuse it. One past is answered as it
 *  was and never as now, so that the scheduler holds a run that comes to nothing. */
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
function due(state: State): Instant | null {
  const [first] = leftBehind(state, 1);
  if (first === undefined) return null;
  const tried = first.ground === "confidential" ? state.kept(TRIED) : null;
  return tried === null ? (String(first.at) as Instant) : instantAt(Date.parse(tried) + AGAIN, "millisecond");
}
/** Removes some of them, each on the ground and in the name of the act that left it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function run(state: State): Promise<{ readonly endedRows: boolean }> {
  let endedRows = false;
  for (const { proposal, what, project, reason } of leftBehind(state, BATCH)) {
    const held = proposalHeld(state, String(proposal));
    const [act] = must(
      tombstonesFor(state.given.store, WORDS, { act: String(what) }, 0, 1),
      "an act's removal",
    ).tombstones;
    if (held === null || act === undefined) continue;
    const { ground, by } = act;
    const of = { ctx: null, project: project as Id<string> | null, ground, reason: String(reason), by };
    must(await removeAis(state, [held], of), "the removal of an AI's words");
    endedRows = true;
  }
  return { endedRows };
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const leavingConsumer = (state: State): ConsumerSpec => ({
  name: "counsel-packets-left",
  phase: must(parsePhase(7), "the phase"),
  wake: () => due(state),
  due: () => due(state),
  holdsItself: false,
  run: () => run(state),
});
