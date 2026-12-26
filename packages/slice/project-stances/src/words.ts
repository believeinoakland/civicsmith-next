// The texts members wrote here: which an act has, how each is read, and the one way they are removed.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type HeldFile, type VersionKey } from "@civicsmith/kernel-record";
import {
  askHold,
  type ExpungeGround,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
} from "@civicsmith/kernel-store";
import type { OfficeAnswer } from "@civicsmith/slice-basis";
import { versionStanding } from "@civicsmith/slice-citing";
import type * as C from "../contract.ts";
import {
  type ActKept,
  actKept,
  digestOf,
  type Placed,
  pathOf,
  placeOf,
  targetOf,
  type VersionNamed,
  type Words,
  writeAct,
} from "./documents.ts";
import { flagLookPurged, flagLookSeen } from "./flag-events.ts";
import type { Eyes } from "./gate.ts";
import { thingsSeen } from "./seen.ts";
import { Joining, type State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const TEXT_MAX: typeof C.TEXT_MAX = Object.freeze({
  objective: 2000,
  name: 200,
  reason: 2000,
  falsifier: 2000,
  answer: 20000,
  account: 100000,
});

// ---- reading ----

/** Words as a reader is given them: gone once expunged, and else kept from one whom a published case alone let in where
 *  they would tell of a source. Nobody withdraws words kept here. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function written(eyes: Eyes | null, act: C.ActId, { words, drafted }: Words): C.Written {
  if (words === null) return { act, drafted, words, gone: "expunged" };
  return eyes?.tells(act) === true
    ? { act, drafted, words: null, gone: "source" }
    : { act, drafted, words, gone: null };
}

type Answered = Extract<ActKept, { readonly did: "concluded" }>["againstOffice"];
/** The texts of an answer on an office. */
const officeWords = (answer: Answered): readonly Words[] =>
  answer == null || !answer.against
    ? []
    : [answer.cause, answer.effect].flatMap((said) => (said === null ? [] : [said.says])).concat(answer.action);
/** An answer on an office with each of its texts made another way. What it says beside them stands, so that a yes whose
 *  words are gone is a yes. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
export function officeWith<A, B>(answer: OfficeAnswer<A>, text: (one: A) => B): OfficeAnswer<B> {
  if (!answer.against) return answer;
  const { cause, effect, action } = answer;
  return {
    ...answer,
    cause: cause === null ? null : { ...cause, says: text(cause.says) },
    effect: effect === null ? null : { ...effect, says: text(effect.says) },
    action: text(action),
  };
}

/** Every text an act has, whether or not its words are gone. No reading or removal finds them another way. */
export function textsOf(act: ActKept): readonly Words[] {
  switch (act.did) {
    case "bar":
    case "set":
    case "stood_on":
    case "withdrawn":
      return [act.why];
    case "looked_again":
    case "flag_looked_at":
      return [act.note];
    case "concluded":
      return [
        ...("stated" in act.falsifier ? [act.falsifier.stated] : []),
        ...officeWords(act.againstOffice),
        ...(act.comment === null ? [] : [act.comment]),
      ];
    default:
      return [];
  }
}
/** The version an act names, or `null`. */
const versionOf = (act: ActKept): VersionNamed | null =>
  act.did === "stood_on" || act.did === "concluded" ? act.version : null;

const cut = ({ drafted }: Words): Words => ({ words: null, drafted });
/** An act with its words gone, and the name of its version too where that was itself expunged. What it did stands. */
function without(act: ActKept, nameToo: boolean): ActKept {
  const unnamed = <V extends VersionNamed | null>(version: V): V =>
    version !== null && nameToo ? { ...version, name: null } : version;
  switch (act.did) {
    case "bar":
    case "set":
    case "withdrawn":
      return { ...act, why: cut(act.why) };
    case "stood_on":
      return { ...act, why: cut(act.why), version: unnamed(act.version) };
    case "looked_again":
    case "flag_looked_at":
      return { ...act, note: cut(act.note) };
    case "concluded":
      return {
        ...act,
        version: unnamed(act.version),
        falsifier: "stated" in act.falsifier ? { stated: cut(act.falsifier.stated) } : act.falsifier,
        ...(act.againstOffice == null ? {} : { againstOffice: officeWith(act.againstOffice, cut) }),
        comment: act.comment === null ? null : cut(act.comment),
      };
    default:
      return act;
  }
}

// ---- removing ----

/** Whether the version an act named was expunged, so that its name may be what could not be held. */
function isVersionGone(state: State, act: ActKept): boolean {
  const version = versionOf(act);
  if (version === null || version.name === null || act.question === null) return false;
  return !versionStanding(state.given.citing, state.given.whole(), act.question, version.name).ok;
}
/** How an act stands to a removal: with words to go; with none left, though it had some, the name of a version that was
 *  expunged among them; or with none ever. */
function wordsLeft(state: State, act: ActKept): "held" | "gone" | null {
  const texts = textsOf(act);
  if (texts.some(({ words }) => words !== null) || isVersionGone(state, act)) return "held";
  return texts.length > 0 || versionOf(act)?.name === null ? "gone" : null;
}

/** The acts that words asked for were written by. An act on a question withheld from the caller is none they could have
 *  been shown, and neither is a look at a flag that others alone may be told of, so it answers as one that names
 *  nothing. By something purged are found the words on it, where it is a question, and those of a look at what acts on
 *  it brought under a flag, once nobody can be told of that look. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function named(state: State, ctx: CallContext, project: Id<string>, words: C.WordsNamed): readonly Placed[] {
  const handle = state as unknown as C.ProjectStances;
  const seenAs = (question: Id<string>): C.ThingSeen | undefined => thingsSeen(handle, ctx, [question])[0];
  // One that nobody is told of any more can still be removed by whoever was shown it, and so has its name.
  const isWithheldLook = ({ bundle, act }: Placed): boolean => {
    const kept = actKept(state, project, bundle, act);
    return kept.did === "flag_looked_at" && flagLookSeen(handle, ctx, project, bundle, kept.settled) === "withheld";
  };
  if ("purged" in words) {
    const purged = words.purged as Id<string>;
    if (seenAs(purged) !== "untold") return [];
    const isOnIt = ({ bundle, act, question }: Placed): boolean => {
      if (question === purged) return true;
      const kept = actKept(state, project, bundle, act);
      return kept.did === "flag_looked_at" && flagLookPurged(handle, project, bundle, kept.settled, purged);
    };
    return state
      .rows(
        project,
        sql`SELECT act FROM ${ACT} WHERE project = ${project} AND (question = ${purged} OR did = 'flag_looked_at') ORDER BY n`,
      )
      .flatMap(({ act }) => placeOf(state, project, String(act)) ?? [])
      .filter(isOnIt);
  }
  return [...new Set(words.acts)].flatMap((act) => {
    const place = placeOf(state, project, act);
    if (place === null) return [];
    if (place.question === null) return [place];
    const seen = seenAs(place.question);
    return (seen === "seen" || seen === "gone") && !isWithheldLook(place) ? [place] : [];
  });
}

type HoldRefusal = HoldInPlace | HoldUnknown;
type Stopped = { readonly ok: false; readonly code: HoldRefusal } & OffendingItems;
/** Why a hold stops a removal of a bundle's words on this ground, naming the bundle. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function stoppedBy(hold: HoldAnswer, ground: ExpungeGround, bundle: Id<string>): Stopped | null {
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place", { items: [bundle] });
}

export const askStanceWords: typeof C.askStanceWords = async (joining, ctx, project, words, ground) => {
  const state = Joining.of(joining);
  const held: Placed[] = [];
  const gone: C.ActId[] = [];
  for (const place of named(state, ctx, project, words)) {
    const left = wordsLeft(state, actKept(state, project, place.bundle, place.act));
    if (left === "held") held.push(place);
    else if (left === "gone") gone.push(place.act);
  }
  for (const bundle of new Set(held.map((one) => one.bundle))) {
    const stopped = await askHold(state.store(project), { form: "bundle", bundle }, (hold) =>
      stoppedBy(hold, ground, bundle),
    );
    if (stopped !== null) return stopped;
  }
  return accept({ held: held.map(({ act }) => act), gone });
};

const HISTORY = 200;
/** Every version of a bundle but the live one that held one of these files as it was. */
function versionsWith(
  state: State,
  project: Id<string>,
  bundle: Id<string>,
  were: ReadonlyMap<string, string>,
): readonly VersionKey[] {
  const holdsOne = ({ path, sha256 }: HeldFile): boolean => were.get(path) === sha256;
  const found: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = bundleHistory(state.record(project), state.given.whole(), bundle, after, HISTORY);
    if (!page.ok) throw new TypeError(`project-stances: the history of ${bundle} was refused (${page.code})`);
    const { revisions, next } = page.value;
    found.push(...revisions.filter(({ files }) => files.some(holdsOne)).map(({ version }) => version));
    if (revisions.length === 0 || next === after) return found;
    after = next;
  }
}

/** Removes the words of acts on one bundle: a new version without them, with that they were expunged as its act, then
 *  every version that held them. An act whose words are gone already is passed over. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function removeFrom(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  places: readonly [Placed, ...Placed[]],
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<true, HoldRefusal, OffendingItems>> {
  const { bundle } = places[0];
  return askHold(state.store(project), { form: "bundle", bundle }, (hold) => {
    const stopped = stoppedBy(hold, ground, bundle);
    if (stopped !== null) return stopped;
    return state.transact(ctx, project, (tx): Outcome<true, HoldRefusal, OffendingItems> => {
      const before = places
        .map(({ act }) => actKept(state, project, bundle, act))
        .filter((act) => wordsLeft(state, act) === "held");
      if (before.length === 0) return accept(true);
      const were = new Map(before.map((act) => [pathOf(act.act), digestOf(act)]));
      writeAct(
        state,
        tx,
        ctx,
        project,
        targetOf(places[0]),
        {
          did: "expunged",
          acts: before.map(({ act }) => act),
          ground,
          reason,
          hold: hold.stands === null ? "unknown" : hold.stands ? "in_place" : "clear",
        },
        { over: before.map((act) => without(act, isVersionGone(state, act))) },
      );
      const versions = versionsWith(state, project, bundle, were);
      const done = expungeHistory(state.record(project), tx, ctx, { bundle, versions, ground, hold });
      if (done.ok) return accept(true);
      if (done.code === "hold_in_place" || done.code === "hold_unknown") return refuse(done.code, { items: [bundle] });
      throw new TypeError(`project-stances: an expunging was refused (${done.code})`);
    });
  });
}

export const expungeStanceWords: typeof C.expungeStanceWords = async (joining, ctx, project, acts, ground, reason) => {
  const state = Joining.of(joining);
  const byBundle = new Map<string, [Placed, ...Placed[]]>();
  for (const act of new Set(acts)) {
    const place = placeOf(state, project, act);
    if (place === null) continue;
    const others = byBundle.get(place.bundle);
    if (others === undefined) byBundle.set(place.bundle, [place]);
    else others.push(place);
  }
  for (const places of byBundle.values()) {
    const removed = await removeFrom(state, ctx, project, places, ground, reason);
    if (!removed.ok) return removed;
  }
  return accept(true);
};
