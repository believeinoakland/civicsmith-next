// Which things that a prepared case, or the evidence of a draft's copy, states or quotes were removed for good since, and
// how, so that its text goes the way that they went. Whether a case is void by that `moved.ts` tells.
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  type HeldRemoval,
  removedWhileHeld,
  tombstones,
} from "@civicsmith/kernel-store";
import { PROJECT_BAR_ID, STANCE_ID } from "@civicsmith/slice-project-stances";
import type { WayWent } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { readOn } from "./feeds.ts";
import { goneSince } from "./moved.ts";
import { type Pins, pinsOf } from "./pins.ts";
import { State } from "./state.ts";

type By = { readonly ground: ExpungeGround; readonly by: Actor };
/** What went, each thing by its id, with its act where that is told; and whether something may have gone besides of which
 *  nothing tells what it was. */
type Went = {
  readonly things: readonly { readonly of: Id<string>; readonly by: By | null }[];
  readonly isMore: boolean;
};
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
  const stated = new Set([
    ...pins.materials.flatMap(({ material, behind }) => [material, ...behind]),
    ...pins.out,
    ...pins.givenAlone,
  ]);
  const things: Went["things"][number][] = [];
  const add = (of: string, by: By | null) => void things.push({ of: of as Id<string>, by });
  readOn(state, "documents_gone", project, feeds.documents_gone, ({ document, ground, by }) => {
    if (stated.has(document)) add(document, { ground, by });
  });
  readOn(state, "observations", project, feeds.observations, (one) => {
    if (one.did === "expunged" && stated.has(one.observation)) add(one.observation, { ground: one.ground, by: one.by });
  });
  // All else that it gives the words of: rows of a file that went go with that.
  const gone = new Set<string>(things.map(({ of }) => of));
  const rows = pins.rows.filter(({ material }) => !gone.has(material));
  const rest = { ...pins, materials: [], out: [], givenAlone: [], rows };
  const isMore = goneSince(state, { draft, opens, evidencePins, pins: rest, at });
  // Where nothing is known to have gone, and whether anything did can't be told, neither can the way.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (isMore === null && things.length === 0) return null;
  if (isMore !== true) return { things, isMore: isMore === null };
  // No feed tells on what ground these went: of what the whole team holds `kernel/store` knows by its id whether it was
  // locked, and of what the project alone holds its own tombstones tell.
  const before = things.length;
  readOn(state, "questions", project, feeds.questions, ({ question, what }) => {
    if (what === "version_expunged" && pins.findings.some((one) => one.question === question)) add(question, null);
  });
  readOn(state, "imports", project, feeds.imports, ({ edition, happened }) => {
    if (happened === "expunged" && pins.imported.some(({ imported }) => imported === edition)) add(edition, null);
  });
  readOn(state, "rows", project, feeds.rows, ({ row, register, did }) => {
    if (did !== "removed" && did !== "origin_changed") return;
    for (const one of rows) if (row === null ? one.register === register : one.row === row) add(one.material, null);
  });
  const { isAll, words } = wordsGone(state, { opens, at }, project, pins);
  return { things: [...things, ...words], isMore: !isAll || things.length + words.length === before };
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
  const words: Went["things"][number][] = [];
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
      // What went by the whole project's answer isn't followed by the project's id, under which much else goes.
      if (over.form === "bundle" && over.bundle !== project) words.push({ of: over.bundle, by: { ground, by } });
      else if (ground.ground !== "confidential") words.push({ of: project, by: { ground, by } });
      else isAll = false;
    }
    if (page.tombstones.length === 0) break;
    after = page.next;
  }
  return { isAll: isAll && [...thought.values()].every(Boolean), words };
}

/** What `kernel/store` tells of the removals of any of these while a hold stood. */
function removalsOf(state: State, project: string, ids: ReadonlySet<string>): readonly HeldRemoval[] {
  const found: HeldRemoval[] = [];
  for (let after = 0; ids.size > 0; ) {
    const { removed, next } = removedWhileHeld(state.store(project), after, READ);
    if (removed.length === 0) break;
    found.push(...removed.filter(({ about }) => about.some((id) => ids.has(id))));
    after = next;
  }
  return found;
}
/** By whose act, and on what ground, something of it was destroyed: as its own feed or its own tombstone tells; or as
 *  `kernel/store` tells of what went out of sight first, and then, its locked copy too, as unlawful to hold. `null` where
 *  nothing tells so. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function destroyedOf(removals: readonly HeldRemoval[], at: Instant, { things }: Went): By | null {
  const own = things.find(({ by }) => by !== null && by.ground.ground !== "confidential")?.by;
  if (own != null) return own;
  const one = removals.find((each) => each.ground === "unlawful_to_hold" && Date.parse(each.at) >= Date.parse(at));
  return one === undefined ? null : { ground: { ground: "unlawful_to_hold" }, by: one.by };
}

/** The way that a prepared case, or the evidence of a draft's copy, is to go: for good where anything of it was
 *  destroyed, and else as the first that was removed, one that was locked before any other: of two that it quotes, its
 *  owner may have removed one for good while a hold keeps the other. Where none is known to be locked and something may
 *  have gone that nothing tells of, it follows nothing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export function wayOf(state: State, of: Kept): WayWent | null {
  const went = wentOf(state, of);
  if (went === null) return null;
  const { things, isMore } = went;
  if (things.length === 0 && !isMore) return { is: "stands" };
  const removals = removalsOf(state, of.draft.project, new Set(things.map((one) => one.of)));
  const destroyed = destroyedOf(removals, of.at, went);
  if (destroyed !== null) return { is: "destroyed", ...destroyed };
  const locked = new Set(removals.filter(({ isLocked }) => isLocked).flatMap(({ about }) => about));
  const kept = things.find((one) => locked.has(one.of));
  if (kept === undefined && isMore) return { is: "removed", follows: null, ground: null };
  const first = kept ?? things.find(({ by }) => by !== null) ?? things[0];
  return { is: "removed", follows: first?.of ?? null, ground: first?.by?.ground.ground ?? null };
}
export const whatWent: typeof C.whatWent = (checking, of) => wayOf(State.of(checking), of);
