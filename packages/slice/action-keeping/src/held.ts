// An action as it is held, read whole from the tables that members' acts are in, whoever asks. What a call may see of it
// is `eyes.ts`' to say, and everything that reads or writes an action begins here.
import { bounds, type When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Done, type Letter, standingAfter } from "./fold.ts";
import {
  type ActionParts,
  type Arisen,
  type EntryParts,
  type EntrySays,
  type Quoted,
  type Slot,
  wordsIn,
} from "./parts.ts";
import type { State } from "./state.ts";
import { ACTION, DEED, ENTRY, SAID, STANDING, WORDS } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** Who did an act, and when. */
export type By = { readonly act: C.ActionActId; readonly by: Actor; readonly at: Instant };
/** An act of the history. */
export type Deed = By & {
  readonly did: C.ActionDeed["did"];
  readonly what: C.ActionDeed["what"];
  readonly entry: C.EntryId | null;
  readonly pressure: C.ActionDeed["pressure"];
  readonly owed: Done["owed"];
  readonly resolution: C.Resolution | null;
  readonly wrote: Slot | null;
};
/** Something stated, and by which act. */
type Stated<T> = By & { readonly value: T };
/** An entry with what was stated of it since; `n` is its place in the order recorded. */
export type HeldEntry = By & {
  readonly entry: C.EntryId;
  readonly n: number;
  readonly says: EntrySays;
  readonly letter: Letter;
  readonly receipt: Stated<EntryParts["receipt"]> | null;
  readonly layout: Stated<EntryParts["layout"]> | null;
  readonly notQuotable: Stated<EntryParts["not_quotable"]> | null;
  /** The mark that stands, as recorded or since; `null` where it is said to be none. */
  readonly pressure: Stated<Exclude<EntryParts["pressure"], null>> | null;
  readonly arisen: readonly Stated<Arisen>[];
  readonly takenBack: Stated<EntryParts["taken_back"]> | null;
  /** Whether any words or name that are read of it were removed for good. */
  readonly expunged: boolean;
};
export type HeldAction = By & {
  readonly action: C.ActionId;
  readonly project: Id<string> | null;
  readonly kind: C.ActionKind;
  readonly follows: C.ActionHeld["follows"];
  readonly step: C.ActionHeld["step"];
  readonly from: C.ActionHeld["from"];
  readonly deeds: readonly Deed[];
  /** The latest statement of a part, `null` where none was made. */
  readonly part: <P extends keyof ActionParts>(part: P) => Stated<ActionParts[P]> | null;
  /** The act that first stated a part as it stands since, however often the same was stated again. */
  readonly statedFirst: (part: keyof ActionParts, as: (value: never) => unknown) => By | null;
  readonly promises: readonly {
    readonly made: Stated<ActionParts["promise"]>;
    readonly ended: Stated<ActionParts["promise_ended"]> | null;
  }[];
  /** Every entry, in the order recorded, those taken back too. */
  readonly entries: readonly HeldEntry[];
  /** The words in a slot of an act, `null` once they are expunged. */
  readonly words: (act: string, slot: string) => string | null;
};

/** What an action rests on or advances: what a member named, and every determination of which it carries a statement, on
 *  which it rests whatever was said of it (the contract's head, "what an action carries of Civicsmith's own statements"). */
export function restsHeld(held: HeldAction): readonly C.BasisKept[] {
  const named = held.part("rests")?.value ?? [];
  const stated = new Set((held.part("states")?.value ?? []).map(({ determination }) => determination));
  const kept = named.map((one): C.BasisKept => {
    const { on } = one;
    return "determination" in on && stated.delete(on.determination) ? { on, as: "rests_on" } : one;
  });
  return [...kept, ...[...stated].map((determination) => ({ on: { determination }, as: "rests_on" }) as const)];
}

const moment = (at: string | null): number | null => (at === null ? null : Date.parse(at));
/** The first moment an entry may have happened, and the first one after it. */
export function spanOf(at: When): Pick<Letter, "earliest" | "latest"> {
  const covers = bounds(at);
  if ("refused" in covers) return { earliest: null, latest: null };
  return { earliest: moment(covers.earliest), latest: moment(covers.latest) };
}

/** The action of the id, or `null` where none is held. */
export function heldAction(state: State, action: string): HeldAction | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACTION} WHERE action = ${action}`);
  if (row === undefined) return null;
  const deeds = state.rows(sql`SELECT * FROM ${DEED} WHERE action = ${action} ORDER BY write_order`).map(
    (one): Deed => ({
      act: one.act as C.ActionActId,
      by: one.by_actor as Actor,
      at: one.at as Instant,
      did: one.did as Deed["did"],
      what: one.what as Deed["what"],
      entry: one.entry as C.EntryId | null,
      pressure: one.pressure as Deed["pressure"],
      owed: one.owed as Deed["owed"],
      resolution: one.resolution as Deed["resolution"],
      wrote: one.wrote === null ? null : jsonOf<Slot>(one.wrote),
    }),
  );
  const doneBy = new Map(deeds.map((one) => [one.act, one]));
  const by = (act: unknown): By => {
    const deed = doneBy.get(act as C.ActionActId);
    if (deed === undefined) throw new TypeError("action-keeping: something is held by an act that isn't");
    return { act: deed.act, by: deed.by, at: deed.at };
  };
  const said = state
    .rows(sql`SELECT * FROM ${SAID} WHERE action = ${action} ORDER BY write_order`)
    .map((one) => ({ ...by(one.act), entry: String(one.entry), part: String(one.part), value: jsonOf(one.value) }));
  type Said = (typeof said)[number];
  const all = <T>(entry: string, part: string) =>
    said.filter((one) => one.entry === entry && one.part === part) as unknown as readonly (Said & Stated<T>)[];
  const latest = <T>(entry: string, part: string): Stated<T> | null => all<T>(entry, part).at(-1) ?? null;
  const words = new Map(
    state
      .rows(sql`SELECT act, slot, words FROM ${WORDS} WHERE action = ${action}`)
      .map((one) => [`${one.act}\n${one.slot}`, String(one.words)]),
  );
  const wordsHeld = (of: Slot | Quoted) => words.get(`${of.act}\n${"slot" in of ? of.slot : of.quoted}`) ?? null;
  const entryOf = (one: Row): HeldEntry => {
    const entry = one.entry as C.EntryId;
    const says = jsonOf<EntrySays>(one.says);
    const recorded = by(one.act);
    const n = Number(one.write_order);
    const letter: Letter = {
      ...{ entry, n, is: says.is, own: says.saidBy === "addressee", names: says.answers },
      ...spanOf(says.at as When),
    };
    const marked = latest<EntryParts["pressure"]>(entry, "pressure") ?? { ...recorded, value: says.pressure };
    const since = {
      receipt:
        latest<EntryParts["receipt"]>(entry, "receipt") ??
        (says.receipt === null ? null : { ...recorded, value: says.receipt }),
      layout: latest<EntryParts["layout"]>(entry, "layout"),
      notQuotable: latest<EntryParts["not_quotable"]>(entry, "not_quotable"),
      pressure: marked.value === null ? null : { ...marked, value: marked.value },
      takenBack: latest<EntryParts["taken_back"]>(entry, "taken_back"),
    };
    // A receipt or a mark is read as it was stated last, and a mark no more once the entry is taken back.
    const { receipt: _receipt, pressure: _pressure, ...asRecorded } = says;
    const { pressure, ...others } = since;
    const read = [asRecorded, since.takenBack === null ? pressure?.value : null].concat(
      Object.values(others).map((one) => one?.value ?? null) as never,
    );
    return {
      ...recorded,
      ...{ entry, n, says, letter },
      ...since,
      arisen: all(entry, "arisen"),
      expunged: read.flatMap(wordsIn).some((one) => wordsHeld(one) === null),
    };
  };
  const ends = all<ActionParts["promise_ended"]>("", "promise_ended");
  return {
    ...by(row.act),
    action: action as C.ActionId,
    project: row.project as Id<string> | null,
    kind: row.kind as C.ActionKind,
    follows:
      row.follows_action === null
        ? null
        : { action: row.follows_action as C.ActionId, entry: row.follows_entry as C.EntryId | null },
    step: row.step as C.ActionHeld["step"],
    from: row.plan === null ? null : { plan: row.plan as Id<string>, option: String(row.option) },
    deeds,
    part: (part) => latest("", part),
    statedFirst: (part, as) => {
      const stated = all<never>("", part);
      const says = (one: (typeof stated)[number]) => canonicalJson(as(one.value) as JsonValue);
      const now = stated.at(-1);
      if (now === undefined) return null;
      return stated[stated.findLastIndex((one) => says(one) !== says(now)) + 1] ?? now;
    },
    promises: all<ActionParts["promise"]>("", "promise").map((made) => ({
      made,
      ended: ends.find((one) => one.value.promise === made.act) ?? null,
    })),
    entries: state.rows(sql`SELECT * FROM ${ENTRY} WHERE action = ${action} ORDER BY write_order`).map(entryOf),
    words: (act, slot) => words.get(`${act}\n${slot}`) ?? null,
  };
}

/** Its acts as the fold reads them. */
export function doneOn(held: HeldAction): readonly Done[] {
  const letters = new Map(held.entries.map((one) => [one.entry, one.letter]));
  return held.deeds.map(({ act, did, what, owed, entry }) => ({
    ...{ act, did, owed },
    to: did === "moved" ? (what as C.ActionState) : null,
    letter: entry === null ? null : (letters.get(entry) ?? null),
  }));
}
/** The entries that count, as the rules read them. */
export const lettersOf = (held: HeldAction): readonly Letter[] => standingAfter(doneOn(held));

export type Standing = {
  readonly n: number;
  readonly state: C.ActionState;
  readonly stamp: C.ActionSeen;
  readonly sent: boolean;
};
/** How a held action stands, as its last write left it. */
export function standingOf(state: State, action: string): Standing | null {
  const [row] = state.rows(sql`SELECT n, state, stamp, sent FROM ${STANDING} WHERE action = ${action}`);
  if (row === undefined) return null;
  return {
    n: Number(row.n),
    state: row.state as C.ActionState,
    stamp: row.stamp as C.ActionSeen,
    sent: row.sent === 1,
  };
}
/** The place of an action's or an entry's id: the action, and its project; `null` for an id that names neither. */
export function placeHeld(
  state: State,
  id: string,
): { readonly action: C.ActionId; readonly project: Id<string> | null } | null {
  const [row] = state.rows(
    sql`SELECT action, project FROM ${ACTION} WHERE action = ${id} UNION ALL SELECT a.action, a.project FROM ${ENTRY} e JOIN ${ACTION} a ON a.action = e.action WHERE e.entry = ${id}`,
  );
  return row === undefined ? null : { action: row.action as C.ActionId, project: row.project as Id<string> | null };
}
