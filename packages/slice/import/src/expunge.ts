// Removing for good what may not be held of an imported case: an edition whole; what a member wrote on one; or what its
// publisher said of itself, in an entry of its docket or for one; one document; or why a statement was applied. That it
// was done stays, by whom, when and on what ground.

import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { DemandKindUnlisted } from "@civicsmith/intake-withholding";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import {
  armImportsHeld,
  filedFrom,
  forgetMove,
  forgetSaid,
  removeDocument,
  removeEdition,
} from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import type { PageFacts } from "./bringings.ts";
import { Eyes, flagRow } from "./flags.ts";
import { type Edition, editionAsked, type Imported, importAsked } from "./held.ts";
import { drawn } from "./ids.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { actRefused, type ImportState, isSession, runIn } from "./state.ts";
import {
  ACCEPTED,
  APPLIED,
  APPLIED_WORDS,
  BRINGING,
  DONE,
  ENTRY_SAYS,
  GONE_ENTRY,
  GONE_WORDS,
  OF_ONE,
  WORDS,
} from "./tables.ts";
import { keepDone, keepUnderHold, moved, ofEdition, tell } from "./telling.ts";
import { keepWords } from "./texts.ts";
import { json, textOrNull, wordsOf, written } from "./values.ts";
import { applicationSeen } from "./weighing.ts";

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
  /** What a row says of the removing, where the row itself stays. */
  mark(): string {
    return written({ by_actor: this.by, at: this.at, ground: this.ground });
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
    const remove: Found["remove"] = (clearing) => {
      const { tx, on, by, hold } = clearing;
      clearing.beneath(forgetSaid(writing, tx, imported.imported, on, by, hold));
      forgetPages(state, tx, imported);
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
    case "edition":
      return found((clearing) => wholeEdition(clearing, edition));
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

/** Removes an edition whole: every word written on it here, whose ever, and then the edition itself. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function wholeEdition(clearing: Clearing, edition: Edition): void {
  const { state, tx, on, by, hold } = clearing;
  const { id } = edition;
  const acts = state.rows(sql`SELECT DISTINCT act FROM ${WORDS} WHERE home = ${id}`).map((row) => String(row.act));
  for (const act of acts) clearing.words(id, act);
  for (const table of OF_ONE) clearing.rows(table, { edition: id });
  if (clearing.refused !== null) return;
  clearing.beneath(removeEdition(state.given.writing, tx, id, on, by, hold));
  if (clearing.refused === null) tell(state, tx, ofEdition(edition), "expunged", null);
}
/** Drops what the publisher's page said from whatever is being brought in of a case, since the words expunged may be in
 *  it. What they need of that page beside stays, and what it says is asked for again before an edition is kept. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function forgetPages(state: ImportState, tx: Transaction, { team, case: its, editions }: Imported): void {
  const ids = JSON.stringify(editions.map(({ id }) => id));
  const rows = state.rows(
    sql`SELECT bringing, page FROM ${BRINGING} WHERE page IS NOT NULL AND ((team = ${team} AND case_id = ${its}) OR for_edition IN (SELECT value FROM json_each(${ids})))`,
  );
  for (const { bringing = null, page = null } of rows) {
    const facts: PageFacts = { ...json<PageFacts>(page), said: "to_read_again" };
    runIn(tx, sql`UPDATE ${BRINGING} SET page = ${written(facts)} WHERE bringing = ${bringing}`);
  }
}
/** The documents filed from an edition, or of one it states from any, that the team holds still. */
function stillFiled(state: ImportState, edition: Edition, material: Sha256Hex | null): readonly InformationId[] {
  const documents = filedFrom(state.given.held, edition.id, material);
  const still: InformationId[] = [];
  for (let at = 0; at < documents.length; at += 200)
    for (const facts of documentFacts(state.given.capturing, documents.slice(at, at + 200)))
      if (facts !== null && facts.limitedTo === null) still.push(facts.document);
  return still;
}

// ---- the acts ----

/** What a member gives with an expunging, whatever it is of: whether they may, the ground, and their reason. */
function givenWith(
  state: ImportState,
  ctx: CallContext,
  args: { readonly ground: ExpungeGround; readonly reason: string },
): Judged<string, "not_a_session" | "capability_missing" | GroundIncomplete | DemandKindUnlisted | C.TextMalformed> {
  const refused = actRefused(state, ctx) ?? groundRefused(state, args.ground);
  return refused === null ? wordsOf("reason", args.reason) : refuse(refused);
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: C.ExpungedPlace;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly expunged: C.ExpungedPlace["at"]; readonly stillFiled: readonly InformationId[] },
  | "not_a_session"
  | "capability_missing"
  | C.EditionRefused
  | C.NothingThere
  | DemandKindUnlisted
  | Held
  | C.TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeRun>>;
  const { at, what } = args;
  const flagged = what.at === "flag" && isSession(ctx) ? flagRow(state, what.flag) : null;
  const isCiting = flagged !== null && (await new Eyes(state, ctx).citing(String(flagged.edition)));
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = foundAt(state, ctx, at, what, isCiting);
    if (!found.ok) return found;
    const given = givenWith(state, ctx, args);
    return given.ok ? accept({ ...found.value, reason: given.value }) : given;
  };
  const first = judge();
  if (!first.ok) return first;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const { imported, edition, flag = null, remove, reason } = again.value;
      const isDocument = what.at === "document";
      const filed =
        edition === null || (what.at !== "edition" && !isDocument)
          ? []
          : stillFiled(state, edition, isDocument ? (what.material as Sha256Hex) : null);
      const clearing = new Clearing(state, tx, ctx.caller, args.ground, hold);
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
        return accept({ expunged: what.at, stillFiled: filed });
      }
      const of = edition === null ? { imported: imported.imported, edition: null, number: null } : ofEdition(edition);
      const said = { what: what.at, ground: args.ground.ground };
      keepDone(tx, of, { did: "expunged", by: ctx.caller, at: clearing.at, said, act, flag });
      if (what.at === "acceptance" && edition !== null) moved(tx, edition.id);
      clearing.underHold(of);
      return accept({ expunged: what.at, stillFiled: filed });
    }),
  );
  if (done.ok) await armImportsHeld(state.given.writing);
  return done;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeEntryRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly imported: string;
    readonly entry: number;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly expunged: true },
  | "not_a_session"
  | "capability_missing"
  | C.ImportUnknown
  | C.NothingThere
  | DemandKindUnlisted
  | Held
  | C.TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeEntryRun>>;
  const { entry } = args;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = importAsked(state, args.imported);
    if (!held.ok) return held;
    const given = givenWith(state, ctx, args);
    return given.ok ? accept({ of: held.value, imported: held.value.imported, reason: given.value }) : given;
  };
  const first = judge();
  if (!first.ok) return first;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const { imported, reason, of } = again.value;
      const isSaid = state.has(
        sql`SELECT 1 AS held FROM ${ENTRY_SAYS} WHERE imported = ${imported} AND entry = ${entry} LIMIT 1`,
      );
      const { caller: by } = ctx;
      const clearing = new Clearing(state, tx, by, args.ground, hold);
      clearing.rows(ENTRY_SAYS, { imported, entry });
      const beneath = forgetMove(state.given.writing, tx, imported, entry, args.ground, by, hold);
      if (beneath !== "nothing_said" || !isSaid) clearing.beneath(beneath);
      if (clearing.refused !== null) return refuse(clearing.refused);
      forgetPages(state, tx, of);
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${GONE_ENTRY} (imported, entry, by_actor, at, ground) VALUES (${imported}, ${entry}, ${by}, ${clearing.at}, ${clearing.ground})`,
      );
      const act = drawn(state.given.randomness);
      keepWords(tx, imported, act, "reason", reason);
      const said = { what: "docket_entry", ground: clearing.ground };
      keepDone(tx, { imported, edition: null, number: null }, { did: "expunged", by, at: clearing.at, said, act });
      clearing.underHold({ imported, entry });
      return accept({ expunged: true });
    }),
  );
  if (done.ok) await armImportsHeld(state.given.writing);
  return done;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeAppliedRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly application: string; readonly ground: ExpungeGround; readonly reason: string },
): Answer<
  { readonly application: C.ApplicationId },
  "not_a_session" | "capability_missing" | C.ApplicationUnknown | DemandKindUnlisted | Held | C.TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeAppliedRun>>;
  const application = args.application as C.ApplicationId;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = applicationSeen(state, ctx, application);
    if (row === null) return refuse("application_unknown");
    const given = givenWith(state, ctx, args);
    return given.ok ? accept({ row, reason: given.value }) : given;
  };
  const first = judge();
  if (!first.ok) return first;
  const project = textOrNull<Id<string>>(first.value.row.project);
  // A project's own words are covered by a hold on that project, or on the whole team.
  const over = project === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: project } as const);
  return askHold(state.given.store, over, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const edition = String(again.value.row.edition);
      const isSaid = state.has(
        sql`SELECT 1 AS held FROM ${APPLIED_WORDS} WHERE application = ${application} AND kind <> 'expunged' LIMIT 1`,
      );
      // Nothing is left to remove of one whose words were expunged already.
      if (!isSaid) return accept({ application });
      const clearing = new Clearing(state, tx, ctx.caller, args.ground, hold);
      for (const kind of ["on", "off"]) clearing.rows(APPLIED_WORDS, { application, edition, kind });
      if (clearing.refused !== null) return refuse(clearing.refused as Held);
      runIn(tx, sql`UPDATE ${APPLIED} SET gone = ${clearing.mark()} WHERE application = ${application}`);
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${APPLIED_WORDS} (application, kind, edition, project, words) VALUES (${application}, 'expunged', ${edition}, ${project}, ${again.value.reason})`,
      );
      clearing.underHold({ application, project });
      return accept({ application });
    }),
  );
}
