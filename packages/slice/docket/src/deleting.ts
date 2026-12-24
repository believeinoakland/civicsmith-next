// Deleting for cause, and what an owner is told before it.
import { arrivalsOf, heldDocuments, holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
  type DocketEntry,
  destroyedAt,
  type EntryBody,
  editionAsSigned,
  type FilePlace,
  placesCarrying,
  type Withholding,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { fingerprintsNamed } from "./forms.ts";
import { type Around, placeDeletion } from "./placing.ts";
import { editionOfEntry, newestDay, prepare } from "./prepare.ts";
import {
  type CaseHeld,
  caseOf,
  dayOf,
  editionAt,
  entriesOf,
  entryAt,
  fileCarried,
  referred,
  shownFacts,
  textsIn,
} from "./record.ts";
import { underHoldIn } from "./removing.ts";
import { addTo, keep, maybe, ownerRefused, type Run, runIn, type State } from "./state.ts";
import { filesPublished, placesHolding, removalOf, stillIn } from "./still.ts";
import { DELETED_DONE, KEPT, PLACED } from "./tables.ts";
import { accept, digestOf, must, refuse } from "./values.ts";

// ---- what is to go ----

type Target = {
  readonly edition: number;
  /** What it carries, each by its path in the case file; the copy of an entry has none. */
  readonly files: readonly {
    readonly entry: CaseFileEntry | null;
    readonly path: string;
    readonly sha256: Sha256Hex;
  }[];
  /** The files made of these: the manifest, the page that holds the whole and the archives. */
  readonly madeOfThem: readonly Sha256Hex[];
  /** The document an entry's copy is of. */
  readonly document: Id<string> | null;
};
function targetOf(
  state: State,
  of: CaseHeld,
  what: C.DeletedWhat,
): Outcome<Target, "edition_unknown" | "entry_unknown" | C.AlreadyDeleted | C.NothingCarried> {
  if ("edition" in what) {
    const { edition } = what;
    const found = of.editions.find((one) => one.edition === edition);
    if (found === undefined) return refuse("edition_unknown");
    if (found.standing.deletedBy !== null) return refuse("already_deleted");
    const { manifest, sha256, completeEdition, archives } = must(
      caseFileOf(state.given.publication, { case: of.case, edition }),
      "the case file of an edition",
    );
    const files = manifest.files.map((file) => ({ ...file, entry: readCaseFilePath(file.path) }));
    const parts = archives.state === "written" ? archives.parts.map((part) => part.sha256) : [];
    return accept({ edition, files, madeOfThem: [sha256, completeEdition, ...parts], document: null });
  }
  const { copyOf } = what;
  const entry = entryAt(state, of.case, copyOf);
  const edition = editionOfEntry(state, of, copyOf);
  if (entry === null || edition === null) return refuse("entry_unknown");
  if (entry.copyDeleted !== null) return refuse("already_deleted");
  const [row] = state.rows(
    sql`SELECT document, carried FROM ${PLACED} WHERE case_id = ${of.case} AND entry = ${copyOf}`,
  );
  // Where an order withholds the entry, the docket's own row alone knows what it carries.
  const sha256 = "entry" in entry.says ? carriedBy(entry.says.entry) : (maybe(row?.carried) as Sha256Hex | null);
  if (sha256 === null) return refuse("nothing_carried");
  const document = maybe(row?.document) as Id<string> | null;
  return accept({ edition, files: [{ entry: null, path: "", sha256 }], madeOfThem: [], document });
}
function carriedBy({ body }: DocketEntry): Sha256Hex | null {
  const captured = "captured" in body ? body.captured : null;
  return fileCarried(captured);
}

/** What a deletion's entry says, for `prepare`, its ground judged; what it refers to; and the digests given as unlawful,
 *  which no entry says. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function deletionBody(
  state: State,
  _ctx: CallContext,
  { case: at, what, ground, reason: written }: C.DeletionAsked,
): Outcome<
  {
    readonly edition: number;
    readonly body: Extract<EntryBody, { kind: "deletion" | "copy_deletion" }>;
    readonly wrote: readonly string[];
    readonly refers: Readonly<Record<string, unknown>>;
    readonly cause: readonly string[] | null;
  },
  C.PrepareRefused
> {
  const reason = state.words(written, "reason");
  if (reason === null) return refuse("text_malformed");
  const of = caseOf(state, at);
  if (of === null) return refuse("case_unknown");
  const target = targetOf(state, of, what);
  if (!target.ok) return target;
  const { edition, files } = target.value;
  let order: { readonly case: Id<"CASE">; readonly entry: number } | null = null;
  if ("courtOrder" in ground) {
    order = { case: ground.courtOrder.case as Id<"CASE">, entry: ground.courtOrder.entry };
    // Whether it stands and requires this is the published record's to judge, as it foresees the entry.
    if (entryAt(state, order.case, order.entry)?.kind !== "court_order") return refuse("order_not_fitting");
  } else if (!ground.unlawful.every((digest) => files.some(({ sha256 }) => sha256 === digest)))
    return refuse("nothing_carried");
  const said = {
    shelf: "listed",
    ground: order === null ? ({ is: "unlawful_to_hold" } as const) : ({ is: "court_order", order } as const),
    reason,
  } as const;
  return accept({
    edition,
    body: "edition" in what ? { kind: "deletion", ...said } : { kind: "copy_deletion", entry: what.copyOf, ...said },
    wrote: [reason],
    refers: { ground: order, ...("copyOf" in what ? { copyOf: what.copyOf } : {}) },
    cause: "unlawful" in ground ? ground.unlawful : null,
  });
}

// ---- what an owner is told ----

/** The parts whose deletion the order that is the ground requires, as they are withheld from this edition now. */
function ordered(state: State, of: CaseHeld, edition: number, ground: C.DeletionGround): readonly Withholding[] {
  if (!("courtOrder" in ground)) return [];
  const { case: at, entry } = ground.courtOrder;
  return editionAt(state, { case: of.case, edition }).standing.withheld.filter(
    ({ by, effect }) => effect === "delete" && by.case === at && by.entry === entry,
  );
}
/** The files given as unlawful, or that the order requires deleted by themselves. */
function causesOf(
  state: State,
  { files }: Target,
  { what, ground }: C.DeletionAsked,
  parts: readonly Withholding[],
): ReadonlySet<Sha256Hex> {
  if ("unlawful" in ground) return new Set(ground.unlawful as readonly string[] as readonly Sha256Hex[]);
  if ("copyOf" in what) return new Set(files.map(({ sha256 }) => sha256));
  const { case: at } = ground.courtOrder;
  const named = parts.flatMap(({ part }) => {
    if (part.part === "material") {
      const names = fingerprintsNamed(state, part.material);
      return files.filter(({ entry }) => entry !== null && "material" in entry && names.includes(entry.material));
    }
    if (part.part !== "file") return [];
    const { edition, path } = part;
    const its = caseFileOf(state.given.publication, { case: at as Id<"CASE">, edition });
    const digest = its.ok ? its.value.manifest.files.find((file) => file.path === path)?.sha256 : undefined;
    // The edition the order names may be deleted since; the path of a document's file or a calculation's is its own.
    const entry = readCaseFilePath(path);
    const isAnywhere = entry !== null && ("material" in entry || "sha256" in entry);
    return files.filter((file) => file.sha256 === digest || (isAnywhere && file.path === path));
  });
  return new Set(named.map(({ sha256 }) => sha256));
}

const tells = (value: unknown, ids: ReadonlySet<string>): boolean =>
  typeof value === "string"
    ? ids.has(value)
    : typeof value === "object" && value !== null && Object.values(value).some((one) => tells(one, ids));

/** What a later edition could restore of one that goes, and the documents of the record that what may not come back is
 *  of. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
function restorable(
  state: State,
  signed: CaseDocument,
  { edition, files }: Target,
  causes: ReadonlySet<Sha256Hex>,
  parts: readonly Withholding[],
): { readonly whole: NonNullable<C.DeletionTold["whole"]>; readonly documents: readonly Id<string>[] } {
  const gone = files.filter(({ sha256 }) => causes.has(sha256)).flatMap(({ entry }) => entry ?? []);
  /** Whether the order names a field in one item of a list, or the list. */
  const isOrdered = (list: string, i: number) =>
    parts.some(({ at }) => at !== null && (at === list || at.startsWith(`${list}[${i}]`)));
  const named = parts.flatMap(({ part }) => (part.part === "material" ? fingerprintsNamed(state, part.material) : []));
  const isFileGone = (material: Sha256Hex) =>
    gone.some((entry) => "material" in entry && entry.material === material) || named.includes(material);
  const documents = signed.materials.filter(({ sha256 }) => isFileGone(sha256)).map(({ document }) => document);

  const isWhole = parts.some(
    ({ part, at }) =>
      at === null &&
      (part.part === "edition" || (part.part === "file" && readCaseFilePath(part.path)?.is === "case_document")),
  );
  if (isWhole) return { whole: { edition, materials: [], findings: [] }, documents };

  const lost = signed.materials.filter(({ sha256 }, i) => isFileGone(sha256) || isOrdered("materials", i));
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
  throw new TypeError("docket: the ground of a deletion is no order");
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
  const causes = causesOf(state, target, asked, parts);
  const signed = isEdition
    ? must(editionAsSigned(publication, { case: of.case, edition: what.edition }), "an edition that is held").document
    : null;
  const back = signed === null ? null : restorable(state, signed, target, causes, parts);
  const documents = holding(state, causes, back?.documents ?? (target.document === null ? [] : [target.document]));
  const files = new Set([...target.files.map(({ sha256 }) => sha256), ...target.madeOfThem]);
  // Another copy of the same document, as of a photo marked anew, is another file.
  const others = new Set(documents.flatMap((one) => filesPublished(state, one)).filter((file) => !files.has(file)));
  const elsewhere = (some: ReadonlySet<Sha256Hex>) =>
    placesCarrying(publication, [...some]).map(({ file, at }) => ({
      file,
      at: at.filter((place) => !isOf(place, of, what)),
      cause: causes.has(file) || others.has(file),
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
        if (kept === null) throw new TypeError(`docket: nothing was kept of the deletion ${placing}`);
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
