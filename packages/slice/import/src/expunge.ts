// Removing for good what may not be held of an imported case: an edition whole; what a member wrote on one; what its
// publisher said of itself; or one document. That it was done stays, by whom, when and on what ground.

import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { DemandKindUnlisted } from "@civicsmith/intake-withholding";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { armImportsHeld, filedFrom, forgetSaid, removeDocument, removeEdition } from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { Eyes, flagRow } from "./flags.ts";
import { type Edition, editionAsked, type Imported, importAsked, importedOf } from "./held.ts";
import { drawn } from "./ids.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { actRefused, type ImportState, isSession, runIn } from "./state.ts";
import { ACCEPTED, DONE, GONE_WORDS, OF_ONE, WORDS } from "./tables.ts";
import { keepDone, keepUnderHold, moved, ofEdition, tell } from "./telling.ts";
import { keepWords } from "./texts.ts";
import { json, reasonKept } from "./values.ts";

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ImportState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Held = HoldInPlace | HoldUnknown | GroundIncomplete;
/** One removing under way: each row that goes leaves its tombstone, on one ground and under one answer of the hold. */
class Clearing {
  readonly state: ImportState;
  readonly tx: Transaction;
  readonly by: Actor;
  readonly at: Instant;
  /** As the member gave it, and what was answered of a hold, for whatever else of it goes beneath. */
  readonly on: ExpungeGround;
  readonly hold: HoldAnswer;
  /** Why the removing is refused, once it is. */
  refused: Held | C.NothingThere | null = null;
  constructor(state: ImportState, tx: Transaction, by: Actor, ground: ExpungeGround, hold: HoldAnswer) {
    this.state = state;
    this.tx = tx;
    this.by = by;
    this.at = state.instant();
    this.on = ground;
    this.hold = hold;
  }
  get ground(): ExpungeGround["ground"] {
    return this.on.ground;
  }
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  rows(table: TableDeclaration, key: Row): void {
    if (this.refused !== null) return;
    const left = expunge(this.tx, table, key, this.on, this.by, this.hold);
    if (left.ok || left.code === "nothing_to_expunge") return;
    const { code } = left;
    if (code !== "hold_in_place" && code !== "hold_unknown" && code !== "ground_incomplete")
      throw new TypeError(`import: an expunging was refused (${code})`);
    this.refused = code;
  }
  /** Removes every word an act wrote, and keeps that they were removed. */
  words(home: string, act: string): void {
    this.rows(WORDS, { home, act });
    if (this.refused !== null) return;
    runIn(
      this.tx,
      sql`INSERT OR REPLACE INTO ${GONE_WORDS} (home, act, by_actor, at, ground) VALUES (${home}, ${act}, ${this.by}, ${this.at}, ${this.ground})`,
    );
  }
  /** Takes in what came of removing what is held beneath. */
  beneath(left: Held | "nothing_said" | "nothing_held" | null): void {
    this.refused ??= left === "nothing_said" || left === "nothing_held" ? "nothing_there" : left;
  }
  /** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
  underHold(of: Parameters<typeof keepUnderHold>[4]): void {
    keepUnderHold(this.state, this.tx, this.hold, { ground: this.ground, by: this.by }, of);
  }
}

// ---- what is named ----

/** Something held at the place named, with how it is removed. */
type Found = {
  readonly imported: Imported;
  readonly edition: Edition | null;
  /** The flag it is of, by which alone its removing is seen. */
  readonly flag?: string;
  readonly remove: (clearing: Clearing) => void;
};

// canon:yw3b6b — A hidden project answers as an id that names nothing
function foundAt(
  state: ImportState,
  ctx: CallContext,
  at: { readonly imported: string; readonly edition: number | null },
  what: C.ExpungedPlace,
  isCiting: boolean,
): Judged<Found, C.EditionRefused | C.NothingThere> {
  const held = importAsked(state, at.imported);
  if (!held.ok) return held;
  const imported = held.value;
  const { writing } = state.given;
  if (what.at === "publisher_says") {
    if (at.edition !== null) return refuse("nothing_there");
    const { arrivals } = state;
    if (arrivals === null)
      throw new TypeError("import: nothing removes a publisher's words from what is being brought in");
    const remove: Found["remove"] = (clearing) => {
      const { tx, on, by, hold } = clearing;
      clearing.beneath(forgetSaid(writing, tx, imported.imported, on, by, hold));
      if (clearing.refused === null) arrivals.forgets(tx, imported.imported);
    };
    return accept({ imported, edition: null, remove });
  }
  if (at.edition === null) return refuse("nothing_there");
  const asked = editionAsked(state, { imported: at.imported, edition: at.edition });
  if (!asked.ok) return asked;
  const edition = asked.value;
  const found = (remove: Found["remove"], more: Partial<Found> = {}): Judged<Found, never> =>
    accept({ imported, edition, remove, ...more });
  switch (what.at) {
    case "edition": {
      const { writtenOn } = state;
      if (writtenOn === null)
        throw new TypeError("import: nothing removes what is written on an edition above, so none is expunged");
      return found((clearing) => wholeEdition(clearing, edition, writtenOn));
    }
    case "document": {
      const material = what.material as Sha256Hex;
      return found((clearing) => {
        const { tx, on, by, hold } = clearing;
        clearing.beneath(removeDocument(writing, tx, edition.id, material, on, by, hold));
      });
    }
    case "acceptance": {
      const acts = actsOf(state, edition.id, what.acceptance);
      return acts.length === 0
        ? refuse("nothing_there")
        : found((clearing) => {
            for (const act of acts) clearing.words(edition.id, act);
          });
    }
    case "flag": {
      const row = flagRow(state, what.flag);
      const isSeen = row !== null && row.edition === edition.id && (isCiting || row.by_actor === ctx.caller);
      return isSeen && hasWords(state, edition.id, what.flag)
        ? found((clearing) => clearing.words(edition.id, what.flag), { flag: what.flag })
        : refuse("nothing_there");
    }
  }
}
const hasWords = (state: ImportState, home: string, act: string): boolean =>
  state.has(sql`SELECT 1 AS held FROM ${WORDS} WHERE home = ${home} AND act = ${act} LIMIT 1`);
/** The acts whose words an acceptance has: the one that gave it, those that kept it, and the one that ended it. */
function actsOf(state: ImportState, edition: string, acceptance: string): readonly string[] {
  const rows = state.rows(sql`SELECT * FROM ${ACCEPTED} WHERE edition = ${edition} AND act = ${acceptance}`);
  const acts = rows.flatMap(({ act, kept, withdrawn }) => [
    String(act),
    ...json<readonly string[]>(kept),
    ...(withdrawn === null ? [] : [String(withdrawn)]),
  ]);
  return [...new Set(acts)].filter((act) => hasWords(state, edition, act));
}

/** Removes an edition whole: every word written on it here, whose ever; then what the package above wrote on it; and
 *  then the edition itself. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function wholeEdition(clearing: Clearing, edition: Edition, writtenOn: C.WrittenOnEdition): void {
  const { state, tx, on, by, hold } = clearing;
  const { id } = edition;
  const acts = state.rows(sql`SELECT DISTINCT act FROM ${WORDS} WHERE home = ${id}`).map((row) => String(row.act));
  for (const act of acts) clearing.words(id, act);
  for (const table of OF_ONE) clearing.rows(table, { edition: id });
  if (clearing.refused === null) clearing.beneath(writtenOn(tx, id, on, by, hold));
  if (clearing.refused !== null) return;
  clearing.beneath(removeEdition(state.given.writing, tx, id, on, by, hold));
  if (clearing.refused === null) tell(state, tx, ofEdition(edition), "expunged", null);
}
/** Of documents that were filed, those that the team holds still. */
function heldStill(state: ImportState, documents: readonly InformationId[]): readonly InformationId[] {
  const still: InformationId[] = [];
  for (let at = 0; at < documents.length; at += 200)
    for (const facts of documentFacts(state.given.capturing, documents.slice(at, at + 200)))
      if (facts !== null && facts.limitedTo === null) still.push(facts.document);
  return still;
}
/** What the history keeps of an expunging. `filed` are the documents filed from an edition that went, which nothing
 *  else tells once it is gone. */
type SaidGone = { readonly what: string; readonly ground: string; readonly filed?: readonly InformationId[] };
/** The documents filed from the editions of a number that went, that the team holds still. */
function leftFiled(state: ImportState, { imported, edition }: Named): readonly InformationId[] {
  const rows = state.rows(
    sql`SELECT said FROM ${DONE} WHERE imported = ${imported} AND number = ${edition} AND did = 'expunged' ORDER BY n`,
  );
  return heldStill(state, [...new Set(rows.flatMap(({ said }) => json<SaidGone>(said).filed ?? []))]);
}

// ---- the copies of other packages ----

/** Where a member says that something is. */
type Named = { readonly imported: string; readonly edition: number | null };
type Copied = Parameters<C.PublisherWordsCopied>[1];
/** Which copies elsewhere go with what is named, held still or gone; none for a place that nobody copies. An edition
 *  brought in again after it went has another id, so all of its number are among them: of one that went, an act that
 *  stopped midway may have left some. */
function copiedAt(state: ImportState, at: Named, { at: place }: C.ExpungedPlace): readonly Copied[] {
  const held = place === "edition" || place === "publisher_says" ? importedOf(state, at.imported) : null;
  if (held === null) return [];
  const { imported, editions, expunged } = held;
  if (place === "publisher_says") return [{ imported, edition: null }];
  return [...editions, ...expunged].flatMap(({ id, edition }) =>
    edition === at.edition ? [{ imported, edition: id }] : [],
  );
}
/** Whether what is named, which others may have copied, is held here still, or why a hold keeps it, before any copy of
 *  it goes. Of what is gone nothing here is left for a hold to keep, so none keeps it from being finished. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function heldNow(
  state: ImportState,
  ctx: CallContext,
  { imported, edition }: Found,
  ground: ExpungeGround,
): Answer<"held" | "gone", HoldInPlace | HoldUnknown> {
  return askHold(state.given.store, { form: "whole" }, (hold): Judged<"held" | "gone", HoldInPlace | HoldUnknown> => {
    if (edition === null) {
      // Nothing tells whether words of a publisher are held but their removing, tried on a ground that no hold stops
      // and undone.
      const tried = state.transact(ctx, (tx) =>
        refuse(
          forgetSaid(state.given.writing, tx, imported.imported, { ground: "unlawful_to_hold" }, ctx.caller, hold) ??
            "held",
        ),
      );
      if (tried.code === "nothing_said") return accept("gone");
    }
    if (ground.ground !== "confidential" || hold.stands === false) return accept("held");
    return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  });
}
/** Has every package that copied it empty its copies, or answers the first refusal, by which the whole stops. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
async function emptyCopies(
  state: ImportState,
  ctx: CallContext,
  copied: readonly Copied[],
  ground: ExpungeGround,
  reason: string,
): Answer<true, HoldInPlace | HoldUnknown> {
  for (const empty of state.copied.values())
    for (const of of copied) {
      const emptied = await empty(ctx, of, ground, reason);
      if (!emptied.ok) return emptied;
    }
  return accept(true);
}
/** Has every package empty its copies of what is gone here, and answers what each left. Stopping would keep nothing, so
 *  all are asked, though one refuses or throws. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8ghvb1 — Undetermined is a first-class answer
async function copiesLeft(
  state: ImportState,
  ctx: CallContext,
  copied: readonly Copied[],
  ground: ExpungeGround,
  reason: string,
): Promise<readonly C.CopiesLeft[]> {
  const left: C.CopiesLeft[] = [];
  for (const [name, empty] of state.copied)
    for (const of of copied)
      try {
        const emptied = await empty(ctx, of, ground, reason);
        if (!emptied.ok) left.push({ package: name, why: emptied.code, items: emptied.items ?? [] });
      } catch {
        left.push({ package: name, why: null, items: [] });
      }
  return left;
}

// ---- the acts ----

/** What a member gives with an expunging, whatever it is of: whether they may, the ground, and their reason. */
function givenWith(
  state: ImportState,
  ctx: CallContext,
  args: { readonly ground: ExpungeGround; readonly reason: string },
): Judged<string, "not_a_session" | "capability_missing" | GroundIncomplete | DemandKindUnlisted | C.TextMalformed> {
  const refused = actRefused(state, ctx) ?? groundRefused(state, args.ground);
  return refused === null ? reasonKept(args.reason) : refuse(refused);
}

type Asked = {
  readonly at: Named;
  readonly what: C.ExpungedPlace;
  readonly ground: ExpungeGround;
  readonly reason: string;
};
type Expunged = {
  readonly expunged: C.ExpungedPlace["at"];
  readonly stillFiled: readonly InformationId[];
  readonly copiesLeft: readonly C.CopiesLeft[];
};
type Refusal =
  | "not_a_session"
  | "capability_missing"
  | C.EditionRefused
  | C.NothingThere
  | DemandKindUnlisted
  | Held
  | C.TextMalformed;
type Judge = () => Judged<Found & { readonly reason: string }, Refusal>;

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: ImportState, ctx: CallContext, args: Asked): Answer<Expunged, Refusal> {
  const { at, what, ground } = args;
  const flagged = what.at === "flag" && isSession(ctx) ? flagRow(state, what.flag) : null;
  const isCiting = flagged !== null && (await new Eyes(state, ctx).citing(String(flagged.edition)));
  const judge: Judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = foundAt(state, ctx, at, what, isCiting);
    if (!found.ok) return found;
    const given = givenWith(state, ctx, args);
    return given.ok ? accept({ ...found.value, reason: given.value }) : given;
  };
  if (what.at !== "edition" && what.at !== "publisher_says") return removed(state, ctx, args, judge);
  const goneCode = what.at === "edition" ? "edition_expunged" : "nothing_there";
  // What is held may go, or come in again under another id, while the packages empty their copies: it is then judged
  // anew, so that nothing goes here that they were not asked of.
  for (;;) {
    const first = judge();
    if (!first.ok && first.code !== "edition_expunged") return first;
    const given = givenWith(state, ctx, args);
    if (!given.ok) return given;
    const copied = copiedAt(state, at, what);
    const now = first.ok ? await heldNow(state, ctx, first.value, ground) : accept("gone" as const);
    if (!now.ok) return now;
    if (now.value === "gone") {
      const left = await copiesLeft(state, ctx, copied, ground, given.value);
      const stillFiled = leftFiled(state, at);
      if (left.length + stillFiled.length === 0) return refuse(goneCode);
      return accept({ expunged: what.at, stillFiled, copiesLeft: left });
    }
    const emptied = await emptyCopies(state, ctx, copied, ground, given.value);
    if (!emptied.ok) return emptied;
    const judgeAsked: Judge = () => {
      const again = judge();
      if (!again.ok) return again;
      const id = again.value.edition?.id ?? null;
      return copied.some(({ edition }) => edition === id) ? again : refuse(goneCode);
    };
    const done = await removed(state, ctx, args, judgeAsked);
    if (!done.ok && done.code === goneCode) continue;
    if (!done.ok) return done;
    // Once more, for a copy made since the first asking.
    return accept({ ...done.value, copiesLeft: await copiesLeft(state, ctx, copied, ground, given.value) });
  }
}
/** Removes what is named, judged again, in one transaction, and has what went of its files follow. */
async function removed(
  state: ImportState,
  ctx: CallContext,
  { what, ground }: Asked,
  judge: Judge,
): Answer<Expunged, Refusal> {
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Judged<Expunged, Refusal> => {
      const again = judge();
      if (!again.ok) return again;
      const { imported, edition, flag = null, remove, reason } = again.value;
      const isDocument = what.at === "document";
      const filed =
        edition === null || (what.at !== "edition" && !isDocument)
          ? []
          : heldStill(state, filedFrom(state.given.held, edition.id, isDocument ? (what.material as Sha256Hex) : null));
      const answer: Expunged = { expunged: what.at, stillFiled: filed, copiesLeft: [] };
      const clearing = new Clearing(state, tx, ctx.caller, ground, hold);
      const before = Number(state.row(sql`SELECT max(n) AS last FROM ${DONE}`)?.last ?? 0);
      remove(clearing);
      if (clearing.refused !== null) return refuse(clearing.refused);
      const act = drawn(state.given.randomness);
      keepWords(tx, edition?.id ?? imported.imported, act, "reason", reason);
      if (isDocument) {
        // Each edition that lost it was told of as it went; the reason stands with the one it was named in, which may
        // have lacked it while another, or only what is being brought in, held it.
        const since = state.rows(sql`SELECT edition FROM ${DONE} WHERE n > ${before}`).map((row) => row.edition);
        if (edition !== null && !since.includes(edition.id)) {
          const said = { what: "document", ground: clearing.ground };
          keepDone(tx, ofEdition(edition), { did: "expunged", by: ctx.caller, at: clearing.at, said, act });
          moved(tx, edition.id);
          if (since.length === 0) clearing.underHold(ofEdition(edition));
        } else runIn(tx, sql`UPDATE ${DONE} SET act = ${act} WHERE n > ${before} AND edition = ${edition?.id ?? null}`);
        return accept(answer);
      }
      const of = edition === null ? { imported: imported.imported, edition: null, number: null } : ofEdition(edition);
      const said: SaidGone = {
        what: what.at,
        ground: ground.ground,
        ...(what.at === "edition" && filed.length > 0 ? { filed } : {}),
      };
      keepDone(tx, of, { did: "expunged", by: ctx.caller, at: clearing.at, said, act, flag });
      if (what.at === "acceptance" && edition !== null) moved(tx, edition.id);
      clearing.underHold(of);
      return accept(answer);
    }),
  );
  if (done.ok) await armImportsHeld(state.given.writing);
  return done;
}
