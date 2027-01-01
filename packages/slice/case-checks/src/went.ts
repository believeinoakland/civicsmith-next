// Which things that a prepared case, or the evidence of a draft's copy, states or quotes were removed for good since, and
// how. What becomes of its text by that `wayOfText` of `intake/withholding` judges alone; whether a case is void by it
// `moved.ts` tells.
import { type QuotedGone, wayOfText } from "@civicsmith/intake-withholding";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import { tombstones } from "@civicsmith/kernel-store";
import { PROJECT_BAR_ID, STANCE_ID } from "@civicsmith/slice-project-stances";
import type { WayWent } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { saidGone } from "./checks.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { type EntryOf, readOn } from "./feeds.ts";
import { goneOf, isAcknowledgedGone, isItsVersion } from "./moved.ts";
import { type Pins, pinsOf } from "./pins.ts";
import { State } from "./state.ts";

/** What went, each thing by its id, with its act where that is told; and whether that is known to be all of it. */
type Went = { readonly things: readonly QuotedGone[]; readonly isAll: boolean };
type Kept = Parameters<typeof C.whatWent>[1];
/** How many removals are read at a time. */
const READ = 500;
/** What the bundles are that hold a project's thinking. */
const STANCES = [PROJECT_BAR_ID, STANCE_ID];

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function wentOf(state: State, { draft, pins: kept, opens, evidencePins, at }: Kept): Went | null {
  const pins = pinsOf(kept);
  if (pins === null) return null;
  const { project } = draft;
  const { feeds } = pins.heads;
  const stated = new Set([...pins.materials.map(({ material }) => material), ...pins.out, ...pins.givenAlone]);
  // What only stands behind one that it states, as the original of a redacted copy, it doesn't state: that this went voids
  // it, and tells nothing of how its own words are to go.
  const behind = new Set(pins.materials.flatMap((one) => one.behind));
  let isBehindGone = false;
  const things: QuotedGone[] = [];
  readOn(state, "documents_gone", project, feeds.documents_gone, ({ document, ground, by, at }) => {
    if (stated.has(document)) things.push({ of: document, at, act: { ground, by }, isWhole: true });
    else isBehindGone ||= behind.has(document);
  });
  readOn(state, "observations", project, feeds.observations, (one) => {
    if (one.did === "expunged" && stated.has(one.observation))
      things.push({ of: one.observation, at: one.at, act: { ground: one.ground, by: one.by }, isWhole: true });
  });
  // All else that it gives the words of: rows of a file that went go with that.
  const gone = new Set<string>(things.map(({ of }) => of));
  const rows = pins.rows.filter(({ material }) => !gone.has(material));
  const rest = { ...pins, materials: [], out: [], givenAlone: [], rows };
  const { isGone, isUntold, isOfSlot, slotGone } = goneOf(state, { draft, opens, evidencePins, pins: rest, at });
  // Where nothing is known to have gone, and whether anything did can't be told, neither can the way.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (!isGone)
    return isUntold && things.length === 0 && !isBehindGone ? null : { things, isAll: !isUntold && !isBehindGone };
  // Of what the project alone holds its own tombstones tell by which act it went, and of the rest each feed that knows it.
  const before = things.length;
  things.push(...slotGone);
  const add = (of: string, when: Instant, act: QuotedGone["act"] = null) =>
    void things.push({ of: of as Id<string>, at: when, act, isWhole: false });
  const versions: EntryOf<"questions">[] = [];
  readOn(state, "questions", project, feeds.questions, (one) => {
    if (one.what === "version_expunged" && isItsVersion(state, pins, one)) versions.push(one);
  });
  // Once the version it states is gone, every other that went with its name looks like it: of several acts without a name it
  // can't be told by which act it went.
  const isNamed = ({ question }: EntryOf<"questions">): boolean =>
    versions.some((one) => one.question === question && one.version !== null);
  const isAlone = ({ question, at }: EntryOf<"questions">): boolean =>
    versions.every((one) => one.question !== question || one.at === at);
  for (const one of versions) if (one.version !== null || isAlone(one)) add(one.question, one.at);
  const isSure = versions.every((one) => isNamed(one) || isAlone(one));
  readOn(state, "imports", project, feeds.imports, (one) => {
    if (one.happened === "expunged" && pins.imported.some(({ imported }) => imported === one.edition))
      add(one.edition, one.when, one.act);
  });
  readOn(state, "rows", project, feeds.rows, (one) => {
    if (one.did !== "removed" && one.did !== "origin_changed") return;
    const { row, register, at: when } = one;
    // Of a file of the register whose document went nothing says which it was, and so not by which act a row's words did.
    const act = one.did === "removed" ? one.act : null;
    for (const its of rows)
      if (row === null ? its.register === register : its.row === row) add(its.material, when, act);
  });
  const { isAll, words } = wordsGone(state, { opens, at }, project, pins);
  const isFound = things.length + words.length > before;
  // Of what a slot tells of and doesn't name nothing says what it was, whatever else is known.
  return {
    things: [...things, ...words],
    isAll: isAll && isSure && isFound && !isUntold && !isOfSlot && !isBehindGone,
  };
}

/** What a member wrote in the project that the case gives and that was removed: why something was acknowledged, a reader's
 *  comment or name, and why a bar was declared or what a project thought. Each is known by its own tombstone, so that no
 *  other removal in the project is taken for it; `isAll` is false where one that a feed tells of has none that is surely its
 *  own. Those of no bundle went by an answer for the whole project, by whose id nothing tells them apart. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8ghvb1 — Undetermined is a first-class answer
function wordsGone(
  state: State,
  { opens, at }: Pick<Kept, "opens" | "at">,
  project: Id<string>,
  pins: Pins,
): { readonly isAll: boolean; readonly words: Went["things"] } {
  const said = new Set<unknown>([...pins.comments, ...pins.grants]);
  const thought = new Map<string, boolean>();
  const actOf = (one: { readonly by: string; readonly at: string }) => `${one.at} ${one.by}`;
  readOn(state, "stances", project, pins.heads.feeds.stances, (one) => {
    const isStated = one.question === null || pins.findings.some(({ question }) => question === one.question);
    if (one.did === "expunged" && (isStated || opens === "public")) thought.set(actOf(one), false);
  });
  const words: QuotedGone[] = [];
  const found = new Set<unknown>();
  let isAll = true;
  for (let after = 0; ; ) {
    const page = tombstones(state.store(project), after, READ);
    for (const { owner, key, ground, by, at: when, hold } of page.tombstones) {
      const { over } = hold;
      const act = actOf({ by, at: when });
      const isThought = over.form === "bundle" && STANCES.some((kind) => parseId(kind, over.bundle).ok);
      const isIts = owner === PACKAGE_NAME && pins.acknowledged.includes(Number(key.act));
      if (isThought && thought.has(act)) thought.set(act, true);
      else if (!(isIts || said.has(key.said)) || Date.parse(when) < Date.parse(at)) continue;
      found.add(isIts ? Number(key.act) : key.said);
      // What went by the whole project's answer isn't followed by the project's id, under which much else goes.
      const went = { at: when, act: { ground, by }, isWhole: false };
      if (over.form === "bundle" && over.bundle !== project) words.push({ of: over.bundle, ...went });
      else if (ground.ground !== "confidential") words.push({ of: project, ...went });
      else isAll = false;
    }
    if (page.tombstones.length === 0) break;
    after = page.next;
  }
  // Whatever else is known to have gone, one that no tombstone tells of is in doubt.
  const isLost = (one: Partial<Pins>): boolean =>
    saidGone(state, project, { ...pins, comments: [], grants: [], ...one });
  const isMissed =
    [...thought.values()].includes(false) ||
    pins.comments.some((id) => !found.has(id) && isLost({ comments: [id] })) ||
    pins.grants.some((id) => !found.has(id) && isLost({ grants: [id] })) ||
    pins.acknowledged.some((act) => !found.has(act) && isAcknowledgedGone(state, project, act));
  return { isAll: isAll && !isMissed, words };
}

/** The way that a prepared case, or the evidence of a draft's copy, is to go. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export function wayOf(state: State, of: Kept): WayWent | null {
  const went = wentOf(state, of);
  if (went === null) return null;
  const { things, isAll } = went;
  if (things.length === 0 && isAll) return { is: "stands" };
  const { destroyed, follows } = wayOfText(state.store(of.draft.project), things, isAll);
  if (destroyed !== null) return { is: "destroyed", ...destroyed };
  return { is: "removed", follows: follows?.of ?? null, ground: follows?.act?.ground.ground ?? null };
}
export const whatWent: typeof C.whatWent = (checking, of) => wayOf(State.of(checking), of);
