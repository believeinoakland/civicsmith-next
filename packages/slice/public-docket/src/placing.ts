// An entry on its way in: cleared, foreseen, found ready, and placed by the commit that does everything it does.
import { type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type {
  DeletionPlaced,
  DocketEntry,
  EditionRef,
  EntryMove,
  EntryRefusal,
  RefusalDetail,
  Stamp,
  StoredFileAsked,
} from "../contract.ts";
import { Crossing, type EntryAct } from "./crossing.ts";
import { formsGoing, keepBytes } from "./documents.ts";
import { fileOf, readDocketEntry, writeDocketEntry } from "./entry-format.ts";
import { documentStated, type Effects, fittingFacts, judgeEntry } from "./judge.ts";
import { add, Kernel, keyAsActor, text } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { ENTRIES, KEYS, STAMPS } from "./tables.ts";
import { putText, written } from "./texts.ts";
import { keyAccepted, projectOfEntry } from "./verify.ts";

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
    // A size that isn't the file's would stand in public under an owner's signature.
    const captured = "captured" in act.entry.body ? act.entry.body.captured : null;
    const stated = captured !== null && "bytes" in captured ? captured.bytes : undefined;
    if (stated !== undefined && stated !== asked.value.bytes) return refuse("file_not_carried", { file: act.file });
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
    default:
      return null;
  }
}

const putStamp = (
  tx: Transaction,
  { case: of, edition }: EditionRef,
  entry: number,
  stamp: Stamp["is"],
  at: Instant,
  material: Sha256Hex | "" = "",
): void => add(tx, STAMPS, { case_id: of, edition, entry, stamp, material, at });

/** What a deletion takes, for the published editions to carry out. */
function deletionOf(
  kernel: Kernel,
  { entry: { case: of, entry, body }, key }: EntryAct,
  { from }: Effects,
): DeletionPlaced | null {
  if (body.kind !== "document_deletion" && body.kind !== "copy_deletion") return null;
  const placed = { by: { case: of, entry }, ground: body.ground, key };
  if (body.kind === "document_deletion") return { ...placed, deletes: "document", from };
  const target = kernel.one(
    sql`SELECT captured_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${body.entry}`,
  );
  if (target === null) throw new Error("public-docket: an entry whose copy is deleted is not held");
  const file = text(target, "captured_sha256") as Sha256Hex;
  return { ...placed, deletes: "copy", entry: { case: of, entry: body.entry }, file };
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
    const moves: EntryMove[] = [{ case: of, at, happened: "entry_placed", entry: entry.entry, kind: body.kind }];
    if (body.kind === "withdrawal")
      for (const edition of effects.concerned) {
        putStamp(tx, { case: of, edition }, entry.entry, "withdrawn", at);
        moves.push({ case: of, at, happened: "withdrawn", edition, entry: entry.entry });
      }
    if (body.kind === "document_deletion") {
      for (const { at: ref, material } of effects.from)
        putStamp(tx, ref, entry.entry, "document_deleted", at, material);
      for (const edition of new Set(effects.from.map((one) => one.at.edition)))
        moves.push({ case: of, at, happened: "document_deleted", edition, entry: entry.entry });
    }
    // canon:rmtktn — The consequences of a change are written before the record of the change
    kernel.editions.written(tx, moves, deletionOf(kernel, act, effects));
    return accept({ entry: entry.entry, publishedAt: at, placed: "now" });
  });
  return done.ok ? done : refuse(done.code, detail);
};

// ---- foreseeing it ----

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
  const editions = body.kind === "withdrawal" ? effects.concerned : new Set(effects.from.map((one) => one.at.edition));
  return accept({
    stamps: [...editions].map((edition) => ({ case: of, edition })),
    otherForms: body.kind === "document_deletion" ? formsGoing(effects.from, body.material) : [],
  });
};
