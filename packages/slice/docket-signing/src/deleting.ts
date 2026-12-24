// Deleting for cause, and what an owner is told before it.
import { arrivalsOf, heldDocuments, holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, askHold, sql } from "@civicsmith/kernel-store";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseFileEntry,
  orderedWords,
  readCaseFilePath,
} from "@civicsmith/slice-case-document";
import {
  armCaseFiles,
  caseFileOf,
  destroyedAt,
  editionAsSigned,
  type FilePlace,
  orderOver,
  placesCarrying,
  type Withholding,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Target, targetOf } from "./ground.ts";
import { namedBy } from "./order.ts";
import { type Around, placeDeletion } from "./placing.ts";
import { newestDay, prepare } from "./prepare.ts";
import {
  type CaseHeld,
  caseOf,
  dayOf,
  editionAt,
  entriesOf,
  entryAt,
  referred,
  shownFacts,
  textsIn,
} from "./record.ts";
import { addTo, keep, maybe, ownerRefused, type Run, runIn, type State, underHoldIn } from "./state.ts";
import { filesPublished, placesHolding, removalOf, stillIn } from "./still.ts";
import { DELETED_DONE, KEPT, PLACED } from "./tables.ts";
import { accept, digestOf, must, refuse } from "./values.ts";

// ---- what an owner is told ----

/** The parts whose deletion the order that is the ground requires, as they are withheld from this edition now. */
function ordered(state: State, of: CaseHeld, edition: number, ground: C.DeletionGround): readonly Withholding[] {
  if (!("courtOrder" in ground)) return [];
  const { case: at, entry } = ground.courtOrder;
  return editionAt(state, { case: of.case, edition }).standing.withheld.filter(
    ({ by, effect }) => effect === "delete" && by.case === at && by.entry === entry,
  );
}
/** The documents of an edition that an order names, whichever fingerprint it gives. `slice/publication` says which order
 *  stands over a document and not all of them, so what stands under the order's own parts is asked beside it. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function documentsOrdered(state: State, signed: CaseDocument, ground: C.DeletionGround, parts: readonly Withholding[]) {
  if (!("courtOrder" in ground)) return new Set<string>();
  const { case: at, entry } = ground.courtOrder;
  const named = new Set<string>(parts.flatMap(({ part }) => [...namedBy(state, at as Id<"CASE">, part)]));
  const isNamed = ({ document }: Material) => {
    const over = named.has(document) ? null : orderOver(state.given.publication, document);
    return named.has(document) || (over?.case === at && over.entry === entry);
  };
  return new Set<string>(signed.materials.filter(isNamed).map(({ document }) => document));
}
/** The files given as unlawful, or that the order requires deleted by themselves. */
function causesOf(
  state: State,
  { files }: Target,
  { what, ground }: C.DeletionAsked,
  parts: readonly Withholding[],
  fingerprints: ReadonlySet<string>,
): ReadonlySet<Sha256Hex> {
  if ("unlawful" in ground) return new Set(ground.unlawful as readonly string[] as readonly Sha256Hex[]);
  if ("copyOf" in what) return new Set(files.map(({ sha256 }) => sha256));
  const { case: at } = ground.courtOrder;
  const ofDocuments = files.filter(
    ({ entry }) => entry !== null && "material" in entry && HOLDS.has(entry.is) && fingerprints.has(entry.material),
  );
  const named = parts.flatMap(({ part }) => {
    if (part.part !== "file") return [];
    const { edition, path } = part;
    const its = caseFileOf(state.given.publication, { case: at as Id<"CASE">, edition });
    const digest = its.ok ? its.value.manifest.files.find((file) => file.path === path)?.sha256 : undefined;
    // The edition the order names may be deleted since; the path of a document's file or a calculation's is its own.
    const entry = readCaseFilePath(path);
    const isAnywhere = entry !== null && ("material" in entry || "sha256" in entry);
    return files.filter((file) => file.sha256 === digest || (isAnywhere && file.path === path));
  });
  return new Set([...ofDocuments, ...named].map(({ sha256 }) => sha256));
}
/** What of a document's files holds the document itself. */
const HOLDS: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);

type Material = CaseDocument["materials"][number];
const tells = (value: unknown, ids: ReadonlySet<string>): boolean =>
  typeof value === "string"
    ? ids.has(value)
    : typeof value === "object" && value !== null && Object.values(value).some((one) => tells(one, ids));

/** What a later edition could restore of one that goes, and the documents of the record that what may not come back is
 *  of. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
function restorable(
  signed: CaseDocument,
  { edition, files }: Target,
  causes: ReadonlySet<Sha256Hex>,
  parts: readonly Withholding[],
  named: ReadonlySet<string>,
): { readonly whole: NonNullable<C.DeletionTold["whole"]>; readonly documents: readonly Id<string>[] } {
  const gone = files.filter(({ sha256 }) => causes.has(sha256)).flatMap(({ entry }) => entry ?? []);
  /** Whether the order names a field in one item of a list, or the list. */
  const isOrdered = (list: string, i: number) =>
    parts.some(({ at }) => at !== null && (at === list || at.startsWith(`${list}[${i}]`)));
  const isDocumentGone = ({ sha256, document }: Material) =>
    named.has(document) || gone.some((entry) => "material" in entry && entry.material === sha256);
  const documents = signed.materials.filter(isDocumentGone).map(({ document }) => document);

  const isWhole = parts.some(
    ({ part, at }) =>
      at === null &&
      (part.part === "edition" || (part.part === "file" && readCaseFilePath(part.path)?.is === "case_document")),
  );
  if (isWhole) return { whole: { edition, materials: [], findings: [] }, documents };

  const lost = signed.materials.filter((one, i) => isDocumentGone(one) || isOrdered("materials", i));
  // A finding or a calculation names whatever it rests on, so each that is touched is looked for in the others in turn.
  const ids = new Set<string>([...causes, ...lost.flatMap(({ sha256, document }) => [sha256, document])]);
  const isAllGone = gone.some(({ is }) => is === "case_document" || is === "complete_edition");
  for (let before = -1; before < ids.size; ) {
    before = ids.size;
    signed.calculations.forEach((one, i) => {
      if (isOrdered("calculations", i) || tells(one, ids)) ids.add(one.calculation);
    });
    signed.chain.forEach(({ key, inquiry, legs }, i) => {
      const isTextGone = gone.some((entry) => "finding" in entry && entry.finding === key);
      const place = signed.findings.findIndex((one) => one.key === key);
      const isOwnOrdered = isOrdered("chain", i) || (place !== -1 && isOrdered("findings", place));
      if (isAllGone || isTextGone || isOwnOrdered || tells(legs, ids)) ids.add(inquiry);
    });
  }
  const materials = signed.materials.filter((one) => !lost.includes(one)).map(({ sha256 }) => sha256);
  const findings = signed.findings.map(({ key }) => {
    const { inquiry } = signed.chain.find((one) => one.key === key) as CaseDocument["chain"][number];
    return { inquiry, touched: ids.has(inquiry) };
  });
  return { whole: { edition, materials, findings }, documents };
}

/** The documents that hold one of these files in the team's record, with those given, and every original that one of them
 *  is a redacted copy of. It applies no sight. */
function holding(state: State, causes: ReadonlySet<Sha256Hex>, given: readonly Id<string>[]): readonly InformationId[] {
  const { capturing } = state.given;
  const all = new Set([...causes].flatMap((file) => holdersOf(capturing, file).map(({ document }) => document)));
  for (const document of given) all.add(document as InformationId);
  // A set gives what is added to it while it is walked.
  for (const document of all)
    for (const { came, from } of arrivalsOf(capturing, document))
      if (came === "redacted" && from !== null) all.add(from);
  return [...all];
}

/** The later editions and the entries of the case that say again, as they are shown now, the title, a claim or a sentence
 *  of what changed. */
function quotedIn(state: State, of: CaseHeld, edition: number, signed: CaseDocument): C.DeletionTold["quotedIn"] {
  const said = new Set([
    signed.title,
    ...signed.chain.map(({ claim }) => claim),
    ...signed.statements.what_changed.map((sentence) => sentence.text),
  ]);
  const says = (shown: unknown) => [...textsIn(shown)].some((words) => said.has(words));
  return {
    editions: of.editions
      .map((one) => one.edition)
      .filter((later) => later > edition && says(shownFacts(state, { case: of.case, edition: later }))),
    entries: [...entriesOf(state, of.case)]
      .filter((entry) => "entry" in entry.says && says(entry.says.entry.body))
      .map(({ entry }) => entry),
  };
}

/** What the order named says of itself; in the format's own words where another order withholds that. */
function orderTold(state: State, ground: C.DeletionGround): C.DeletionTold["order"] {
  if (!("courtOrder" in ground)) return null;
  const { case: at, entry } = ground.courtOrder;
  const says = entryAt(state, at as Id<"CASE">, entry)?.says;
  if (says !== undefined && "entry" in says) {
    const { body } = says.entry;
    if (body.kind === "court_order") return { requires: body.order, says: body.says };
  } else if (says !== undefined) {
    type Requires = NonNullable<C.DeletionTold["order"]>["requires"];
    const requires = referred(state, at as Id<"CASE">, entry).order as Requires;
    return { requires, says: orderedWords(says.withheld, CASE_FORMAT) };
  }
  throw new TypeError("docket signing: the ground of a deletion is no order");
}

const isOf = (place: FilePlace, of: CaseHeld, what: C.DeletedWhat): boolean =>
  "edition" in what
    ? "at" in place && place.at.case === of.case && place.at.edition === what.edition
    : "docket" in place &&
      place.as === "captured_copy" &&
      place.docket.case === of.case &&
      place.docket.entry === what.copyOf;

/** All that a deletion does as things stand. `documents` are those that hold what is its cause, whoever may see them. */
function foretold(state: State, of: CaseHeld, target: Target, asked: C.DeletionAsked, underHold: boolean | null) {
  const { what, ground } = asked;
  const { publication } = state.given;
  const isEdition = "edition" in what;
  const parts = isEdition ? ordered(state, of, what.edition, ground) : [];
  const signed = isEdition
    ? must(editionAsSigned(publication, { case: of.case, edition: what.edition }), "an edition that is held").document
    : null;
  const named = signed === null ? new Set<string>() : documentsOrdered(state, signed, ground, parts);
  const stated = (signed?.materials ?? []).filter(({ document }) => named.has(document));
  const causes = causesOf(state, target, asked, parts, new Set(stated.map(({ sha256 }) => sha256)));
  const back = signed === null ? null : restorable(signed, target, causes, parts, named);
  const documents = holding(state, causes, back?.documents ?? (target.document === null ? [] : [target.document]));
  const files = new Set([...target.files.map(({ sha256 }) => sha256), ...target.madeOfThem]);
  // Another copy of the same document, as of a photo marked anew, may be another file.
  const ofThem = new Set(documents.flatMap((one) => filesPublished(state, one)));
  const others = new Set([...ofThem].filter((file) => !files.has(file)));
  const elsewhere = (some: ReadonlySet<Sha256Hex>) =>
    placesCarrying(publication, [...some]).map(({ file, at }) => ({
      file,
      at: at.filter((place) => !isOf(place, of, what)),
      cause: causes.has(file) || ofThem.has(file),
    }));
  const carried = elsewhere(files);
  return {
    told: {
      order: orderTold(state, ground),
      whole: back?.whole ?? null,
      goes: carried.filter(({ at }) => at.length === 0).length,
      stays: [...carried, ...elsewhere(others)].filter(({ at }) => at.length > 0),
      underHold,
      quotedIn: signed === null ? { editions: [], entries: [] } : quotedIn(state, of, target.edition, signed),
    },
    causes: [...causes],
    documents,
  };
}

const DIGEST = 64;
/** Two digests: of what the deletion does, which is judged once more in the turn that commits it, whoever's that is; and
 *  of the documents its owner was told of, which are judged in their own call. */
const seenOf = ({ case: at, what, ground }: C.DeletionAsked, told: object, held: readonly Id<string>[]) =>
  `${digestOf({ at, what, ground, told })}${digestOf(held)}` as C.DeletionSeen;

const toldOf = (state: State, ctx: CallContext, asked: C.DeletionAsked) =>
  askHold(state.given.store, { form: "whole" }, (hold) => {
    const of = caseOf(state, asked.case);
    if (of === null) return refuse("case_unknown");
    const refused = ownerRefused(state, ctx, of.project);
    if (refused !== null) return refuse(refused);
    const target = targetOf(state, of, asked.what);
    if (!target.ok) return target;
    const { told, documents } = foretold(state, of, target.value, asked, hold.stands);
    const held: InformationId[] = [];
    for (let from = 0; from < documents.length; from += 200)
      for (const one of heldDocuments(state.given.capturing, ctx, documents.slice(from, from + 200)))
        if (one !== null) held.push(one.document);
    held.sort();
    return accept({ ...told, held, elsewhere: true, host: true, seen: seenOf(asked, told, held) } as const);
  });

export const beforeDeletionRun: Run<typeof C.beforeDeletion> = async (state, ctx, asked) => {
  const prepared = await prepare(state, ctx, asked, newestDay(state));
  return prepared.ok ? toldOf(state, ctx, asked) : prepared;
};

// ---- the act ----

export const deleteForCauseRun: Run<typeof C.deleteForCause> = async (state, ctx, { asked, text, signature, seen }) => {
  // What is refused here is refused by the placing too, or was done already and is answered by it.
  const prepared = await prepare(state, ctx, asked, newestDay(state));
  const now = prepared.ok ? await toldOf(state, ctx, asked) : prepared;
  if (now.ok && now.value.seen !== seen) return refuse("deletion_moved");
  return placeDeletion(state, ctx, { asked, text, signature }, seen);
};

/** What can be known of a deletion only until its entry is public, kept from before that until its row is written. */
type Meanwhile = {
  readonly causes: readonly Sha256Hex[];
  readonly documents: readonly InformationId[];
  readonly goes: number;
};
/** What goes around the commit of a deletion, whichever run makes it, the call that signed it or the consumer: what the
 *  owner was told is judged again, the hold is asked, what is kept of the deletion lands with its row, and what it removes
 *  is armed to be destroyed after. Where it answers `deletion_moved` nothing was committed; it never does of one that is
 *  in public already. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const aroundDeletion =
  (state: State, signer: Actor, asked: C.DeletionAsked, seen: string): Around =>
  async (commit) => {
    const { store, publication } = state.given;
    const name = `deletion ${digestOf([asked.case, asked.what])}`;
    const removal = removalOf(state, name);
    const done = await askHold(store, { form: "whole" }, (hold) => {
      const of = caseOf(state, asked.case);
      const target = of === null ? refuse("case_unknown") : targetOf(state, of, asked.what);
      if (of !== null && target.ok) {
        const { told, causes, documents } = foretold(state, of, target.value, asked, hold.stands);
        if (seenOf(asked, told, []).slice(0, DIGEST) !== seen.slice(0, DIGEST)) return refuse("deletion_moved");
        const meanwhile: Meanwhile = { causes, documents, goes: told.goes };
        state.transact(null, (tx) => accept(keep(tx, name, JSON.stringify(meanwhile))));
      }
      const answer = commit((tx, placing) => {
        const kept = state.kept(name);
        if (kept === null) throw new TypeError(`docket signing: nothing was kept of the deletion ${placing}`);
        const { causes, documents, goes }: Meanwhile = JSON.parse(kept);
        const at = state.instant();
        const ground = "unlawful" in asked.ground ? "unlawful_to_hold" : "court_order";
        const files = new Set([...causes, ...documents.flatMap((one) => filesPublished(state, one))]);
        const places = placesHolding(state, [...files]);
        stillIn(state, tx, { places, documents }, { removal, ground, day: dayOf(state, at) });
        if (goes === 0) addTo(tx, DELETED_DONE, { placing, at });
        underHoldIn(state, tx, { placing }, ground, signer, hold);
      });
      state.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`)));
      return answer;
    });
    await armCaseFiles(publication);
    return done;
  };

/** When the last of what a deletion removes was gone, `null` while something is left. */
export function destroyed(
  state: State,
  { case: at, entry }: { readonly case: Id<"CASE">; readonly entry: number },
): Instant | null {
  // Where all that it carried stands elsewhere, there was nothing to remove.
  const [row] = state.rows(
    sql`SELECT d.at FROM ${DELETED_DONE} d JOIN ${PLACED} p ON p.placing = d.placing WHERE p.case_id = ${at} AND p.entry = ${entry}`,
  );
  return destroyedAt(state.given.publication, { case: at, entry }) ?? (maybe(row?.at) as Instant | null);
}
