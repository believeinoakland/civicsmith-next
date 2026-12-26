// What follows publishing (rule: what follows publishing). Each step is safe to repeat, and all are found again by a
// signing's row of `owing`, which goes last.
import { instantAt } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { draftWasPublished } from "@civicsmith/slice-case-drafts";
import { preparedWasPublished } from "@civicsmith/slice-case-preparation";
import { showStake } from "@civicsmith/slice-projects";
import { armCaseFiles } from "@civicsmith/slice-publication";
import { isDropped } from "./carrying.ts";
import { letGo } from "./road.ts";
import { owe, type Signing, settled } from "./signings.ts";
import type { State } from "./state.ts";
import { OWING } from "./tables.ts";
import { accept } from "./values.ts";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
/** Has a signing looked at again after a while: a minute at first, twice as long each time it came to nothing, and an
 *  hour at most. */
export function tryLater(state: State, signing: Signing): void {
  const { project, place } = signing;
  const [row] = state.rows(project, sql`SELECT tries FROM ${OWING} WHERE project = ${project} AND place = ${place}`);
  const tries = Number(row?.tries ?? 0);
  const again = instantAt(state.given.clock.now() + Math.min(HOUR, MINUTE * 2 ** Math.min(tries, 6)), "millisecond");
  state.transact(project, null, (tx) => accept(owe(tx, signing, again, tries + 1)));
}

/** Does all that follows of a signing whose edition is public. A package beneath refuses only where it has nothing left
 *  to close, so a refusal owes nothing; but a stake that can't be read is shown later. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export async function follow(state: State, signing: Signing): Promise<void> {
  const { projects, preparing, caseDrafts, publication } = state.given;
  const { project, preparation, draft, as } = signing;
  const stake = showStake(projects, project);
  state.transact(project, null, (tx) => accept(letGo(tx, signing, state.instant())));
  preparedWasPublished(preparing, project, preparation, as);
  draftWasPublished(caseDrafts, project, draft, as);
  await armCaseFiles(publication);
  if ((stake.ok || stake.code !== "stake_unread") && isDropped(state, signing))
    state.transact(project, null, (tx) => accept(settled(tx, signing)));
  else tryLater(state, signing);
}
