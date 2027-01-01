// Which things that a prepared case, or the evidence of a draft's copy, states or quotes were removed for good since, and
// how, so that its text goes the way that they went. Whether a case is void by that `moved.ts` tells.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  type HeldRemoval,
  removedWhileHeld,
  tombstones,
} from "@civicsmith/kernel-store";
import type { WayWent } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { readOn } from "./feeds.ts";
import { goneSince } from "./moved.ts";
import { pinsOf } from "./pins.ts";
import { State } from "./state.ts";

type By = { readonly ground: ExpungeGround; readonly by: Actor };
/** What went, each thing by its id, with its act where that is told; and whether something else did that its own project
 *  alone holds, as an owner's or a reader's words. */
type Went = {
  readonly things: readonly { readonly of: Id<string>; readonly by: By | null }[];
  readonly words: boolean;
};
type Kept = Parameters<typeof C.whatWent>[1];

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
  if (isMore !== true) return { things, words: false };
  // No feed tells on what ground these went: of what the whole team holds `kernel/store` knows by its id whether it was
  // locked, and of what one project alone holds by the project's.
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
  return { things, words: things.length === before };
}

/** How many removals are read at a time. */
const READ = 500;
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
/** By whose act, and on what ground, something of it was destroyed: as its own feed tells; or as `kernel/store` tells of
 *  what went out of sight first, and then, its locked copy too, as unlawful to hold; or, of the words that the project
 *  alone holds, as a tombstone of its own tells. `null` where nothing tells so. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function destroyedOf(state: State, project: string, at: Instant, { things, words }: Went): By | null {
  const own = things.find(({ by }) => by !== null && by.ground.ground !== "confidential")?.by;
  if (own != null) return own;
  const store = state.store(project);
  const ids = new Set<string>([...things.map(({ of }) => of), ...(words ? [project] : [])]);
  const isSince = (one: { readonly at: string }): boolean => Date.parse(one.at) >= Date.parse(at);
  const [one] = removalsOf(state, project, ids).filter((each) => each.ground === "unlawful_to_hold" && isSince(each));
  if (one !== undefined) return { ground: { ground: "unlawful_to_hold" }, by: one.by };
  for (let after = 0; words; ) {
    const page = tombstones(store, after, READ);
    const one = page.tombstones.find((each) => each.ground.ground !== "confidential" && isSince(each));
    if (one !== undefined) return { ground: one.ground, by: one.by };
    if (page.tombstones.length === 0) break;
    after = page.next;
  }
  return null;
}

/** The way that a prepared case, or the evidence of a draft's copy, is to go: for good where anything of it was
 *  destroyed, and else as the first that was removed, one that was locked before any other: of two that it quotes, its
 *  owner may have removed one for good while a hold keeps the other. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function wayOf(state: State, of: Kept): WayWent | null {
  const went = wentOf(state, of);
  if (went === null) return null;
  const { things, words } = went;
  if (things.length === 0 && !words) return { is: "stands" };
  const project = of.draft.project as Id<string>;
  const destroyed = destroyedOf(state, project, of.at, went);
  if (destroyed !== null) return { is: "destroyed", ...destroyed };
  // Of words that the project alone holds the store knows by the project's id how they went.
  const locked = new Set(
    removalsOf(state, project, new Set(things.map((one) => one.of)))
      .filter(({ isLocked }) => isLocked)
      .flatMap(({ about }) => about),
  );
  const first = things.find((one) => locked.has(one.of)) ?? things.find(({ by }) => by !== null) ?? things[0];
  return { is: "removed", follows: first?.of ?? project, ground: first?.by?.ground.ground ?? null };
}
export const whatWent: typeof C.whatWent = (checking, of) => wayOf(State.of(checking), of);
