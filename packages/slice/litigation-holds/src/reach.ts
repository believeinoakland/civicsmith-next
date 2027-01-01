// The one judge of what a hold reaches (rule: what a hold reaches). Every asker comes here: a purge and an expunging, a
// draft and a prepared text, a set time of publishing, whoever tells of a removal, a look at what a release would free,
// and the lists. It is worked out in two steps: where the thing asked of belongs (`placeIn`), and by the one table below
// which holds reach that, and how. It asks no caller and waits for nothing.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { compareInstants, type Id, type IdKind, type Instant, parseId } from "@civicsmith/kernel-grammar";
import { focusOf } from "@civicsmith/kernel-record";
import { ACTION_ID, actionsNaming, ENTRY_ID, entryOf, placeOf } from "@civicsmith/slice-action";
import { FILING_ID, filingFor } from "@civicsmith/slice-docket";
import { CASE_KIND } from "@civicsmith/slice-publication";
import { HOLD_ID, PRESSURE_ID } from "./declare.ts";
import { type HeldHold, holdsHeld, pressureHeld } from "./held.ts";
import type { State } from "./state.ts";

/** How a hold reaches a thing: it is named by the hold, or by what the hold is on; it is only kept, for the holds' sake;
 *  it belongs to no project, which a purge alone is stopped by; or where it belongs can't be told, and it is held for
 *  that. */
export type How = "named" | "kept" | "loose" | "untold";
export type Reached = { readonly hold: HeldHold; readonly how: How };

/** Where a thing belongs, as far as holds go by it. */
export type Place = {
  readonly projects: Set<string>;
  readonly actions: Set<string>;
  readonly cases: Set<string>;
  readonly documents: Set<string>;
  /** By what these prompted: an action, by a reply of it; a filing; pressure recorded here. */
  readonly prompting: Set<string>;
  /** That every hold reaches it, whatever it is on: since it belongs to no project, or since nothing tells where it
   *  belongs; `null` for neither. */
  every: "kept" | "untold" | null;
};

/** The table: a hold reaches a thing in the first of these ways that holds true of the thing's place. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const REACHES: readonly {
  readonly how: How;
  readonly when: (hold: HeldHold, place: Place, state: State, at: Instant | null) => boolean;
}[] = Object.freeze([
  // On its action, or on an entry of that.
  { how: "named", when: ({ on }, { actions }) => "action" in on && actions.has(on.action) },
  { how: "named", when: ({ on }, { projects }) => "project" in on && !("case" in on) && projects.has(on.project) },
  { how: "named", when: ({ on }, { cases }) => "case" in on && cases.has(on.case) },
  {
    how: "named",
    when: (hold, { documents }, state, at) =>
      documents.size > 0 && documentsOf(state, hold, at).some((it) => it !== null && documents.has(it)),
  },
  { how: "untold", when: (_hold, { every }) => every === "untold" },
  // On a case of its project: nothing can tell apart what the case may come to rest on.
  { how: "kept", when: ({ on }, { projects }) => "case" in on && projects.has(on.project) },
  { how: "kept", when: ({ from }, { prompting }) => from !== null && prompting.has(promptedBy(from)) },
  { how: "loose", when: (_hold, { every }) => every === "kept" },
]);
const promptedBy = (from: NonNullable<HeldHold["from"]>): string =>
  "entry" in from ? from.action : "filing" in from ? from.filing : from.pressure;

/** The document of what prompted a hold, where one holds it. A filing has two: the one it rested on then, and the one in
 *  force. */
export function promptingDocuments(state: State, { from, restedOn }: HeldHold): readonly string[] {
  const { given } = state;
  if (from === null) return [];
  if ("pressure" in from) return [pressureHeld(state, from.pressure)?.document ?? null].filter((it) => it !== null);
  if ("filing" in from) {
    const filing = filingFor(given.docket, given.whole(), from.filing);
    return [...new Set([restedOn, filing.ok ? filing.value.document : null])].filter((it) => it !== null);
  }
  const entry = entryOf(given.actions, given.whole(), from.entry);
  const held = entry.ok ? entry.value.held : null;
  return held !== null && "document" in held && held.document !== null ? [held.document] : [];
}
/** Whether an act came by an instant. One told in whole seconds, as some packages tell theirs, is any moment of its
 *  second. */
const isBy = (done: Instant, at: Instant): boolean =>
  compareInstants(done, at.includes(".") ? at : (at.replace("Z", ".999Z") as Instant)) <= 0;
/** The documents a hold names by itself: with that, those of the notices recorded as sent about it, up to an instant. */
const documentsOf = (state: State, hold: HeldHold, at: Instant | null): readonly (string | null)[] => [
  ...promptingDocuments(state, hold),
  ...hold.notices.filter((it) => at === null || isBy(it.at, at)).map((it) => it.document),
];

const is = (kind: IdKind<string>, id: string): boolean => parseId(kind, id).ok;
/** Where a thing belongs, by its id; `null` is the whole store. A holder that can't say, or fails, leaves it untold. */
export function placeIn(state: State, over: string | null): Place {
  const place: Place = {
    ...{ projects: new Set(), actions: new Set(), cases: new Set(), documents: new Set(), prompting: new Set() },
    every: null,
  };
  if (over === null) return { ...place, every: "kept" };
  try {
    fill(state, place, over);
  } catch {
    place.every = "untold";
  }
  return place;
}
function fill(state: State, place: Place, id: string): void {
  const { given } = state;
  const inProject = (project: string | null) => void (project !== null && place.projects.add(project));
  const untold = () => {
    place.every = "untold";
  };
  /** The projects the record says a bundle belongs to, or `null` where that can't be told. */
  const focus = (): readonly string[] | null => {
    const told = focusOf(given.record, id as Id<string>);
    if (!told.ok) untold();
    else for (const project of told.value) inProject(project);
    return told.ok ? told.value : null;
  };
  const inAction = (action: string, project: string | null) => {
    place.actions.add(action);
    place.prompting.add(action);
    inProject(project);
  };

  if (is(HOLD_ID, id)) {
    // Its words go as what it was placed on, by whatever hold reaches that; so by itself too, while it stands.
    const [hold] = holdsHeld(state, { hold: id });
    if (hold === undefined) return untold();
    if ("case" in hold.on) {
      place.cases.add(hold.on.case);
      return inProject(hold.on.project);
    }
    return fill(state, place, "action" in hold.on ? hold.on.action : hold.on.project);
  }
  if (is(PRESSURE_ID, id)) {
    const pressure = pressureHeld(state, id);
    if (pressure === null) return untold();
    place.prompting.add(id);
    if (pressure.project === null) place.every = "kept";
    return inProject(pressure.project);
  }
  if (is(FILING_ID, id)) {
    const filing = filingFor(given.docket, given.whole(), id);
    if (!filing.ok) return untold();
    place.prompting.add(id);
    place.cases.add(filing.value.case);
    return inProject(filing.value.project);
  }
  if (is(CASE_KIND, id)) {
    place.cases.add(id);
    return untold();
  }
  if (is(ENTRY_ID, id)) {
    const at = placeOf(given.actions, id as Id<string>);
    return at === null ? untold() : fill(state, place, at.action);
  }
  if (given.owners(id as Id<string>) !== null) return inProject(id);

  if (is(ACTION_ID, id)) {
    const at = placeOf(given.actions, id as Id<string>);
    if (at === null) return untold();
    inAction(id, at.project);
    return void focus();
  }
  if (is(INFORMATION_ID, id)) {
    place.documents.add(id);
    for (const named of actionsNaming(given.actions, id as Id<string>)) {
      place.actions.add(named.action);
      inProject(named.project);
    }
    return void focus();
  }
  // A bundle of another package: for an action, or of the projects the record says, or of none.
  let isForOne = false;
  for (const of of state.bundleActions.values()) {
    const action = of(id as Id<string>);
    if (action === null) continue;
    isForOne = true;
    const at = placeOf(given.actions, action);
    if (at === null) untold();
    else inAction(action, at.project);
  }
  if (focus()?.length === 0 && !isForOne) place.every ??= "kept";
}

/** Whether a hold stood at an instant. Two acts of one instant can't be told apart, so one placed or released then stood. */
const stoodAt = ({ placed, released }: HeldHold, at: Instant): boolean =>
  isBy(placed.at, at) && (released === null || compareInstants(released.at, at) >= 0);

/** Answers which holds reach a thing, and how, in the order they were placed, for as many things as one turn asks of:
 *  the holds that stand now, or that stood at an instant. What it is asked of is what `kernel/store` is, by its id, and
 *  `null` for the whole store. */
export function reaching(state: State, at: Instant | null = null): (over: string | null) => readonly Reached[] {
  const holds = at === null ? holdsHeld(state, { standing: true }) : holdsHeld(state).filter((one) => stoodAt(one, at));
  return (over) => {
    if (holds.length === 0) return [];
    return reachedBy(state, holds, placeIn(state, over), at);
  };
}
const reachedBy = (state: State, holds: readonly HeldHold[], place: Place, at: Instant | null): readonly Reached[] =>
  holds.flatMap((hold) => {
    const by = REACHES.find(({ when }) => when(hold, place, state, at));
    return by === undefined ? [] : [{ hold, how: by.how }];
  });
/** That a hold covers a thing by what either names, and not for want of a project or of knowing one. */
export const isTie = ({ how }: Reached): boolean => how === "named" || how === "kept";
/** Those of the holds that a thing in a place is tied to. */
export const tiedTo = (state: State, holds: readonly HeldHold[], place: Place): readonly Reached[] =>
  reachedBy(state, holds, place, null).filter(isTie);
