// The upkeep: once a day, what no member's act does. It finds what is owed from the rows alone, does each piece whole in
// a transaction of its own, and notes that the day's work is done only once all of it is; stopped anywhere, the next
// firing finds the rest.
import { filesArrived } from "@civicsmith/intake-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, sql } from "@civicsmith/kernel-store";
import type { FollowSettings, PolicyFollowed } from "@civicsmith/slice-follow-readings";
import { type NormId, normsChangedAfter } from "@civicsmith/substrate-norms";
import { endPassed } from "./acts.ts";
import { POLICY_WATCH_ID } from "./declare.ts";
import { policyRests, policyText, publicAddressOf } from "./policies.ts";
import { type KeptFollow, type KeptPolicy, keep, keptRows, moved, runIn, type State, today } from "./state.ts";
import { FOLLOWED, POLICY } from "./tables.ts";
import { accept, must } from "./values.ts";

/** What `kept` holds of it: when it was last done whole, how far the feed of norms was read, and after which policy the
 *  walk over them goes on. */
const DONE = "upkeep";
const FEED = "norms";
const WALK = "policies";
const DAY = 24 * 60 * 60 * 1000;
const BATCH = 100;
const FEED_BATCH = 500;
/** How a policy's watch reads: weekly, whatever the pace of the policy, and as anyone may. */
// canon:v4vvtc — What is followed, and how each is read
const POLICY_READS: FollowSettings = {
  every: "weekly",
  page: "as_served",
  access: "open",
  archiveSave: "team_setting",
};
const NAME: import("../contract.ts").FollowUpkeepConsumer = "following-upkeep";

/** Whether there may be anything to keep up: something followed, or a document that a policy may rest on. Nothing wakes
 *  this package for a policy newly declared, so a team that holds a document is looked at daily. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
const isWanted = (state: State): boolean =>
  state.rows(sql`SELECT 1 FROM ${FOLLOWED} LIMIT 1`).length > 0 ||
  filesArrived(state.given.capturing, null, 1).files.length > 0;

/** The instant from which the next day's upkeep is due. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const nextUpkeep = (state: State, now: Instant): Instant | null => {
  if (!isWanted(state)) return null;
  const done = state.kept(DONE);
  return done === null ? now : instantAt(Date.parse(done) + DAY, "millisecond");
};

/** Records as ended each follow whose last day has passed, a batch at a time, and answers whether it was all. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
function endFollows(state: State): { readonly ended: number; readonly isAll: boolean } {
  const passed = keptRows(
    state,
    sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'follow' AND state = 'standing' AND until_day < ${today(state)} ORDER BY id LIMIT ${BATCH}`,
  ) as readonly KeptFollow[];
  for (const kept of passed)
    state.transact(null, (tx) => {
      endPassed(state, tx, kept);
      return accept(true);
    });
  return { ended: passed.length, isAll: passed.length < BATCH };
}

/** Learns from the feed of norms which policies the team holds. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
function hearOfPolicies(state: State): { readonly isAll: boolean } {
  const heard = state.kept(FEED);
  const { changes, next } = normsChangedAfter(
    state.given.norms,
    heard === null ? null : (Number(heard) as Parameters<typeof normsChangedAfter>[1]),
    FEED_BATCH,
  );
  if (changes.length === 0) return { isAll: true };
  const declared = changes.flatMap((change) => ("norm" in change && change.did === "declared" ? [change.norm] : []));
  const policies = declared.filter((norm) => policyText(state, norm) !== null);
  state.transact(null, (tx) => {
    for (const policy of policies)
      runIn(tx, sql`INSERT INTO ${POLICY} (policy) VALUES (${policy}) ON CONFLICT DO NOTHING`);
    if (next !== null) keep(tx, FEED, next);
    return accept(true);
  });
  return { isAll: changes.length < FEED_BATCH };
}

/** What a policy's watch is to read: what it reads, while that text is from a public address, else another text of the
 *  policy that is; `null` where nothing is to be watched. */
function readsOf(state: State, policy: NormId, now: PolicyFollowed | null) {
  const held = policyText(state, policy);
  if (held === null) return null;
  const address = publicAddressOf(state, held.text);
  const other: PolicyFollowed | null = address === null ? null : { of: "policy", policy, address, text: held.text };
  const reads = now !== null && publicAddressOf(state, now.text) !== null ? now : other;
  return reads === null || policyRests(state, reads) !== null ? null : { reads, by: held.by };
}

/** Has a policy's watch stand as the policy does now: made, ended, or set going again, of another text of the policy
 *  too, once the one it read is gone. Answers whether it changed. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
function keepWatch(state: State, policy: NormId): boolean {
  const [watch = null] = keptRows(
    state,
    sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'policy' AND subject_key = ${policy}`,
  ) as readonly KeptPolicy[];
  const due = readsOf(state, policy, watch?.reads ?? null);
  if (watch === null) return due !== null && makeWatch(state, due);
  const isKept = due !== null && due.reads === watch.reads;
  if (watch.state === "standing" ? isKept : due === null) return false;
  state.transact(null, (tx) => {
    if (watch.state === "standing") moved(state, tx, watch.id, "over", null, { why: "policy_over" });
    if (due !== null) {
      if (!isKept) runIn(tx, sql`UPDATE ${FOLLOWED} SET reads = ${JSON.stringify(due.reads)} WHERE id = ${watch.id}`);
      moved(state, tx, watch.id, "set_going", null, { version: null, from: null });
    }
    return accept(true);
  });
  return true;
}
function makeWatch(state: State, { reads, by }: { readonly reads: PolicyFollowed; readonly by: Actor }): true {
  state.transact(null, (tx) => {
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const id = must(allocateId(tx, POLICY_WATCH_ID, year, null), "a policy watch's id");
    runIn(
      tx,
      sql`INSERT INTO ${FOLLOWED} (id, kind, subject_key, project, about, state, reads, settings, until, until_day, member, since, taken) VALUES (${id}, 'policy', ${reads.policy}, NULL, NULL, 'standing', ${JSON.stringify(reads)}, ${JSON.stringify(POLICY_READS)}, NULL, NULL, ${by}, ${state.instant()}, NULL)`,
    );
    moved(state, tx, id, "made", null, { version: null, from: null });
    return accept(true);
  });
  return true;
}
/** Goes through the policies a batch at a time, in the order of their ids, from where the last batch ended. */
function keepWatches(state: State): { readonly changed: number; readonly isAll: boolean } {
  const policies = state
    .rows(sql`SELECT policy FROM ${POLICY} WHERE policy > ${state.kept(WALK) ?? ""} ORDER BY policy LIMIT ${BATCH}`)
    .map(({ policy }) => String(policy) as NormId);
  const changed = policies.filter((policy) => keepWatch(state, policy)).length;
  const last = policies.at(-1);
  const isAll = policies.length < BATCH;
  if (!isAll && last !== undefined) state.transact(null, (tx) => accept(keep(tx, WALK, last)));
  return { changed, isAll };
}

/** Does a part of the day's upkeep, and answers whether anything ended or was made by it, and whether it was the last
 *  part, which alone is noted. */
export function upkeepPart(state: State, began: Instant): { readonly changed: boolean; readonly isDone: boolean } {
  const { ended, isAll } = endFollows(state);
  if (!isAll) return { changed: true, isDone: false };
  if (!hearOfPolicies(state).isAll) return { changed: true, isDone: false };
  const watches = keepWatches(state);
  const changed = ended > 0 || watches.changed > 0;
  if (!watches.isAll) return { changed: true, isDone: false };
  state.transact(null, (tx) => {
    keep(tx, WALK, "");
    return accept(keep(tx, DONE, began));
  });
  return { changed, isDone: true };
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const upkeepConsumer = (state: State): ConsumerSpec => ({
  name: NAME,
  // After the readings, whose turns a move of the day before has settled already.
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => nextUpkeep(state, now),
  due: (now) => nextUpkeep(state, now),
  holdsItself: false,
  run: async (_ctx, began) => ({ endedRows: upkeepPart(state, began).changed }),
});
