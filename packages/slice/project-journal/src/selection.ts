// What a project selected: the two acts, the two lists, and what an invited member sees of it. A selection is the acts
// that changed it, and nothing beside them says what is in it.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { CONTENT_PAGE_MAX, cite, contentNamed } from "@civicsmith/slice-content";
import { selectionHeld, setMoved } from "@civicsmith/slice-find";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { stancesNow, TEXT_MAX } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type Act, type ActOf, isDid } from "./acts.ts";
import { actsOf, bundleOf, held, unlinkableNow, writeAct } from "./documents.ts";
import { actingIn, Eyes, eyesOf, gateOf, Left } from "./eyes.ts";
import { type Chosen, keyOf, selectedFrom, thingOf } from "./folds.ts";
import { type Entry, orderOf, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, refuse, type Text, textOf } from "./values.ts";

export const SELECTION_MAX: typeof C.SELECTION_MAX = Object.freeze({ held: 5000, atOnce: 500 });

type Asked = C.SelectedAsked;

/** A thing named from outside, in the form it is kept in; whether it is there to be seen is asked of it after. */
export const named = (asked: Asked): C.Selected =>
  "record" in asked
    ? { record: asked.record as Id<string> }
    : { piece: { document: asked.piece.document as Id<string>, address: asked.piece.address as never } };
const tooMany = (bound: number) => refuse("too_many", { facts: [{ name: "bound", value: bound }] });
/** Refuses what is named twice, by the thing it is of. */
function twice(things: readonly C.Selected[]) {
  const met = new Set<string>();
  const again = things.filter((one) => met.size === met.add(keyOf(one)).size);
  return again.length === 0 ? null : refuse("too_many", { items: [...new Set(again.map(thingOf))] });
}

// ---- what is to be added, before the transaction ----

/** Of things the call may see, the passages that can't be cited now: whoever writes a reference to one asks content
 *  first whether its place can be. One that it refuses, or that was withdrawn, is then as one that isn't held. */
export async function uncitable(
  state: State,
  ctx: CallContext,
  things: readonly C.Selected[],
): Promise<readonly C.Selected[]> {
  const { contents } = state.given;
  const pieces = things.flatMap((one) => ("piece" in one ? [one] : []));
  const absent: C.Selected[] = [];
  for (let from = 0; from < pieces.length; from += CONTENT_PAGE_MAX) {
    const page = pieces.slice(from, from + CONTENT_PAGE_MAX);
    const found = contentNamed(
      contents,
      ctx,
      page.map(({ piece }) => piece),
    );
    for (const [i, piece] of page.entries()) {
      const one = found[i];
      if (one === null || one === undefined || one.withdrawn) absent.push(piece);
      else if (!(await cite(contents, ctx, piece.piece.document, one.place as never)).ok) absent.push(piece);
    }
  }
  return absent;
}
/** What a set held by find holds now. A passage in it is made a piece as its place reads now; one that can't be cited
 *  any more makes the set another than the member saw, and is left out where they said to go on. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
async function setHeld(
  state: State,
  ctx: CallContext,
  { held: set, thoughMoved }: { readonly held: string; readonly thoughMoved: boolean },
) {
  const found = selectionHeld(state.given.finding, ctx, set);
  if (!found.ok) return refuse(found.code);
  const { things, drift } = found.value;
  if (!thoughMoved && setMoved(drift) !== "same") return refuse("set_moved");
  if (things.length > SELECTION_MAX.atOnce) return tooMany(SELECTION_MAX.atOnce);
  const all: C.Selected[] = [];
  for (const { held: one } of things) {
    if ("id" in one) {
      all.push({ record: one.id });
      continue;
    }
    const cited = await cite(state.given.contents, ctx, one.document, one.place as never);
    if (cited.ok) all.push({ piece: { document: one.document, address: cited.value.address } });
    else if (!thoughMoved) return refuse("set_moved");
  }
  // Two passages of one place are one piece.
  return accept([...new Map(all.map((one) => [keyOf(one), one])).values()]);
}

// ---- the acts ----

/** Takes what is to come and to go, and why, and writes the change in the caller's transaction, over what the selection
 *  holds then; or answers `null` where nothing of it would change anything. */
export function writeChange(
  state: State,
  tx: Transaction,
  eyes: Eyes,
  body: Pick<ActOf<"selected">, "why" | "undid"> & {
    readonly add: readonly C.Selected[];
    readonly remove: readonly C.Selected[];
  },
) {
  const { project } = eyes;
  const bundle = bundleOf(state, project, "project_selection");
  const now = selectedFrom(bundle === null ? [] : (held(state, project, bundle)?.acts ?? [])).held;
  const removed = body.remove.filter((one) => now.has(keyOf(one)));
  const added = body.add.filter((one) => !now.has(keyOf(one)));
  if (removed.length === 0 && added.length === 0) return accept(null);
  if (seenIn(eyes, now) - removed.length + added.length > SELECTION_MAX.held) return tooMany(SELECTION_MAX.held);
  const written = writeAct(state, tx, eyes.ctx, project, {
    holds: "project_selection",
    bundle,
    body: { did: "selected", added, removed, why: body.why, undid: body.undid },
  });
  // A refusal for more than the record holds names no bound, since what is withheld from the caller counts there.
  return written.ok ? accept(written.value.act as ActOf<"selected">) : written;
}
/** How many of the things in a selection the caller is shown, which its bound counts. */
// canon:m3nb22 — A count is a disclosure
export function seenIn(eyes: Eyes, now: ReadonlyMap<string, Chosen>): number {
  const things = [...now.values()].map(({ selected }) => thingOf(selected));
  eyes.look(things);
  return things.filter((one) => eyes.shows(one)).length;
}

// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export async function changeSelectionRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly add: readonly Asked[] | { readonly held: string; readonly thoughMoved: boolean };
    readonly remove: readonly Asked[];
    readonly why: string | null;
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const why = args.why === null ? accept(null) : textOf("why", args.why, TEXT_MAX.reason);
  if (!why.ok) return why;
  if (args.remove.length > SELECTION_MAX.atOnce) return tooMany(SELECTION_MAX.atOnce);
  const remove = args.remove.map(named);
  let add: readonly C.Selected[];
  if ("held" in args.add) {
    const set = await setHeld(state, ctx, args.add);
    if (!set.ok) return set;
    add = set.value;
  } else {
    if (args.add.length > SELECTION_MAX.atOnce) return tooMany(SELECTION_MAX.atOnce);
    add = args.add.map(named);
    const refused = unseen(before.value, add, remove);
    if (refused !== null) return refused;
    const there = selectedFrom(actsOf(state, before.value.project, "project_selection")).held;
    const absent = await uncitable(
      state,
      ctx,
      add.filter((one) => !there.has(keyOf(one))),
    );
    if (absent.length > 0) return refuse("thing_unknown", { items: [...new Set(absent.map(thingOf))] });
  }
  const repeated = twice([...add, ...remove]);
  if (repeated !== null) return repeated;
  return state.transact(before.value.project, ctx, (tx) => {
    const eyes = actingIn(state, ctx, args.project);
    if (!eyes.ok) return eyes;
    const refused = unseen(eyes.value, add, remove);
    if (refused !== null) return refused;
    const change = writeChange(state, tx, eyes.value, { add, remove, why: why.value, undid: null });
    if (!change.ok) return change;
    return accept({ change: change.value === null ? null : changeShown(eyes.value, change.value, new Left()) });
  });
}
/** Refuses what the call doesn't see: whether a thing is in the selection is told of none that is withheld. What is
 *  gone from the record is still taken out, and never put in. */
function unseen(eyes: Eyes, add: readonly C.Selected[], remove: readonly C.Selected[]) {
  eyes.look([...add, ...remove].map(thingOf));
  const absent = [
    ...add.filter((one) => eyes.of(thingOf(one)) !== "seen"),
    ...remove.filter((one) => !eyes.shows(thingOf(one))),
  ];
  return absent.length === 0 ? null : refuse("thing_unknown", { items: [...new Set(absent.map(thingOf))] });
}

export async function undoSelectionRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly change: string },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const { project } = before.value;
  const isUndone = ({ act }: Act) => act === args.change;
  const back = actsOf(state, project, "project_selection").filter(isDid("selected")).find(isUndone)?.removed ?? [];
  const seen = back.map(thingOf).filter((one) => before.value.of(one) === "seen");
  const unlinked = unlinkableNow(state, ctx, project, seen);
  return state.transact(project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const acts = actsOf(state, eyes.project, "project_selection").filter(isDid("selected"));
    const undone = acts.find(isUndone);
    if (undone === undefined) return refuse("nothing_to_undo");
    const { last } = selectedFrom(acts);
    // Only what nobody changed since, and only of what the caller may see: the rest stays as it is.
    const still = (one: C.Selected) => last.get(keyOf(one)) === undone.act;
    const remove = undone.added.filter((one) => still(one) && eyes.shows(thingOf(one)));
    const add = undone.removed.filter(
      (one) => still(one) && eyes.of(thingOf(one)) === "seen" && !unlinked.has(thingOf(one)),
    );
    if (remove.length === 0 && add.length === 0) return refuse("nothing_to_undo");
    const change = writeChange(state, tx, eyes, { add, remove, why: null, undid: undone.act });
    if (!change.ok) {
      if (change.code === "too_many") return change;
      throw new TypeError("project-journal: what an undoing puts back can't be named, though it was asked");
    }
    if (change.value === null) throw new TypeError("project-journal: what a change made last isn't as it left it");
    return accept({ change: changeShown(eyes, change.value, new Left()) });
  });
}

// ---- the lists ----

/** A change as the call reads it, of what it may see. */
function changeShown(eyes: Eyes, act: ActOf<"selected">, left: Left): C.SelectionChange {
  const shown = (things: readonly C.Selected[]) => things.filter((one) => left.shows(eyes.of(thingOf(one))));
  return {
    act: act.act,
    added: shown(act.added),
    removed: shown(act.removed),
    by: act.by,
    at: act.at,
    why: whyShown(eyes, act, act.why),
    undid: act.undid,
  };
}
const whyShown = (eyes: Eyes, act: ActOf<"selected">, why: Text | null) =>
  why === null ? null : eyes.written(act, why);

/** What is in the selection now, the newest first, of what the call may see. */
export function chosenShown(eyes: Eyes, left: Left): readonly Entry<Chosen & { readonly gone: boolean }>[] {
  const all = [...selectedFrom(actsOf(eyes.state, eyes.project, "project_selection")).held.values()];
  eyes.look(all.map(({ selected }) => thingOf(selected)));
  return all
    .filter(({ selected }) => left.shows(eyes.of(thingOf(selected))))
    .map((one) => ({
      order: orderOf(one.act.n, one.at),
      make: () => ({ ...one, gone: eyes.of(thingOf(one.selected)) === "gone" }),
    }))
    .sort((a, b) => b.order - a.order);
}

type PageAsked = { readonly project: string; readonly after: string | null; readonly limit: number };
export async function selectionRun(state: State, ctx: CallContext, args: PageAsked) {
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  const eyes = opened.value;
  const left = new Left();
  const page = pageOf(state, eyes.project, "falling", chosenShown(eyes, left), args);
  if (!page.ok) return page;
  const items = page.value.items.map(({ selected, act, gone }) => ({ selected, by: act.by, at: act.at, gone }));
  return accept({ items, next: page.value.next, ...left.said() });
}

/** A change none of whose things the caller may see is left out whole, its reason with it, which may name them. */
export async function selectionHistoryRun(state: State, ctx: CallContext, args: PageAsked) {
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  const eyes = opened.value;
  const left = new Left();
  const acts = actsOf(state, eyes.project, "project_selection").filter(isDid("selected"));
  eyes.look(acts.flatMap(({ added, removed }) => [...added, ...removed].map(thingOf)));
  const entries = acts
    .map((act) => ({ act, change: changeShown(eyes, act, left) }))
    .filter(({ change }) => change.added.length + change.removed.length > 0)
    .map(({ act, change }) => ({ order: orderOf(act.n), make: () => change }))
    .reverse();
  const page = pageOf(state, eyes.project, "falling", entries, args);
  return page.ok ? accept({ ...page.value, ...left.said() }) : page;
}

// ---- the skeleton ----

/** Documents come after the questions, whatever the act that selected them. */
const DOCUMENTS_FROM = 1e15;
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export async function projectSkeletonRun(state: State, ctx: CallContext, args: PageAsked) {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  const opened = gateOf(state, ctx, args.project);
  // Whoever is let in by a published case alone reads what it opened, and no skeleton.
  const why = opened.ok
    ? opened.value.reads === "opened" && !opened.value.acts.may
      ? opened.value.acts.why
      : null
    : opened.code;
  if (why !== null && why !== "not_joined") return refuse(why);
  const project = args.project as Id<string>;
  // An invited member has no reading of the project's own that `gate` would answer, so they are shown nothing but what
  // the shared record lets them see, of two kinds of thing.
  const eyes = new Eyes(state, ctx, { project, reads: "sees", acts: { may: false, why: "not_joined" } });
  // Each has its place among all the project ever drew on, so that one left between two pages moves no other.
  const drawn = stancesNow(state.given.stances, project, null);
  const questions = drawn.flatMap(({ question, state: stands }, order) => {
    const read =
      stands !== "left" && eyes.of(question) === "seen" ? questionOf(state.given.inquiries, ctx, question) : null;
    return read?.ok === true ? [{ order, make: () => ({ question, words: read.value.words }) }] : [];
  });
  const documents = new Map<Id<string>, number>();
  for (const { selected, act, at } of selectedFrom(actsOf(state, project, "project_selection")).held.values()) {
    const document = thingOf(selected);
    const order = act.n * SELECTION_MAX.held + at;
    if (parseId(INFORMATION_ID, document).ok && !(Number(documents.get(document)) <= order))
      documents.set(document, order);
  }
  eyes.look([...documents.keys()]);
  const chosen = [...documents]
    .filter(([document]) => eyes.of(document) === "seen")
    .map(([document, order]) => ({ order: DOCUMENTS_FROM + order, make: () => ({ document }) }))
    .sort((a, b) => a.order - b.order);
  type Shown = { readonly question: QuestionId; readonly words: string } | { readonly document: Id<string> };
  return pageOf<Shown>(state, project, "rising", [...questions, ...chosen], args);
}
