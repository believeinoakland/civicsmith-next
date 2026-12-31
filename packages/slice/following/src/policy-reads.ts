// What is told of the policies the team watches: their watches, or why one has none, and the versions of each one's
// published copy that were served.
import { localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import {
  dueAmong,
  type PolicyWatchId,
  type ReadingsTold,
  type VersionServed,
  versionsServed,
} from "@civicsmith/slice-follow-readings";
import {
  inForce,
  type Norm,
  type NormId,
  normOf,
  normsIn,
  portionsOf,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { policyRests, policyText } from "./policies.ts";
import { pauseNow } from "./reads.ts";
import { behindOf, type Kept, keptOf, type State } from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** A policy as the call sees it, `null` alike for one not held, one it may not see and a norm of another kind. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function policyFor(state: State, ctx: CallContext, policy: string): Norm | null {
  const held = normOf(state.given.norms, ctx, policy as NormId);
  return held.ok && held.value.kind === "policy" ? held.value : null;
}
const watchOf = (state: State, policy: NormId): PolicyWatchId | null => {
  const [row] = state.rows(sql`SELECT id FROM ${FOLLOWED} WHERE kind = 'policy' AND subject_key = ${policy}`);
  return row === undefined ? null : (String(row.id) as PolicyWatchId);
};

const tell = (state: State, kept: Kept | null, told: ReadingsTold): C.PolicyWatch | null => {
  if (kept?.kind !== "policy") return null;
  const { policy, address, text } = kept.reads;
  const { running, versions, last, lastReached, failing } = told;
  const behind = behindOf(state, kept);
  return { watch: kept.id, policy, address, text, behind, running, versions, last, lastReached, failing };
};

/** Why a policy has no watch. */
function whyNone(state: State, policy: NormId): "no_public_address" | "policy_over" | "not_yet_made" {
  const held = policyText(state, policy);
  if (held === null) return "no_public_address";
  return policyRests(state, { policy, text: held.text }) ?? "not_yet_made";
}

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export async function watchesRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly which: "all" | "running" | "due" | "not_running" | "changed";
    readonly policy: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const { which, after, limit } = asked;
  const policy = asked.policy === null ? null : policyFor(state, ctx, asked.policy);
  if (asked.policy !== null && policy === null) return refuse("policy_unknown");
  const watch = policy === null ? null : watchOf(state, policy.id);
  const among = policy === null ? null : watch === null ? [] : [watch];
  const page = dueAmong(state.given.readings, ctx, { of: "policies", which, among, after, limit }, (id, told) =>
    tell(state, keptOf(state, [id])[0] ?? null, told),
  );
  if (!page.ok) return page;
  const none = policy === null || watch !== null ? null : whyNone(state, policy.id);
  return accept({ ...page.value, none });
}

// ---- the versions of a policy's published copy ----

const DAY = 24 * 60 * 60 * 1000;
const dayBefore = (day: string): string => new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);

/** What one page is told went of what it asked, by letter: one note each, with the last day. */
class Went {
  readonly #last = new Map<string, RemovedNote>();
  add(removed: readonly RemovedNote[] = []): void {
    for (const note of removed) {
      const held = this.#last.get(note.document);
      if (held === undefined || held.on < note.on) this.#last.set(note.document, note);
    }
  }
  all(): readonly RemovedNote[] {
    return [...this.#last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
  }
}
/** Whether a version had begun by a day: `null` where what that rests on isn't stated. */
function hasBegun(state: State, ctx: CallContext, went: Went, norm: NormId, date: string): boolean | null {
  const asked = versionInForce(state.given.norms, ctx, { norm, date });
  if (!asked.ok) return false;
  const { answer, reason, removed } = asked.value.answer;
  went.add(removed);
  if (answer === "in_force") return true;
  if ("excludedBy" in reason) return reason.excludedBy === "end";
  // Whether it still stood isn't known; that it had begun is.
  if ("takenBackBy" in reason) return true;
  if ("boundNotStated" in reason) return reason.boundNotStated === "end" ? true : null;
  return "pastCurrentThrough" in reason ? true : null;
}
/** Whether a portion of the policy was overridden on a day: `null` where that can't be told of it though it can of the
 *  whole. */
function isOverridden(
  state: State,
  ctx: CallContext,
  went: Went,
  norm: NormId,
  path: Portion,
  date: string,
): boolean | null {
  const { norms } = state.given;
  const asked = inForce(norms, ctx, { norm, path, date });
  if (asked.ok) went.add(asked.value.removed);
  if (!asked.ok || asked.value.answer !== "undetermined") return asked.ok && asked.value.answer === "overridden";
  const whole = inForce(norms, ctx, { norm, path: null, date });
  return whole.ok && whole.value.answer === "undetermined" ? false : null;
}
type Portion = Parameters<typeof inForce>[2]["path"];

/** The policies the call sees that may stand in this one's place: the other versions of its instrument, and what
 *  supersedes it, one after the other. */
async function othersOf(state: State, ctx: CallContext, policy: Norm): Promise<readonly NormId[]> {
  const others = new Set<NormId>();
  if ("key" in policy.instrument) {
    const { key } = policy.instrument;
    for (let after: string | null = null, going = true; going; going = after !== null) {
      const filters = { kind: "policy", instrument: key, path: null, citation: null, at: null, after, limit: 200 };
      const page: { readonly items: readonly Norm[]; readonly next: string | null } = must(
        await call(state.given.ops, ctx, normsIn, filters),
        "the versions of a policy",
      );
      for (const { id } of page.items) others.add(id);
      after = page.next;
    }
  }
  for (let next = policy.supersededBy; next !== null; ) {
    others.add(next);
    const held = normOf(state.given.norms, ctx, next);
    next = held.ok ? held.value.supersededBy : null;
  }
  others.delete(policy.id);
  return [...others];
}

/** Whether something that takes the policy's place, or that of a part of it, begins on a day from the one on which the
 *  copy before was first served to the one on which this was. */
const beganBetween = (by: boolean | null, already: boolean | null): boolean | null => {
  if (by === false || already === true) return false;
  return by === null || already === null ? null : true;
};
/** The one answer of several: yes where any says so, else that one can't tell. */
const any = (answers: readonly (boolean | null)[]): boolean | null =>
  answers.includes(true) ? true : answers.includes(null) ? null : false;

// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
export async function versionsRun(
  state: State,
  ctx: CallContext,
  asked: { readonly policy: string; readonly after: string | null; readonly limit: number },
) {
  const policy = policyFor(state, ctx, asked.policy);
  if (policy === null) return refuse("policy_unknown");
  const watch = watchOf(state, policy.id);
  if (watch === null)
    return asked.after === null
      ? accept({ items: [], next: null, paused: pauseNow(state) })
      : refuse("position_malformed");
  const others = await othersOf(state, ctx, policy);
  const served = versionsServed(state.given.readings, ctx, watch as Id<string>, asked.after, asked.limit);
  // The watch is seen by whoever sees the policy, but sight may have been lost while the others were asked for.
  if (!served.ok) return served.code === "follow_unknown" ? refuse("policy_unknown") : { ...served, code: served.code };
  const portions = portionsOf(state.given.norms, ctx, policy.id);
  // What became of one that was withdrawn isn't known on any day, and says nothing of the policy.
  const standing = portions.ok ? portions.value.filter(({ withdrawn }) => withdrawn === undefined) : [];
  const paths = standing.map(({ path }) => path);
  const dayOf = (at: Instant): string => {
    const day = localDay(instantAt(Date.parse(at), "second"), state.zone());
    if (typeof day !== "string") throw new TypeError(`following: a day was refused (${day.refused})`);
    return day;
  };
  const changeHeld = ({ before, now }: VersionServed): Pick<C.PolicyVersion, "heldChange" | "removed"> => {
    const went = new Went();
    // A portion, a later version or what took the policy's place may itself have gone, and is asked nothing then.
    went.add(policy.removed);
    const already = dayBefore(dayOf(before.at));
    const by = dayOf(now.at);
    const begun = (id: NormId, date: string) => hasBegun(state, ctx, went, id, date);
    const over = (path: Portion, date: string) => isOverridden(state, ctx, went, policy.id, path, date);
    const heldChange = any([
      ...others.map((id) => beganBetween(begun(id, by), begun(id, already))),
      ...paths.map((path) => beganBetween(over(path, by), over(path, already))),
    ]);
    return { heldChange, removed: went.all() };
  };
  const items = served.value.items.map(
    (one): C.PolicyVersion => ({ before: one.before, now: one.now, judged: one.judged, ...changeHeld(one) }),
  );
  return accept({ ...served.value, items });
}
