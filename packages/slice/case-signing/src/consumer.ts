// The consumer `case-publishing`. It publishes nothing: it stops each signing whose check is void, whose hours are over
// or whose owners don't all agree, does what follows for each whose edition is out, and drops the files of one that was stopped. What it finds is
// each signing's row of `owing`; it may be stopped at any instant, and run beside a member's call.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { releaseClaim, sql } from "@civicsmith/kernel-store";
import { heldStateOf, type OwnersLooks } from "@civicsmith/slice-case-preparation";
import { claim } from "./acts.ts";
import { dropFiles, isDropped } from "./carrying.ts";
import { follow, tryLater } from "./following.ts";
import { asItIs, looksAt, owe, type Reason, type Signing, settled, standsOf, stop, whyOver } from "./signings.ts";
import { ITSELF, type State } from "./state.ts";
import { OWING } from "./tables.ts";
import { accept, must } from "./values.ts";

const HOUR = 60 * 60 * 1000;
/** The signings of one firing, and the files dropped of each. */
const BATCH = 20;
const FILES = 200;

type Owed = { readonly signing: Signing; readonly again: Instant };
/** Every signing with something left to do. */
function owed(state: State): readonly Owed[] {
  return state.given.everyProject().flatMap((project: Id<string>) =>
    state.rows(project, sql`SELECT place, again FROM ${OWING} WHERE project = ${project}`).map((row) => ({
      signing: asItIs(state, { project, place: Number(row.place) } as Signing),
      again: String(row.again) as Instant,
    })),
  );
}
/** Why a signing that is still `publishing` is to be stopped now, or `null`. */
function reasonToStop(state: State, signing: Signing, until: Instant, looks: OwnersLooks | null): Reason | null {
  const held = heldStateOf(state.given.preparing, signing.project, signing.preparation);
  if (held?.is === "void") return { why: "not_held", changed: held.why, failed: [] };
  return whyOver(state, signing, until, looks);
}
/** From when a signing is to be looked at: at once where it is to be stopped, and at the end of its hours at the latest.
 *  Nothing can be waited for here, so what an owner has still to decide on is found as it is looked at, within the hour. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function wakeOf(state: State, { signing, again }: Owed, now: Instant): Instant {
  const stands = standsOf(state, signing);
  if (stands.is !== "publishing") return again;
  if (reasonToStop(state, signing, stands.until, null) !== null) return now;
  return compareInstants(again, stands.until) < 0 ? again : stands.until;
}
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function wanted(state: State, now: Instant): Instant | null {
  const wakes = owed(state).map((one) => wakeOf(state, one, now));
  return wakes.sort(compareInstants)[0] ?? null;
}

async function tend(state: State, signing: Signing): Promise<void> {
  const looks = await looksAt(state, signing.project);
  const stands = standsOf(state, signing);
  if (stands.is === "publishing") {
    const reason = reasonToStop(state, signing, stands.until, looks);
    if (reason !== null) stop(state, signing, reason, null);
    else {
      // It waits for its signer: its check is asked about again within the hour.
      const again = instantAt(state.given.clock.now() + HOUR, "millisecond");
      state.transact(signing.project, null, (tx) => accept(owe(tx, signing, again)));
    }
    return;
  }
  // A call that still carries files of it may yet put one, so nothing is dropped or let go beside it.
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  const held = claim(state, signing, ITSELF);
  if (!held.ok) {
    const again = held.until ?? instantAt(state.given.clock.now() + HOUR, "millisecond");
    state.transact(signing.project, null, (tx) => accept(owe(tx, signing, again)));
    return;
  }
  try {
    const dropped = await dropFiles(state, signing, FILES);
    if (stands.is === "published") await follow(state, signing);
    else if (isDropped(state, signing)) state.transact(signing.project, null, (tx) => accept(settled(tx, signing)));
    else if (dropped > 0) state.transact(signing.project, null, (tx) => accept(owe(tx, signing, state.instant())));
    else tryLater(state, signing);
  } finally {
    releaseClaim(state.store(signing.project), held.value);
  }
}

export const publishingConsumer = (state: State): ConsumerSpec => ({
  name: "case-publishing",
  // After the package that prepares cases, whose own consumer closes what this one stops a signing for.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run(_ctx, began) {
    const due = owed(state)
      .map((one) => ({ ...one, wake: wakeOf(state, one, began) }))
      .filter((one) => compareInstants(one.wake, state.instant()) <= 0)
      // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
      .sort((a, b) => compareInstants(a.again, b.again))
      .slice(0, BATCH);
    const failed: unknown[] = [];
    for (const { signing } of due)
      try {
        await tend(state, asItIs(state, signing));
      } catch (error) {
        // One that throws stops none of the others: it is tried again after a while, and told of once they are done.
        failed.push(error);
        tryLater(state, signing);
      }
    if (failed.length > 0) throw failed[0];
    return { endedRows: due.length > 0 };
  },
});
