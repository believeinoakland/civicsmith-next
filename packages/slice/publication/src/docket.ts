// The docket: the commit that places an entry with every stamp it puts on an edition, and the reads of it.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import { canonicalJson, type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { DocketEntry, EditionRef, EntryRefusal, OrderRef, PublishedEntry, RefusalDetail } from "../contract.ts";
import { type EntryAct, readyEntryOf } from "./crossing.ts";
import { copyDeletedBy, forgetText, removedSince } from "./deletion.ts";
import { otherFormsOf } from "./documents.ts";
import { fileOf, readDocketEntry, writeDocketEntry } from "./entry-format.ts";
import { type Effects, editionsConcerned, fittingFacts, judgeEntry, lastEntry } from "./judge.ts";
import { add, Kernel, keyAsActor, text, whole } from "./kernel.ts";
import { entryWithheldBy, newestOf, type Reached } from "./orders.ts";
import { accept, refuse } from "./outcome.ts";
import { page } from "./positions.ts";
import { keepKey, keepWords, tell } from "./publish.ts";
import { ENDS, ENTRIES, HOLDS, REACH, STAMPS, UNLAWFUL } from "./tables.ts";
import { putText, textOf, written } from "./texts.ts";
import { projectOf } from "./verify.ts";
import { wordsOfEntry } from "./words.ts";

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

/** Keeps what an order withholds, and stamps every edition it concerns or withholds something from. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function holdParts(
  kernel: Kernel,
  tx: Transaction,
  { entry, project }: EntryAct,
  order: Extract<Contract.CourtOrder, { effect: Contract.OrderEffect }>,
  { reached }: Effects,
  at: Instant,
): void {
  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const [place, part] of order.parts.entries())
    add(tx, HOLDS, {
      order_case: by.case,
      order_entry: by.entry,
      place,
      effect: order.effect,
      part: canonicalJson(part),
    });
  for (const [seq, one] of reached.entries()) {
    const ref = one.reached === "entry" ? { case: one.case, edition: null } : inEdition(one);
    add(tx, REACH, {
      order_case: by.case,
      order_entry: by.entry,
      seq,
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
  // The editions its entry concerns are stamped with every part of the order; another, with those that reach it.
  const stamped = new Map<string, { readonly ref: EditionRef; readonly places: Set<number> }>();
  const stamp = (ref: EditionRef, places: Iterable<number>): void => {
    const key = `${ref.case} ${ref.edition}`;
    const held = stamped.get(key) ?? { ref, places: new Set<number>() };
    for (const place of places) held.places.add(place);
    stamped.set(key, held);
  };
  for (const edition of editionsConcerned(entry.edition)) stamp({ case: entry.case, edition }, order.parts.keys());
  for (const one of reached) {
    const ref = inEdition(one);
    if (ref !== null) stamp(ref, [one.place]);
  }
  for (const { ref, places } of stamped.values()) {
    add(tx, STAMPS, {
      case_id: ref.case,
      edition: ref.edition,
      by_case: by.case,
      by_entry: by.entry,
      stamp: "ordered",
      places: canonicalJson([...places].sort((a, b) => a - b)),
      at,
    });
    const its = ref.case === entry.case ? project : projectOf(kernel, ref.case);
    if (its === null) throw new Error("publication: an edition an order reaches has no project");
    tell(kernel, tx, {
      case: ref.case,
      project: its,
      at,
      happened: "ordered",
      edition: ref.edition,
      by,
      effect: order.effect,
    });
  }
}

/** Ends the parts of an earlier order that a later one names, and tells of each edition they were withheld from. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
function endParts(
  kernel: Kernel,
  tx: Transaction,
  { entry }: EntryAct,
  earlier: number,
  { ended }: Effects,
  at: Instant,
): void {
  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const place of ended)
    add(tx, ENDS, { order_case: entry.case, order_entry: earlier, place, by_entry: entry.entry });
  for (const row of kernel.rows(
    sql`SELECT case_id, edition, places FROM ${STAMPS} WHERE by_case = ${entry.case} AND by_entry = ${earlier} ORDER BY write_order`,
  )) {
    if (!(JSON.parse(text(row, "places")) as number[]).some((place) => ended.includes(place))) continue;
    const of = text(row, "case_id") as Id<"CASE">;
    const project = projectOf(kernel, of);
    if (project === null) throw new Error("publication: a stamped edition has no project");
    const edition = whole(row, "edition");
    tell(kernel, tx, { case: of, project, at, happened: "ordered", edition, by, effect: "unseal" });
  }
}

type Placed = { readonly entry: number; readonly publishedAt: Instant; readonly placed: "now" | "before" };

// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export const appendDocketEntry: typeof Contract.appendDocketEntry = (publication, ready) => {
  const kernel = Kernel.of(publication);
  const { act, delivered, facts, sizes, removals } = readyEntryOf(kernel, ready);
  if (delivered === null || facts === null)
    throw new Error("publication: an entry is ready with nobody delivering it, or nothing said of it");
  const { entry, project, key } = act;
  const { case: of, body } = entry;
  let detail: RefusalDetail = {};
  const done = kernel.write(keyAsActor(key), (tx): Outcome<Placed, EntryRefusal> => {
    const { judged, effects } = judgeEntry(kernel, act, facts);
    if (judged === "held") {
      const row = kernel.one(sql`SELECT published_at FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry.entry}`);
      if (row === null) throw new Error("publication: an entry it answers for is not held");
      return accept({ entry: entry.entry, publishedAt: text(row, "published_at") as Instant, placed: "before" });
    }
    if (judged !== "clear") {
      const { ok: _, code, ...rest } = judged;
      detail = rest;
      return refuse(code);
    }
    const gone = removedSince(
      kernel,
      act.owed.map((one) => one.sha256),
      removals,
    );
    if (gone !== null) {
      detail = { file: gone };
      return refuse("file_being_destroyed");
    }
    const at = kernel.now();
    const signature = written(act.signature);
    putText(kernel, tx, act.text);
    putText(kernel, tx, signature);
    keepKey(tx, key);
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
      published_at: at,
      delivered,
      captured_named: captured?.sha256 ?? null,
      captured_sha256: captured === null ? null : fileOf(captured),
      captured_bytes: captured?.carried === true ? (sizes.get(fileOf(captured)) ?? null) : null,
      captured_document: facts.brings,
    });
    for (const cause of facts.unlawful) add(tx, UNLAWFUL, { case_id: of, entry: entry.entry, cause });
    keepWords(tx, wordsOfEntry(entry), { case: of, entry: entry.entry });
    if (body.kind === "withdrawal" || body.kind === "deletion")
      for (const edition of editionsConcerned(entry.edition)) {
        add(tx, STAMPS, {
          case_id: of,
          edition,
          by_case: of,
          by_entry: entry.entry,
          stamp: body.kind === "withdrawal" ? "withdrawn" : "deleted",
          places: "[]",
          at,
        });
        // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
        if (body.kind === "deletion") forgetText(tx, { case: of, edition });
      }
    tell(kernel, tx, { case: of, project, at, happened: "entry_placed", entry: entry.entry, kind: body.kind });
    if (body.kind === "withdrawal" || body.kind === "deletion")
      for (const edition of editionsConcerned(entry.edition)) {
        const happened = body.kind === "withdrawal" ? "withdrawn" : "deleted";
        tell(kernel, tx, { case: of, project, at, happened, edition, entry: entry.entry });
      }
    if (body.kind === "court_order") {
      const { order } = body;
      if (order.effect === "unseal") endParts(kernel, tx, act, order.order, effects, at);
      else holdParts(kernel, tx, act, order, effects, at);
    }
    return accept({ entry: entry.entry, publishedAt: at, placed: "now" });
  });
  return done.ok ? done : refuse(done.code, detail);
};

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const foreseeEntry: typeof Contract.foreseeEntry = (publication, entry, signer, given) => {
  const kernel = Kernel.of(publication);
  const signed = writeDocketEntry(entry);
  const read = readDocketEntry(signed);
  if (!read.ok) return read;
  if (kernel.start.team() !== entry.team) return refuse("team_differs");
  const { case: of } = entry;
  const project = projectOf(kernel, of);
  if (project === null) return refuse("case_unknown");
  const act = { entry, text: { sha256: sha256(signed) }, project, signer };
  const { judged, effects } = judgeEntry(kernel, act, fittingFacts(entry, given));
  if (typeof judged === "object") return judged;
  const { body } = entry;
  const { kind } = body;
  const isStamping = kind === "withdrawal" || kind === "deletion" || kind === "court_order";
  const stamps = isStamping ? editionsConcerned(entry.edition).map((edition) => ({ case: of, edition })) : [];
  const reached = new Map(
    effects.reached.map(inEdition).flatMap((ref) => (ref === null ? [] : [[canonicalJson(ref), ref]])),
  );
  const entries = new Map(
    effects.reached.flatMap((one) =>
      one.reached === "entry" ? [[canonicalJson([one.case, one.entry]), { case: one.case, entry: one.entry }]] : [],
    ),
  );
  const parts =
    judged === "clear" && body.kind === "court_order" && body.order.effect !== "unseal" ? body.order.parts : [];
  return accept({
    stamps,
    reaches: [...reached.values()],
    entries: [...entries.values()],
    otherForms: otherFormsOf(kernel, of, parts),
  });
};

// ---- reading it ----

export const nextDocketEntry: typeof Contract.nextDocketEntry = (publication, of) => {
  const kernel = Kernel.of(publication);
  const newestEdition = newestOf(kernel, of);
  if (newestEdition === null) return refuse("case_unknown");
  const { entry, sha256: previous } = lastEntry(kernel, of);
  return accept({ entry: entry + 1, previous, newestEdition });
};

/** An entry as anyone may see it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function shown(kernel: Kernel, of: Id<"CASE">, row: Row): PublishedEntry {
  const entry = whole(row, "entry");
  const digest = text(row, "text_sha256") as Sha256Hex;
  const taken = kernel.one(
    sql`SELECT entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'take_back' AND target = ${entry} LIMIT 1`,
  );
  const copy = copyDeletedBy(kernel, of, entry);
  const withheld = entryWithheldBy(kernel, of, entry);
  const signed = withheld === null ? textOf(kernel, digest) : "";
  return {
    entry,
    date: text(row, "date"),
    kind: text(row, "kind") as PublishedEntry["kind"],
    sha256: digest,
    key: text(row, "signing_key") as SshPublicKey,
    publishedAt: text(row, "published_at") as Instant,
    delivered: text(row, "delivered") as Contract.Delivered,
    takenBack: taken === null ? null : { by: whole(taken, "entry"), date: text(taken, "date") },
    copyDeleted: copy === null ? null : { by: copy.entry, date: copy.date },
    says:
      withheld === null
        ? { text: signed, entry: JSON.parse(signed) as DocketEntry, signature: textOf(kernel, text(row, "signature")) }
        : { withheld },
  };
}

export const docketEntryAt: typeof Contract.docketEntryAt = (publication, of, entry) => {
  const kernel = Kernel.of(publication);
  if (newestOf(kernel, of) === null) return refuse("case_unknown");
  const row = kernel.one(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  return row === null ? refuse("entry_unknown") : accept(shown(kernel, of, row));
};

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const docketOf: typeof Contract.docketOf = (publication, of, after, limit) => {
  const kernel = Kernel.of(publication);
  if (newestOf(kernel, of) === null) return refuse("case_unknown");
  const { items, next } = page({ of: "docketOf", case: of }, after, limit, (from, most) =>
    kernel
      .rows(
        sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry > ${typeof from === "number" ? from : 0} ORDER BY entry LIMIT ${most}`,
      )
      .map((row) => ({ place: whole(row, "entry"), item: row })),
  );
  return accept({ items: items.map((row) => shown(kernel, of, row)), next });
};
