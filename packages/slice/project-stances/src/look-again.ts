// What of a stance is to be looked at again: worked out at each reading under the reader's own sight, and settled by
// name. A cause's name is a digest of what moved and which move it was, so that a later move of the same thing is another
// cause, and none tells what it is of.
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { ReevaluationFlag } from "@civicsmith/kernel-record";
import type { LegTarget } from "@civicsmith/slice-basis";
import { readVersion } from "@civicsmith/slice-citing";
import { type Question, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { questionHistory, readQuestion } from "@civicsmith/slice-question-reading";
import { type Cause, causesOn } from "@civicsmith/slice-reevaluation";
import type * as C from "../contract.ts";
import type { VersionNamed } from "./documents.ts";
import { flagHeld, flagStands } from "./flags.ts";
import type { Reader } from "./reader.ts";
import type { Stance } from "./stance-table.ts";
import type { State } from "./state.ts";
import { standingOf } from "./versions.ts";

type Told = C.LookAgain["causes"][number];
type Named = { readonly name: string; readonly told: Told };

const nameOf = (...of: readonly JsonValue[]): string => sha256(canonicalJson(of)).slice(0, 32);
const BEGINS = "look";
const stampOf = (causes: readonly Named[]): C.LookStamp =>
  [BEGINS, ...causes.map(({ name }) => name).toSorted()].join(".") as C.LookStamp;
/** The names in a stamp; none in what is no stamp, or where a member was shown nothing. */
const namesIn = (stamp: string | null): ReadonlySet<string> => {
  const [begins, ...names] = (stamp ?? "").split(".");
  return new Set(begins === BEGINS ? names : []);
};

/** The name of the flag's cause: another once another event comes under it. */
const flagName = (flag: ReevaluationFlag): string => nameOf("flagged", flag.setAt, flag.later.length);

/** When a question's state last moved, or that of a version of it, by the feed of what changed on questions: for a member
 *  away, who reaches no op, and whose reading is the same as their session's; `null` where the feed doesn't say, as in a
 *  copy put back. */
function lastMoved({ given }: State, question: string, what: "state" | "version", version: string | null) {
  let at: Instant | null = null;
  for (let after: Parameters<typeof questionsChangedAfter>[1] = null; ; ) {
    const { changes, next } = questionsChangedAfter(given.inquiries, after, 200);
    at = changes.findLast((one) => one.question === question && one.what === what && one.version === version)?.at ?? at;
    if (changes.length === 0 || next === null) return at;
    after = next;
  }
}
/** When the team set a question aside; when it was divided; when a member moved a version from accepted. Each owner's own
 *  read says it, and is asked only where it is so; `null` where the call isn't let ask. */
async function asideSince(state: State, ctx: CallContext, question: string): Promise<Instant | null> {
  if (ctx.away) return lastMoved(state, question, "state", null);
  const { given } = state;
  const read = await call(given.ops, ctx, readQuestion, { question });
  return read.ok ? (read.value.aside?.at ?? null) : null;
}
async function dividedSince(state: State, ctx: CallContext, question: string): Promise<Instant | null> {
  if (ctx.away) return lastMoved(state, question, "state", null);
  const { given } = state;
  const read = await call(given.ops, ctx, questionHistory, { question, after: null, limit: 50 });
  return read.ok ? (read.value.items.find(({ did }) => did === "divided")?.at ?? null) : null;
}
async function movedSince(state: State, ctx: CallContext, question: string, version: string) {
  if (ctx.away) return lastMoved(state, question, "version", version);
  const { given } = state;
  const read = await call(given.ops, ctx, readVersion, { question, version });
  return read.ok ? (read.value.moved?.at ?? null) : null;
}

/** Everything a cause names that a published case may withhold a source by. */
function tellsOf(reader: Reader, cause: Cause): boolean {
  const others =
    "candidate" in cause
      ? [cause.candidate]
      : "filing" in cause
        ? [cause.filing]
        : "event" in cause
          ? [cause.event.source]
          : [];
  return (
    (cause.target !== null && reader.tellsOf(cause.target as unknown as LegTarget)) ||
    others.some((one) => reader.eyes.tells(one))
  );
}

type Found = {
  readonly causes: readonly Named[];
  readonly unread: C.LookAgain["unread"];
  readonly withheld: boolean;
};
/** Every cause that stands on a version of a question for this reader, whether or not anybody looked at it since. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
async function foundOn(reader: Reader, question: Question, version: VersionNamed | null): Promise<Found> {
  const { state, eyes } = reader;
  const { ctx } = eyes;
  const { id } = question;
  const causes: Named[] = [];
  const unread: C.LookAgain["unread"][number][] = [];
  const add = (is: Exclude<Told["is"], "finding" | "flagged">, at: Instant | null, ...move: readonly JsonValue[]) =>
    void causes.push({ name: nameOf(is, ...move), told: { is, at } });
  if (question.state === "divided") {
    add("question_divided", await dividedSince(state, ctx, id));
    // Nobody tells what moves under one divided, whose legs other questions carry on.
    unread.push("question");
  }
  if (question.state === "deferred" || question.state === "dismissed") {
    const at = await asideSince(state, ctx, id);
    // Which move it was names the cause; where that isn't told, nobody knows whether it was looked at.
    if (at === null) unread.push("question");
    else add("question_set_aside", at, at);
  }
  if (version === null) return { causes, unread, withheld: false };

  const standing = standingOf(state, ctx, id, version);
  if (standing === null || version.name === null) {
    add("version_expunged", null, version.digest);
    unread.push("version");
    return { causes, unread, withheld: false };
  }
  let withheld = standing.withheld;
  if (standing.state !== "accepted") {
    const at = await movedSince(state, ctx, id, version.name);
    if (at !== null) add("version_not_accepted", at, version.digest, at);
    // What moves is watched for under an accepted version, so of this one it can't be told.
    unread.push("version");
  }
  const moved = question.state === "divided" ? null : await causesOn(state.given.reevaluating, ctx, id, version.name);
  if (moved?.ok === false) unread.push("question");
  if (moved?.ok === true) {
    for (const cause of moved.value.causes) {
      if (tellsOf(reader, cause)) withheld = true;
      else causes.push({ name: nameOf("finding", cause.cause), told: { is: "finding", cause } });
    }
    for (const one of moved.value.unread) {
      if ("target" in one && reader.tellsOf(one.target as unknown as LegTarget)) withheld = true;
      else unread.push(one);
    }
  }
  if (eyes.keepsSources && !withheld) {
    const chain = await reader.chain(id, version.name);
    withheld = !chain.ok || (chain.value.findings.get(id)?.legs ?? []).some(({ target }) => reader.tellsOf(target));
  }
  return { causes, unread, withheld };
}

/** The record's flag on a stance that stands concluded. On any other it is `stanceFlags`' to tell. */
// canon:tnxf4b — The removal of cited material is never silent
function flagOf({ state, eyes }: Reader, { bundle, question, state: stands }: Stance): readonly Named[] {
  const flag = stands === "concluded" ? flagHeld(state, eyes.project, bundle) : null;
  if (flag === null) return [];
  return [{ name: flagName(flag), told: { is: "flagged", at: flagStands(flag, question, "seen").last } }];
}

/** The names of the causes that acts on a stance settled. */
const settledIn = ({ acts }: Stance): ReadonlySet<string> =>
  new Set(acts.flatMap((act) => (act.did === "concluded" || act.did === "looked_again" ? act.settled : [])));

/** Whether a cause may stand on a stance for some reader, whoever looked at it since, by eyes that see everything. A cause
 *  that a member settled may stand for another under another name, since each is told what they may see of it; and what
 *  a member of another team's case is told of a flag on it is told to nobody else (`causesOn`). So neither is taken for
 *  nothing here. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export async function mayStandForAnybody(reader: Reader, stance: Stance, question: Question): Promise<boolean> {
  const { causes, unread } = await foundOn(reader, question, stance.stands);
  if (causes.length > 0 || unread.length > 0 || flagOf(reader, stance).length > 0) return true;
  if (stance.stands === null) return false;
  const chain = await reader.chain(question.id, stance.stands.name);
  const legs = chain.ok ? chain.value.findings.get(question.id)?.legs : undefined;
  return legs === undefined || legs.some(({ target }) => target.kind === "imported_finding");
}

export async function lookAgainAt(reader: Reader, stance: Stance, question: Question): Promise<C.LookAgain> {
  const { causes, unread, withheld } = await foundOn(reader, question, stance.stands);
  const settled = settledIn(stance);
  const standing = [...flagOf(reader, stance), ...causes].filter(({ name }) => !settled.has(name));
  return { causes: standing.map(({ told }) => told), unread, withheld, stamp: stampOf(standing) };
}
/** Whether there is something to look at again, as a list says it: never `false` where something wasn't read, or is
 *  withheld from the reader. */
export const lookAgainSaid = ({ causes, unread, withheld }: C.LookAgain): boolean | null =>
  causes.length > 0 ? true : unread.length > 0 || withheld ? null : false;

/** Of the causes that a member was shown, by the stamp they give back, those that stand, by name: on the version the
 *  project stands on, and on another it is to stand on. A name that is none of these settles nothing. */
export async function shownStill(
  reader: Reader,
  stance: Stance,
  question: Question,
  stamp: string | null,
  other: VersionNamed | null = null,
): Promise<readonly string[]> {
  const shown = namesIn(stamp);
  if (shown.size === 0) return [];
  const found = [
    ...(await foundOn(reader, question, stance.stands)).causes,
    ...(other === null ? [] : (await foundOn(reader, question, other)).causes),
    ...flagOf(reader, stance),
  ];
  return [...new Set(found.map(({ name }) => name).filter((name) => shown.has(name)))];
}
/** Whether a member who looks again was shown every cause that they would be shown now, by the stamp of each. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const isAllShown = (now: C.LookStamp, given: string): boolean => {
  const shown = namesIn(given);
  return [...namesIn(now)].every((name) => shown.has(name));
};
export const namesOf = (stamp: C.LookStamp): readonly string[] => [...namesIn(stamp)];

/** Whether the flag that stands on a stance's document now is among the causes an act settles. */
export function isFlagSettled(state: State, project: Id<string>, bundle: Id<string>, settled: readonly string[]) {
  const flag = flagHeld(state, project, bundle);
  return flag === null ? null : settled.includes(flagName(flag));
}
