// An entry on its way in: cleared, foreseen, found ready, and placed by the commit that does everything it does.
import { canonicalJson, type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type {
  DeletionPlaced,
  DocketEntry,
  EditionRef,
  EntryMove,
  EntryRef,
  EntryRefusal,
  OrderRef,
  RefusalDetail,
  Stamp,
  StoredFileAsked,
} from "../contract.ts";
import { Crossing, type EntryAct } from "./crossing.ts";
import { formsGoing, keepBytes, type Ordered, ordered, otherFormsOf } from "./documents.ts";
import { fileOf, readDocketEntry, writeDocketEntry } from "./entry-format.ts";
import { documentStated, type Effects, fittingFacts, judgeEntry } from "./judge.ts";
import { add, change, inJson, Kernel, keyAsActor, text, whole } from "./kernel.ts";
import { placesStamped } from "./orders.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type Reached, reachOfFiles } from "./reach.ts";
import { ENDS, ENTRIES, HOLDS, KEYS, REACH, STAMPS, SYSTEM, WORDS } from "./tables.ts";
import { putText, written } from "./texts.ts";
import { keyAccepted, projectOfEntry } from "./verify.ts";
import { wordsDigest, wordsOfEntry } from "./words.ts";

// ---- clearing ----

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const clearEntry: typeof Contract.clearEntry = (docket, entry, delivered, given) => {
  const kernel = Kernel.of(docket);
  const { act } = Crossing.at(entry, "verified", kernel);
  const facts = fittingFacts(act.entry, given);
  const { judged } = judgeEntry(kernel, act, facts);
  return typeof judged === "object"
    ? judged
    : accept(new Crossing(kernel, "cleared", act, { delivered, facts }) as unknown as Contract.ClearedEntry);
};

// ---- ready ----

// The file is asked first, however long it takes, so that the key's standing is the last thing waited for.
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const readyEntry: typeof Contract.readyEntry = async (docket, ctx, entry) => {
  const kernel = Kernel.of(docket);
  const { act, added } = Crossing.at(entry, "cleared", kernel);
  let stored: StoredFileAsked | null = null;
  if (act.file !== null) {
    const asked = await kernel.editions.askFile(act.file);
    if (!asked.ok) return asked.code === "file_not_carried" ? refuse(asked.code, { file: act.file }) : asked;
    stored = asked.value;
  }
  const standing = await keyAccepted(kernel, ctx, act.signer, act.key);
  if (!standing.ok) return standing;
  return accept(new Crossing(kernel, "ready", act, { ...added, stored }) as unknown as Contract.ReadyEntry);
};

// ---- placing an entry ----

/** The earlier entry or the newer edition an entry is about, by number, or `null`. */
function targetOf({ body }: DocketEntry): number | null {
  switch (body.kind) {
    case "take_back":
      return body.entry;
    case "standing_withdrawn":
      return body.grant;
    case "copy_deletion":
      return body.entry;
    case "new_edition":
      return body.newer;
    case "court_order":
      return body.order.effect === "unseal" ? body.order.order : null;
    default:
      return null;
  }
}

const inEdition = (one: Reached): EditionRef | null => ("in" in one ? one.in : null);

/** An order that withholds, and one that ends an earlier one's hold. */
type Holding = Extract<Contract.CourtOrder, { effect: Contract.OrderEffect }>;

/** Keeps what an order reaches, numbered on from what is kept of it. */
function keepReach(tx: Transaction, by: OrderRef, from: number, reached: readonly Reached[]): void {
  for (const [i, one] of reached.entries()) {
    const ref = one.reached === "entry" ? { case: one.case, edition: null } : inEdition(one);
    add(tx, REACH, {
      order_case: by.case,
      order_entry: by.entry,
      seq: from + i,
      place: one.place,
      reached: one.reached,
      case_id: ref?.case ?? null,
      edition: ref?.edition ?? null,
      entry: one.reached === "entry" ? one.entry : null,
      at: one.reached === "field" ? one.at : null,
      sha256: "sha256" in one ? one.sha256 : null,
      names_finding: one.namesFinding ? 1 : 0,
    });
  }
}

/** Keeps what an order withholds, stamps every edition it concerns or withholds something from, and returns what moved. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function holdParts(
  tx: Transaction,
  { entry }: EntryAct,
  { effect, parts }: Holding,
  { concerned, reached }: Effects,
  at: Instant,
): readonly EntryMove[] {
  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const [place, part] of parts.entries())
    add(tx, HOLDS, { order_case: by.case, order_entry: by.entry, place, effect, part: canonicalJson(part) });
  keepReach(tx, by, 0, reached);
  // The editions its entry concerns are stamped with every part of the order; another, with those that reach it.
  const stamped = new Map<string, { readonly ref: EditionRef; readonly places: Set<number> }>();
  const stamp = (ref: EditionRef, places: Iterable<number>): void => {
    const key = `${ref.case} ${ref.edition}`;
    const held = stamped.get(key) ?? { ref, places: new Set<number>() };
    for (const place of places) held.places.add(place);
    stamped.set(key, held);
  };
  for (const edition of concerned) stamp({ case: entry.case, edition }, parts.keys());
  for (const one of reached) {
    const ref = inEdition(one);
    if (ref !== null) stamp(ref, [one.place]);
  }
  return [...stamped.values()].map(({ ref, places }) => {
    const sorted = [...places].sort((a, b) => a - b);
    putStamp(tx, ref, by, "ordered", at, sorted);
    return { case: ref.case, at, happened: "ordered", edition: ref.edition, by, effect };
  });
}

const putStamp = (
  tx: Transaction,
  { case: of, edition }: EditionRef,
  by: EntryRef,
  stamp: Stamp["is"],
  at: Instant,
  places: readonly number[] = [],
  material: Sha256Hex | "" = "",
): void =>
  add(tx, STAMPS, {
    case_id: of,
    edition,
    by_case: by.case,
    by_entry: by.entry,
    stamp,
    material,
    places: canonicalJson(places),
    at,
  });

/** Ends the parts of an earlier order that a later one names, and returns the move of each edition they were withheld
 *  from. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
function endParts(
  kernel: Kernel,
  tx: Transaction,
  { entry }: EntryAct,
  earlier: number,
  { ended }: Effects,
  at: Instant,
): readonly EntryMove[] {
  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const place of ended)
    add(tx, ENDS, { order_case: entry.case, order_entry: earlier, place, by_entry: entry.entry });
  return kernel
    .rows(
      sql`SELECT case_id, edition, by_case, by_entry, places FROM ${STAMPS} WHERE by_case = ${entry.case} AND by_entry = ${earlier} ORDER BY write_order`,
    )
    .filter((row) => placesStamped(kernel, row).some((place) => ended.includes(place)))
    .map((row) => ({
      case: text(row, "case_id") as Id<"CASE">,
      at,
      happened: "ordered",
      edition: whole(row, "edition"),
      by,
      effect: "unseal",
    }));
}

// ---- what the record learns after an order ----

const editionsReached = (kernel: Kernel, by: OrderRef, place: number): readonly EditionRef[] =>
  kernel
    .rows(
      sql`SELECT DISTINCT case_id, edition FROM ${REACH} WHERE order_case = ${by.case} AND order_entry = ${by.entry} AND place = ${place} AND edition IS NOT NULL`,
    )
    .map((row) => ({ case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") }));

/** The archives known now to hold what a part names, that the order doesn't withhold yet. */
function lateArchives(kernel: Kernel, { by, place, named }: Ordered): readonly Sha256Hex[] {
  const known = new Set(
    kernel
      .rows(
        sql`SELECT sha256 FROM ${REACH} WHERE order_case = ${by.case} AND order_entry = ${by.entry} AND place = ${place} AND reached = 'file'`,
      )
      .map((row) => text(row, "sha256")),
  );
  return [...named.archives].filter((one) => !known.has(one));
}

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const withholdArchives: typeof Contract.withholdArchives = (docket) => {
  const kernel = Kernel.of(docket);
  const late = [...ordered(kernel)]
    .map((one) => ({ ...one, archives: lateArchives(kernel, one) }))
    .filter(({ archives }) => archives.length > 0);
  if (late.length === 0) return false;
  const done = kernel.write(SYSTEM, (tx): Outcome<true, never> => {
    const at = kernel.now();
    const moves: EntryMove[] = [];
    for (const { by, place, effect, archives } of late) {
      const reached = reachOfFiles(kernel, place, archives, editionsReached(kernel, by, place));
      const kept = kernel.one(
        sql`SELECT max(seq) AS seq FROM ${REACH} WHERE order_case = ${by.case} AND order_entry = ${by.entry}`,
      );
      keepReach(tx, by, kept === null || kept["seq"] === null ? 0 : whole(kept, "seq") + 1, reached);
      for (const ref of reached.map(inEdition)) {
        if (ref === null) continue;
        const stamped = kernel.one(
          sql`SELECT 1 AS held FROM ${STAMPS} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND by_case = ${by.case} AND by_entry = ${by.entry}`,
        );
        if (stamped === null) putStamp(tx, ref, by, "ordered", at, [place]);
        moves.push({ case: ref.case, at, happened: "ordered", edition: ref.edition, by, effect });
      }
    }
    // canon:rmtktn — The consequences of a change are written before the record of the change
    kernel.editions.written(tx, moves, null);
    return accept(true);
  });
  return must(done, "what the record learned of the archives an order reaches");
};

// ---- placing it ----

/** What a deletion takes, for the published editions to carry out. */
function deletionOf(
  kernel: Kernel,
  { entry: { case: of, entry, edition, body }, key }: EntryAct,
  { from }: Effects,
): DeletionPlaced | null {
  if (body.kind !== "deletion" && body.kind !== "document_deletion" && body.kind !== "copy_deletion") return null;
  const placed = { by: { case: of, entry }, ground: body.ground, key };
  if (body.kind === "document_deletion") return { ...placed, deletes: "document", from };
  if (body.kind === "deletion") return { ...placed, deletes: "edition", at: { case: of, edition: edition as number } };
  const target = kernel.one(
    sql`SELECT captured_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${body.entry}`,
  );
  if (target === null) throw new Error("public-docket: an entry whose copy is deleted is not held");
  const file = text(target, "captured_sha256") as Sha256Hex;
  return { ...placed, deletes: "copy", entry: { case: of, entry: body.entry }, file };
}

/** Keeps the words of an entry for a later order to find. */
export function keepWords(tx: Transaction, entry: DocketEntry): void {
  for (const json of inJson(new Set(wordsOfEntry(entry).map((one) => wordsDigest(one.says)))))
    change(
      tx,
      sql`INSERT INTO ${WORDS} (word, case_id, entry) SELECT value, ${entry.case}, ${entry.entry} FROM json_each(${json})`,
    );
}

type Placed = { readonly entry: number; readonly publishedAt: Instant; readonly placed: "now" | "before" };

// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export const appendDocketEntry: typeof Contract.appendDocketEntry = (docket, ready) => {
  const kernel = Kernel.of(docket);
  const { act, added } = Crossing.at(ready, "ready", kernel);
  const { entry, key } = act;
  const { case: of, body } = entry;
  let detail: RefusalDetail = {};
  const done = kernel.write(keyAsActor(key), (tx): Outcome<Placed, EntryRefusal> => {
    const { judged, effects } = judgeEntry(kernel, act, added.facts, added.stored);
    if (judged === "held") {
      const row = kernel.one(sql`SELECT published_at FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry.entry}`);
      if (row === null) throw new Error("public-docket: an entry it answers for is not held");
      return accept({ entry: entry.entry, publishedAt: text(row, "published_at") as Instant, placed: "before" });
    }
    if (judged !== "clear") {
      const { ok: _, code, ...rest } = judged;
      detail = rest;
      return refuse(code);
    }
    const at = kernel.now();
    const by: EntryRef = { case: of, entry: entry.entry };
    const signature = written(act.signature);
    putText(kernel, tx, act.text);
    putText(kernel, tx, signature);
    add(tx, KEYS, { signing_key: key });
    const captured = "captured" in body ? body.captured : null;
    add(tx, ENTRIES, {
      case_id: of,
      entry: entry.entry,
      text_sha256: act.text.sha256,
      text_bytes: act.text.bytes,
      signature: signature.sha256,
      signing_key: key,
      date: entry.date,
      kind: body.kind,
      target: targetOf(entry),
      ground: "ground" in body ? body.ground.is : null,
      published_at: at,
      delivered: added.delivered,
      captured_document: added.facts.brings,
      captured_named: captured?.sha256 ?? null,
      captured_sha256: captured === null ? null : fileOf(captured),
      captured_bytes: added.stored?.bytes ?? null,
    });
    keepBytes(docket, tx, documentStated(entry, added.facts));
    keepWords(tx, entry);
    const moves: EntryMove[] = [{ case: of, at, happened: "entry_placed", entry: entry.entry, kind: body.kind }];
    if (body.kind === "withdrawal" || body.kind === "deletion") {
      const happened = body.kind === "withdrawal" ? "withdrawn" : "deleted";
      for (const edition of effects.concerned) {
        putStamp(tx, { case: of, edition }, by, happened, at);
        moves.push({ case: of, at, happened, edition, entry: entry.entry });
      }
    }
    if (body.kind === "document_deletion") {
      for (const { at: ref, material } of effects.from) putStamp(tx, ref, by, "document_deleted", at, [], material);
      for (const edition of new Set(effects.from.map((one) => one.at.edition)))
        moves.push({ case: of, at, happened: "document_deleted", edition, entry: entry.entry });
    }
    if (body.kind === "court_order") {
      const { order } = body;
      moves.push(
        ...(order.effect === "unseal"
          ? endParts(kernel, tx, act, order.order, effects, at)
          : holdParts(tx, act, order, effects, at)),
      );
    }
    // canon:rmtktn — The consequences of a change are written before the record of the change
    kernel.editions.written(tx, moves, deletionOf(kernel, act, effects));
    return accept({ entry: entry.entry, publishedAt: at, placed: "now" });
  });
  return done.ok ? done : refuse(done.code, detail);
};

// ---- foreseeing it ----

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const foreseeEntry: typeof Contract.foreseeEntry = (docket, entry, signer, given) => {
  const kernel = Kernel.of(docket);
  const signed = writeDocketEntry(entry);
  const read = readDocketEntry(signed);
  if (!read.ok) return read;
  const project = projectOfEntry(kernel, entry);
  if (!project.ok) return project;
  const act = { entry, text: { sha256: sha256(signed) }, project: project.value, signer };
  const { judged, effects } = judgeEntry(kernel, act, fittingFacts(entry, given));
  if (typeof judged === "object") return judged;
  const { case: of, body } = entry;
  const isHolding = body.kind === "court_order" && body.order.effect !== "unseal";
  const isStamping = body.kind === "withdrawal" || body.kind === "deletion" || isHolding;
  const reached = new Map(
    effects.reached.map(inEdition).flatMap((ref) => (ref === null ? [] : [[canonicalJson(ref), ref]])),
  );
  const entries = new Map(
    effects.reached.flatMap((one) =>
      one.reached === "entry" ? [[`${one.case} ${one.entry}`, { case: one.case, entry: one.entry }]] : [],
    ),
  );
  const parts =
    judged === "clear" && body.kind === "court_order" && body.order.effect !== "unseal" ? body.order.parts : [];
  const editions = isStamping ? effects.concerned : new Set(effects.from.map((one) => one.at.edition));
  return accept({
    stamps: [...editions].map((edition) => ({ case: of, edition })),
    reaches: [...reached.values()],
    entries: [...entries.values()],
    otherForms:
      body.kind === "document_deletion" ? formsGoing(effects.from, body.material) : otherFormsOf(kernel, of, parts),
  });
};
