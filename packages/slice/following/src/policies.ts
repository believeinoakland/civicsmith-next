// The standing watch of each policy the team holds from a public address: made and ended with no member's act, and told
// only to whoever sees the policy.
import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import { readNorm } from "@civicsmith/substrate-norm-binding";
import { inForce, type Norm, type NormId, normOf, normsOfKinds, versionsOf } from "@civicsmith/substrate-norms";
import type { FollowingPage, PolicyUnknown, PolicyVersion, PolicyWatch, PolicyWatchId } from "../contract.ts";
import { keyOf } from "./address.ts";
import { foundOf, looksBefore } from "./counting.ts";
import { note } from "./history.ts";
import { POLICY_WATCH_ID } from "./ids.ts";
import { listFollowed, type Which, wants } from "./listing.ts";
import { hasChanged, lastReading, reachedBy, seesLook } from "./looks.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { type PolicyText, policyText } from "./policy-text.ts";
import { behindOf, dayOf, plan, policyAddress, runningOf } from "./schedule.ts";
import { seesDocument } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { FOLLOWED, LOOK } from "./tables.ts";
import { msOf, pageOf, WEEK, written } from "./values.ts";

// ---- making and ending them ----

/** Every policy held, in the order declared; none where no layer keeps policies. */
function* policiesHeld(state: FollowingState, ctx: CallContext): Generator<Norm> {
  for (let after: NormId | null = null; ; ) {
    const page = normsOfKinds(state.given.norms, ctx, { kinds: ["policy"], after, limit: 500 });
    if (!page.ok) return;
    yield* page.value.items;
    if (page.value.next === null) return;
    after = page.value.next as NormId;
  }
}

const watchOf = (state: FollowingState, policy: string): Row | null =>
  state.row(sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'policy' AND about = ${policy}`);

/** What a policy's watch says it reads. */
const subjectOf = ({ address }: PolicyText): string => written({ address });

function make(state: FollowingState, tx: Transaction, text: PolicyText): void {
  const { norm, address, document } = text;
  const year = new Date(state.now()).getUTCFullYear();
  const id = must(allocateId(tx, POLICY_WATCH_ID, year, null), "the id of a policy's watch");
  const [facts = null] = documentFacts(state.given.capturing, [document]);
  // The capture its text rests on counts as its first reading, so the next is a week after it.
  const read = facts === null ? state.now() : msOf(facts.entered);
  runIn(
    tx,
    sql`INSERT INTO ${FOLLOWED} (followed, kind, state, subject, settings, subject_key, about, behind, behind_at, text, set_ms, read_ms, every_ms) VALUES (${id}, 'policy', 'standing', ${subjectOf(text)}, '{}', ${keyOf(address)}, ${norm.id}, ${norm.declaredBy}, ${state.instant()}, ${document}, ${state.now()}, ${read}, ${WEEK})`,
  );
  note(state, tx, id, null, { did: "made", version: null, from: null });
  plan(state, tx, id);
}

/** Makes a watch for each policy that has come to need one, ends those whose policy no longer does, and sets one going
 *  again whose policy does once more. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function syncPolicies(state: FollowingState, ctx: CallContext): void {
  const held = new Set<string>();
  for (const { id } of policiesHeld(state, ctx)) {
    const text = policyText(state, ctx, id);
    if (!text.ok) continue;
    held.add(id);
    const watch = watchOf(state, id);
    if (watch === null) {
      state.write(null, (tx) => make(state, tx, text.value));
      continue;
    }
    const name = String(watch.followed);
    const isStanding = watch.state === "standing";
    if (isStanding && policyAddress(watch) === text.value.address && watch.text === text.value.document) continue;
    state.write(null, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${FOLLOWED} SET state = 'standing', subject = ${subjectOf(text.value)}, subject_key = ${keyOf(text.value.address)}, text = ${text.value.document}, set_ms = CASE WHEN state = 'standing' THEN set_ms ELSE ${state.now()} END, barred = NULL WHERE followed = ${name}`,
      );
      if (!isStanding) note(state, tx, name, null, { did: "set_going", version: null, from: null });
      plan(state, tx, name);
    });
  }
  for (const { followed, about } of state.rows(
    sql`SELECT followed, about FROM ${FOLLOWED} WHERE kind = 'policy' AND state = 'standing'`,
  )) {
    if (held.has(String(about))) continue;
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${FOLLOWED} SET state = 'over' WHERE followed = ${followed ?? null}`);
      note(state, tx, String(followed), null, { did: "ended", why: "policy_over" });
      plan(state, tx, String(followed));
    });
  }
}

// ---- reading them ----

/** How many versions were served at a policy's address since its watch began, its own copy counted, that the call may
 *  see. */
// canon:m3nb22 — A count is a disclosure
function versionsServed(state: FollowingState, ctx: CallContext, watch: Row): number {
  const documents = state
    .rows(
      sql`SELECT DISTINCT document FROM ${LOOK} WHERE followed = ${String(watch.followed)} AND document IS NOT NULL AND settled = 1`,
    )
    .map(({ document }) => String(document));
  return [...new Set([String(watch.text), ...documents])].filter((one) => seesDocument(state, ctx, one)).length;
}

const told = (state: FollowingState, ctx: CallContext, watch: Row): PolicyWatch => ({
  watch: String(watch.followed) as PolicyWatchId,
  policy: String(watch.about) as NormId,
  address: policyAddress(watch),
  text: String(watch.text) as InformationId,
  behind: behindOf(state, watch),
  running: runningOf(state, ctx, watch),
  versions: versionsServed(state, ctx, watch),
  last: lastReading(state, ctx, watch),
  lastReached: reachedBy(state, ctx, watch).lastReached,
});

type WatchesAsked = {
  readonly which: Which;
  readonly policy: string | null;
  readonly after: string | null;
  readonly limit: number;
};
type NoWatch = "no_public_address" | "policy_over" | "not_yet_made";

// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export async function policyWatches(
  state: FollowingState,
  ctx: CallContext,
  { which, policy, after, limit }: WatchesAsked,
): Promise<Outcome<FollowingPage<PolicyWatch> & { readonly none: NoWatch | null }, PolicyUnknown | PositionMalformed>> {
  let none: NoWatch | null = null;
  if (policy !== null) {
    const text = policyText(state, ctx, policy);
    if (!text.ok && text.code === "policy_unknown") return refuse(text.code);
    if (watchOf(state, policy) === null) none = text.ok ? "not_yet_made" : (text.code as NoWatch);
  }
  const page = listFollowed(state, ctx, { kinds: ["policy"], project: null, about: policy, after, limit }, (row) => {
    const running = runningOf(state, ctx, row);
    return wants(which, running, () => hasChanged(state, ctx, row)) ? told(state, ctx, row) : null;
  });
  if (!page.ok) return page as Outcome<never, PositionMalformed>;
  return accept({ ...page.value, paused: pauseNow(state), none });
}

// ---- the versions of a policy's published copy ----

/** The day a period's bound states, `null` where it states none by a whole day. */
const dayStated = (bound: Norm["period"]["start"]): string | null =>
  bound.stated && "date" in bound && bound.date.precision !== "edtf" ? bound.date.value.slice(0, 10) : null;

/** Whether a later version of a policy that the call may see, or an override of part of it, is held in force from a day
 *  between two; `null` where a date needed is not stated. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
async function isChangeHeld(
  state: FollowingState,
  ctx: CallContext,
  norm: Norm,
  from: string,
  to: string,
): Promise<boolean | null> {
  const { instrument } = norm;
  const read =
    "key" in instrument
      ? await call(state.given.ops, ctx, versionsOf, { instrument: instrument.key })
      : ({ ok: true, value: [] } as const);
  const later = new Map<string, Norm>();
  for (const one of read.ok ? read.value : []) if (one.id !== norm.id) later.set(one.id, one as Norm);
  for (let next = norm.supersededBy; next !== null && !later.has(next); ) {
    const held = normOf(state.given.norms, ctx, next);
    if (!held.ok) break;
    later.set(held.value.id, held.value);
    next = held.value.supersededBy;
  }
  const starts = [...later.values()].map((one) => dayStated(one.period.start));
  const isWithin = (day: string | null) => day !== null && day >= from && day <= to;
  if (starts.some(isWithin)) return true;
  // An override is told by the norms core's own answer for the portions held, which names the overriding norm.
  const overridden = await isOverridden(state, ctx, norm, from, to);
  if (overridden) return true;
  return starts.includes(null) ? null : false;
}

/** Whether some portion of a policy came to be overridden between two days, as the norms core answers of each. */
async function isOverridden(
  state: FollowingState,
  ctx: CallContext,
  norm: Norm,
  from: string,
  to: string,
): Promise<boolean> {
  const read = await call(state.given.ops, ctx, readNorm, { norm: norm.id });
  if (!read.ok) return false;
  const answerOn = (path: unknown, date: string) => {
    const told = inForce(state.given.norms, ctx, { norm: norm.id, path: path as never, date });
    return told.ok && told.value.answer === "overridden";
  };
  return read.value.portions.some(({ path }) => answerOn(path, to) && !answerOn(path, from));
}

type VersionsAsked = { readonly policy: string; readonly after: string | null; readonly limit: number };

// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:k96jgc — Following watches and captures, and never says what a change means
export async function policyVersions(
  state: FollowingState,
  ctx: CallContext,
  { policy, after, limit }: VersionsAsked,
): Promise<Outcome<FollowingPage<PolicyVersion>, PolicyUnknown | PositionMalformed>> {
  const held = normOf(state.given.norms, ctx, policy as NormId);
  if (!held.ok || held.value.kind !== "policy") return refuse("policy_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const watch = watchOf(state, policy);
  if (watch === null) return accept({ items: [], next: null, paused: pauseNow(state) });
  const page = pageOf(
    looksBefore(state, String(watch.followed), from),
    limit,
    (look) => (look.word === "changed" && look.before !== null && seesLook(state, ctx, look) ? look : null),
    ({ look }) => state.shown(Number(look)),
  );
  const items: PolicyVersion[] = [];
  for (const look of page.items) {
    const [before, document] = [String(look.before), String(look.document)];
    const [first, now] = [firstServed(state, watch, before), firstServed(state, watch, document)];
    const found = foundOf(look);
    items.push({
      before: { document: before as InformationId, at: first },
      now: { document: document as InformationId, at: now },
      judged: found.found === "changed" ? found.judged : "undetermined",
      heldChange: await isChangeHeld(state, ctx, held.value, dayOf(state, msOf(first)), dayOf(state, msOf(now))),
    });
  }
  return accept({ items, next: page.next, paused: pauseNow(state) });
}

/** When a version was first served at a policy's address: as the watch first met it, or, of the policy's own copy, as
 *  it entered the record. */
function firstServed(state: FollowingState, watch: Row, document: string): Instant {
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  const met = state.row(
    sql`SELECT at FROM ${LOOK} WHERE followed = ${String(watch.followed)} AND document = ${document} ORDER BY look LIMIT 1`,
  );
  if (document === watch.text && facts !== null) return facts.entered;
  return (met === null ? (facts?.entered ?? state.instant()) : String(met.at)) as Instant;
}
