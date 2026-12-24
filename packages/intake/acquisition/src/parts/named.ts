// The names in a part, and those a member stated, each given to `substrate/entities` to be resolved, with a look for
// every attempt.
import { canonicalExtent, type Extent, extentRelation } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { appendLook } from "@civicsmith/slice-looks";
import { type Reference, resolve } from "@civicsmith/substrate-entities";
import type * as C from "../../contract.ts";
import { contactsIn, isLeftOf } from "../contacts.ts";
import { contentRow, lookedUpAs, namesAfter, referencesOf } from "../names.ts";
import { elementsAt, placeIn, unitsAt, wordsStand } from "../places.ts";
import { statedNames } from "../proposing/index.ts";
import { finish } from "../queue.ts";
import { covers } from "../regions.ts";
import type { State } from "../state.ts";
import { ACQUISITION_PAGE_MAX, must } from "../values.ts";
import { digestOfReference, givenRow, givesOnly, giving, setGiven, thingOfReference } from "./given.ts";
import { giverOf } from "./held.ts";
import {
  GIVEN_IN_PART,
  givenPast,
  isGivenWhole,
  isReadAt,
  type Job,
  land,
  notDone,
  settle,
  type Turn,
  type Went,
} from "./job.ts";
import { send } from "./sending.ts";

/** What tells which of the places a thing was read at lie in a part. A thing read at a place wider than the part, as on a
 *  page of which the part is a rectangle, is in it where its words stand in the part's own text, or what they were before
 *  a telephone number or a street was left out of them. */
function placesIn(job: Job): (name: C.Named) => readonly Extent[] {
  const { state, text, part } = job;
  if (part.place.kind === "document") return ({ places }) => places as readonly Extent[];
  const inside = new Set<string>();
  const across = new Set<string>();
  for (const unit of unitsAt(state, text, part.place)) {
    const isInside = covers(part.place, unit.place) || (unit.cell !== null && covers(part.place, unit.cell));
    (isInside ? inside : across).add(canonicalExtent(unit.place));
  }
  const judge = contactsIn(state);
  const isThere = (words: string, isCut: boolean): boolean => {
    if (wordsStand(state, text, part.place, words) !== null) return true;
    if (isCut) for (const own of elementsAt(state, text, part.place)) if (isLeftOf(words, own, judge)) return true;
    return false;
  };
  return ({ places, label, key, facts }) => {
    const words = label ?? key;
    return (places as readonly Extent[]).filter((place) => {
      const canonical = canonicalExtent(place);
      if (inside.has(canonical) || covers(part.place, place)) return true;
      const isAcross = across.has(canonical) || extentRelation(place, part.place) === "narrower";
      return isAcross && words !== null && isThere(words, facts.leftOut !== undefined);
    });
  };
}

/** The names a part holds, each as it is given to entities. One read at no place of its own belongs to the document
 *  whole, and to no part of it. */
function namesIn(job: Job, run: number): readonly (readonly Reference[])[] {
  const { state, text, part } = job;
  const isIn = placesIn(job);
  const names: (readonly Reference[])[] = [];
  for (let after = -1; ; ) {
    const rows = namesAfter(state, text, run, after, ACQUISITION_PAGE_MAX);
    for (const name of rows) {
      const places = isIn(name) as typeof name.places;
      const isHere = places.length > 0 || (name.places.length === 0 && part.place.kind === "document");
      const references = isHere ? referencesOf(text.document, { ...name, places }) : [];
      if (references.length > 0) names.push(references);
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < ACQUISITION_PAGE_MAX) return names;
    after = last.at;
  }
}

/** The kinds of document whose reader tells what they hold and carries none of the names in them: a roster kept as a table
 *  is read for its columns alone. */
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
const NAMES_NOTHING: ReadonlySet<string | null> = new Set(["roster_table"]);

export async function giveNames(job: Job): Promise<Went> {
  const { state, text, part } = job;
  const giver = giverOf(part.part);
  const none = (why: string): Went => land(job, null, (tx) => settle(job, tx, "names", notDone(why)));
  if (!isReadAt(job, part.place))
    return land(job, null, (tx) => {
      givesOnly(state, tx, part, "names", giver, givenPast(job, "names", giver));
      settle(job, tx, "names", notDone("no_text"));
    });
  // The words of a picture beside the text are given to no reader.
  if (part.place.kind === "image") return none("no_reader");
  const row = contentRow(state, text);
  const why = row === null || row.content === null ? "no_reader" : row.content.why;
  // A reader that failed says nothing of what the document names: what was given from an earlier reading stands unmarked.
  if (row === null || why !== null) return none(why ?? "no_reader");
  if (NAMES_NOTHING.has(row.content?.type ?? null))
    return land(job, null, (tx) => {
      givesOnly(state, tx, part, "names", giver, []);
      settle(job, tx, "names", notDone("no_reader"));
    });
  const names = namesIn(job, row.run);
  const things = names.map((references) => references.map(thingOfReference));
  const sent = await resolveAll(job, giver, names.flat(), (tx, code) => settle(job, tx, "names", notDone(code)));
  if (sent !== "done") return sent === "stop" ? "stop" : "on";
  return land(job, null, (tx) => {
    const isWhole = isGivenWhole(job, part.place);
    givesOnly(state, tx, part, "names", giver, [...things.flat(), ...givenPast(job, "names", giver)]);
    const rows = things.map((each) => each.map(({ digest }) => givenRow(state, text.document, "names", digest)));
    const refused = rows.flat().find((one) => one?.state === "refused")?.answered ?? null;
    const resolved = rows.filter((each) => each.some((one) => one?.resolved === true)).length;
    const why = refused ?? (isWhole ? null : GIVEN_IN_PART);
    settle(job, tx, "names", why === null ? { stands: "done", found: names.length, resolved } : notDone(why));
  });
}
/** Gives references that were not given yet, or were told as given no longer. */
function resolveAll(
  turn: Turn,
  giver: string,
  references: readonly Reference[],
  spent: (tx: Transaction, code: string) => void,
): Promise<"done" | "settled" | "stop"> {
  const { state, ctx, held } = turn;
  const { document } = held;
  const each = new Map(references.map((one) => [digestOfReference(one), one]));
  const things = [...each.values()].map(thingOfReference).filter(({ digest }) => {
    const row = givenRow(state, document, "names", digest);
    return row === null || row.state === "giving" || row.state === "gone";
  });
  return send<Id<string>>(turn, things, {
    kind: "names",
    giver,
    step: `names ${turn.text.reading}`,
    call: async (values) => {
      const answer = await call(state.given.ops, ctx, resolve, { document, references: values });
      if (!answer.ok) return answer;
      const resolved = new Map<string, Id<string>>();
      for (const one of answer.value.written) {
        const digest = digestOfReference(one.reference as Reference);
        if ("entity" in one && !resolved.has(digest)) resolved.set(digest, one.entity as Id<string>);
      }
      return { ok: true, value: resolved };
    },
    ofOne: ["passage_outside", "arguments_malformed"],
    took: (tx, { digest }, entity) => {
      setGiven(tx, document, "names", digest, { state: "given", resolved: entity !== null });
      const one = each.get(digest);
      if (one !== undefined) looked(state, tx, ctx, document, one, entity);
    },
    refused: (tx, { digest }, code) => setGiven(tx, document, "names", digest, { state: "refused", answered: code }),
    spent,
  });
}
/** A look for one attempt. It names neither an act, a member nor a part, so it is the same however the name came to be
 *  resolved. */
// canon:arfq6z — What each level's looks record
function looked(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  { key, name }: Reference,
  entity: Id<string> | null,
): void {
  const reference = lookedUpAs({ key, label: name });
  if (reference === null) return;
  const look = appendLook(state.given.looks, tx, ctx, {
    at: state.instant(),
    level: "meaning",
    authority: { kind: "derivation", from: [document] },
    subject: { kind: "reference", reference, document },
    state: entity === null ? "looked_absent" : "present",
    governed: false,
    condition: null,
    bound: null,
    result: entity === null ? null : { kind: "record", id: entity },
    change: null,
    detail: { code: "name_looked_up" satisfies C.TextLookDetail as never, values: {} },
  });
  must(look, "a look at a name");
}

/** The names of a member's stated reading. Whoever stated them was held to the document's words; one whose words or place
 *  the document no longer has is not given. What was given stays given: its reading is the member's, and no later one of
 *  the document's changes it, nor does withdrawing it. */
export async function giveStated(turn: Turn): Promise<void> {
  const { state, held, text } = turn;
  const stated = statedNames(state, held.about);
  const references = (stated?.names ?? []).flatMap((name) => {
    const place = placeIn(state, text, name.place);
    if (!place.ok || name.still === false) return [];
    return referencesOf(held.document, { ...name, places: [place.value as C.Named["places"][number]] });
  });
  const giver = `stated:${held.about}`;
  const sent = await resolveAll(turn, giver, references, (tx) => finish(state, tx, held));
  if (sent !== "done") return;
  land(turn, null, (tx) => {
    giving(tx, held, "names", giver, references.map(thingOfReference));
    finish(state, tx, held);
  });
}
