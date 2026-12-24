// What a project selected of the record, by reference; each change of it, and undoing one; and what a member who is only
// invited sees.
import type { Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { readContent } from "@civicsmith/slice-content";
import { selectionHeld, setMoved } from "@civicsmith/slice-find";
import type * as C from "../contract.ts";
import { type Act, isAct } from "./acts.ts";
import { type Book, bookOf, keepAct } from "./books.ts";
import { targetOf } from "./edges.ts";
import { isDocument } from "./ids.ts";
import { SELECTION_MAX, TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { asItems, pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { type Change, lastChanged, type SelectedHeld, selectedKey, selectedNow } from "./selecting.ts";
import { actsAs, isSession, Reading, readAs, seesInFull, whoAndWhen, wholeEyes } from "./sight.ts";
import { idOf, nameOf } from "./values.ts";
import type { Said } from "./words.ts";
import { reasonOf, writing } from "./write.ts";

/** A thing as it is kept, or `null` for one the call may not see or that is not there. */
export async function selectable({ state, ctx, eyes }: Reading, asked: C.SelectedAsked): Promise<C.Selected | null> {
  if ("record" in asked) return eyes.thing(asked.record) ? { record: idOf(asked.record) } : null;
  const read = await call(state.given.ops, ctx, readContent, asked.piece);
  if (!read.ok) return null;
  const { document, address } = asked.piece;
  return {
    piece: {
      document: idOf(document),
      address: address as Extract<C.Selected, { piece: unknown }>["piece"]["address"],
    },
  };
}
const askedName = (asked: C.SelectedAsked): string =>
  "record" in asked ? asked.record : `${asked.piece.document} ${asked.piece.address}`;

async function selectables(
  reading: Reading,
  asked: readonly C.SelectedAsked[],
): Answer<readonly C.Selected[], C.ThingUnknown | C.TooMany> {
  if (asked.length > SELECTION_MAX.atOnce || new Set(asked.map(askedName)).size < asked.length)
    return refuse("too_many");
  const found: C.Selected[] = [];
  const absent: string[] = [];
  for (const one of asked) {
    const thing = await selectable(reading, one);
    if (thing === null) absent.push(askedName(one));
    else found.push(thing);
  }
  return absent.length > 0 ? refuse("thing_unknown", { items: asItems(absent) }) : accept(found);
}

/** What to add: things named, or a set a search holds, whole or not at all. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
async function toAdd(
  reading: Reading,
  add: Parameters<RunOf<typeof C.changeSelection>>[2]["add"],
): Answer<readonly C.Selected[], C.ThingUnknown | C.TooMany | C.SetMoved | "selection_unknown"> {
  if (!("held" in add)) return selectables(reading, add);
  const read = selectionHeld(reading.state.given.finding, reading.ctx, add.held);
  if (!read.ok) return read;
  if (!add.thoughMoved && setMoved(read.value.drift) !== "same") return refuse("set_moved");
  const things = read.value.things.map(({ held }) => ("id" in held ? idOf(held.id) : idOf(held.document)));
  const seen = [...new Set(things)].filter((id) => reading.eyes.thing(id));
  if (seen.length > SELECTION_MAX.atOnce) return refuse("too_many");
  return accept(seen.map((record) => ({ record })));
}

/** Writes a change, with what is there already or not there passed over; `null` where nothing is left of it. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
function change(
  { shelf, ctx }: Reading,
  tx: Transaction,
  book: Book | null,
  asked: Pick<Change, "added" | "removed" | "undid">,
  why: ReturnType<typeof reasonOf>,
): Judged<{ readonly book: Book; readonly act: C.ActId } | null, C.TooMany> {
  const held = selectedNow(book?.acts ?? []);
  const has = new Set(held.map(({ selected }) => selectedKey(selected)));
  const added = asked.added.filter((one) => !has.has(selectedKey(one)));
  const removed = asked.removed.filter((one) => has.has(selectedKey(one)));
  if (added.length === 0 && removed.length === 0) return accept(null);
  if (held.length + added.length - removed.length > SELECTION_MAX.held) return refuse("too_many");
  const into = book ?? ({ kind: "selection" } as const);
  const doing = { did: "changed", added, removed, undid: asked.undid } as const;
  return accept(keepAct(shelf, tx, ctx, into, doing, { why }, { did: "selection_changed" }));
}

/** A change as the call may see it. */
function changeShown({ eyes }: Reading, said: Said, act: Change): C.SelectionChange {
  return {
    act: act.act,
    added: act.added.filter((one) => eyes.selected(one)),
    removed: act.removed.filter((one) => eyes.selected(one)),
    ...whoAndWhen(act),
    why: said.of(act, "why"),
    undid: act.undid,
  };
}
const shownFrom = (
  reading: Reading,
  { book, act }: { readonly book: Book; readonly act: C.ActId },
): C.SelectionChange => {
  const made = book.acts.find((one): one is Change => one.act === act && isAct(one, "changed"));
  if (made === undefined) throw new TypeError("projects: a change just written is not in its bundle");
  return changeShown(reading, reading.said(book.id), made);
};

// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export const changeRun: RunOf<typeof C.changeSelection> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const why = args.why === null ? null : reasonOf(args.why, TEXT_MAX.reason);
  if (args.why !== null && why === null) return refuse("text_malformed");
  const added = await toAdd(first.value, args.add);
  if (!added.ok) return added;
  if (args.remove.length > SELECTION_MAX.atOnce) return refuse("too_many");
  // What is no longer held can still be taken out, by the name it was selected under.
  const whole = wholeEyes(first.value.shelf);
  const removed = args.remove
    .map((one) => one as unknown as C.Selected)
    .filter((one) => first.value.eyes.selected(one) || !whole.selected(one));
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const reading = now.value;
  const done = writing(reading, (tx) =>
    change(reading, tx, bookOf(reading.shelf, "selection"), { added: added.value, removed, undid: null }, why),
  );
  if (!done.ok) return done;
  return accept({ change: done.value === null ? null : shownFrom(reading.again(), done.value) });
};

export const undoRun: RunOf<typeof C.undoSelection> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const book = bookOf(reading.shelf, "selection");
  const act = book?.acts.find((one): one is Change => one.act === args.change && isAct(one, "changed"));
  if (book === null || act === undefined) return refuse("nothing_to_undo");
  const last = lastChanged(book.acts);
  const isLeft = (one: C.Selected): boolean => last.get(selectedKey(one)) === act.act && reading.eyes.selected(one);
  const undoing = { added: act.removed.filter(isLeft), removed: act.added.filter(isLeft), undid: act.act };
  const done = writing(
    reading,
    (tx): Judged<{ readonly book: Book; readonly act: C.ActId }, C.NothingToUndo | C.TooMany> => {
      const made = change(reading, tx, book, undoing, null);
      if (!made.ok) return made;
      return made.value === null ? refuse("nothing_to_undo") : accept(made.value);
    },
  );
  return done.ok ? accept({ change: shownFrom(reading.again(), done.value) }) : done;
};

/** The things of a list that the call is given, and whether any was kept back, and for which of the two reasons. */
export function given<T>(
  reading: Reading,
  all: readonly T[],
  seen: (one: T) => boolean,
  named: (one: T) => string,
): { readonly items: readonly T[]; readonly withheld: boolean; readonly sourceWithheld: boolean } {
  const visible = all.filter(seen);
  const items = visible.filter((one) => !reading.tellsOfSource(named(one)));
  return { items, withheld: visible.length < all.length, sourceWithheld: items.length < visible.length };
}

export const selectionRun: RunOf<typeof C.selection> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const whole = wholeEyes(reading.shelf);
  const isGone = ({ selected }: SelectedHeld): boolean => !whole.selected(selected);
  const all = [...selectedNow(bookOf(reading.shelf, "selection")?.acts ?? [])].reverse();
  const { items, ...kept } = given(
    reading,
    all,
    (one) => reading.eyes.selected(one.selected) || isGone(one),
    ({ selected }) => targetOf(selected),
  );
  const page = pageOf(["selection", args.project], items, ({ selected }) => selected, args.after, args.limit);
  if (!page.ok) return page;
  return accept({
    ...kept,
    next: page.value.next,
    items: page.value.items.map((one) => ({
      selected: one.selected,
      ...whoAndWhen(one.change),
      gone: isGone(one),
    })),
  });
};

export const changesRun: RunOf<typeof C.selectionHistory> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const book = bookOf(reading.shelf, "selection");
  const said = reading.said(book?.id ?? "");
  const all = (book?.acts ?? []).filter((act: Act): act is Change => isAct(act, "changed")).reverse();
  const named = (act: Change): readonly C.Selected[] => [...act.added, ...act.removed];
  // A change of which the call may see nothing is left out whole.
  const { items, ...kept } = given(
    reading,
    all,
    (act) => named(act).some((one) => reading.eyes.selected(one)),
    ({ act }) => act,
  );
  const page = pageOf(["selections", args.project], items, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const isPart = items.some((act) => named(act).some((one) => !reading.eyes.selected(one)));
  return accept({
    ...kept,
    withheld: kept.withheld || isPart,
    next: page.value.next,
    items: page.value.items.map((act) => changeShown(reading, said, act)),
  });
};

// ---- what an invited member sees ----

// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const skeletonRun: RunOf<typeof C.projectSkeleton> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const project = idOf(args.project);
  const position = args.project === "" ? null : state.given.position(ctx, project);
  if (position === null) return refuse("project_absent");
  if (position === "uninvited" && !seesInFull(ctx, project)) return refuse("not_a_participant");
  const reading = new Reading(state.shelf(project), ctx, null);
  const { eyes, shelf } = reading;
  const questions = reading.stances().flatMap(({ stance }) => {
    const asked = stance.state === "left" ? null : eyes.question(stance.question);
    return asked === null ? [] : [{ question: asked.id, words: asked.words }];
  });
  const documents = new Set<Id<string>>();
  for (const { selected } of selectedNow(bookOf(shelf, "selection")?.acts ?? [])) {
    const id = idOf(targetOf(selected));
    if (eyes.thing(id) && isDocument(id)) documents.add(id);
  }
  const all = [...questions, ...[...documents].map((document) => ({ document }))];
  return pageOf(["skeleton", args.project], all, nameOf, args.after, args.limit);
};
