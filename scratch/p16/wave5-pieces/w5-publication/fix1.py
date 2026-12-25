import sys
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: print('!!',p,n,repr(a[:90])); continue
        s=s.replace(a,b)
    open(p,'w').write(s)
D='packages/slice/public-docket/src/'
P='packages/slice/publication/src/'
sub(D+'documents.ts',[
('''/** Whether a document is among them, by its id or by one of the digests it is told by. */
const isAlike = ({ documents, digests }: Alike, document: DocumentId, ...by: readonly (Sha256Hex | null)[]): boolean =>
  documents.has(document) || by.some((one) => one !== null && digests.has(one));
''','''const holds = ({ digests, archives }: Alike, digest: Sha256Hex): boolean => digests.has(digest) || archives.has(digest);

/** Whether a document is among them, by its id or by one of the digests it is told by, or is an archive that holds one. */
const isAlike = (named: Alike, document: DocumentId, ...by: readonly (Sha256Hex | null)[]): boolean =>
  named.documents.has(document) || by.some((one) => one !== null && holds(named, one));
'''),
('''/** What each document an act states is of, `null` where nothing is known of it. */
function bytesStated(
  kernel: Kernel,
  documents: ActBrings["documents"],
): readonly { readonly document: DocumentId; readonly material: Sha256Hex; readonly bytes: Sha256Hex | null }[] {
''','''/** A document as an act states it, and what it is of, `null` where nothing is known of it. */
type Stated = { readonly document: DocumentId; readonly material: Sha256Hex; readonly bytes: Sha256Hex | null };

export function bytesStated(kernel: Kernel, documents: ActBrings["documents"]): readonly Stated[] {
'''),
('''  return entry !== null && "material" in entry && OF_A_DOCUMENT.has(entry.is) ? entry.material : null;
}
''','''  return entry !== null && "material" in entry && OF_A_DOCUMENT.has(entry.is) ? entry.material : null;
}

/** The digest that a case file's path gives of the file at it, `null` for one that gives none. */
export function digestAt(path: string): Sha256Hex | null {
  const entry = readCaseFilePath(path);
  return entry !== null && "sha256" in entry ? entry.sha256 : null;
}
'''),
('''export function isNamedBy(
  kernel: Kernel,
  of: Id<"CASE">,
  part: OrderedPart,
  document: ActBrings["documents"][number],
): boolean {
  const named = documentsNamed(kernel, of, part);
  const [its] = bytesStated(kernel, [document]);
  return named !== null && its !== undefined && isAlike(named, its.document, its.bytes, its.material);
}
''','''export function isNamedBy(kernel: Kernel, of: Id<"CASE">, part: OrderedPart, its: Stated): boolean {
  const named = documentsNamed(kernel, of, part);
  return named !== null && isAlike(named, its.document, its.bytes, its.material);
}
'''),
('''/** Each part of an order that stands and names a document, the earliest first. */
''','''/** The same of one part of an order, by its place among the order's. */
type Ordered = Against & { readonly place: number; readonly effect: OrderEffect };

/** Each part of an order that stands and names a document, the earliest first. */
'''),
('function* ordered(kernel: Kernel): Generator<Against> {','export function* ordered(kernel: Kernel): Generator<Ordered> {'),
('SELECT h.order_case, h.order_entry, h.part FROM ${HOLDS} h WHERE NOT','SELECT h.order_case, h.order_entry, h.place, h.effect, h.part FROM ${HOLDS} h WHERE NOT'),
('''    if (named !== null) yield { by, named };
  }
}

/** Each deletion''','''    if (named !== null) yield { by, named, place: whole(row, "place"), effect: text(row, "effect") as OrderEffect };
  }
}

/** Each deletion'''),
('''    const stated = kernel.editions.documentsStated({ at, path: null });
''','''    const { editions } = kernel;
    const stated = editions.documentsStated({ at, path: null });
'''),
('''        stated.map((one) => one.material),
      ),
''','''        stated.flatMap(({ material }) => [material, ...editions.documentFiles(at, material)]),
      ),
'''),
('''const holds = ({ named }: Against, file: Sha256Hex): boolean => named.digests.has(file) || named.archives.has(file);

''',''),
('''    /** The order over a digest wherever it stands, or, of what its reach was found without, over what it is. */
    const orderOf = (digest: Sha256Hex, is: (one: Against) => boolean): OrderRef | null =>
      firstWithheld(kernel, "file", [digest])?.by ?? orders.find(is)?.by ?? null;
    const judge = (file: Sha256Hex, is: (one: Against) => boolean): void => {
      const order = orderOf(file, is);
      if (order !== null) bar("material_under_order", { file, order });
''','''    /** Judges what is told by some digests, the first as the act states it: by the order over one of them wherever it
     *  stands, or, of what its reach was found without, over what it is. */
    const judge = (told: readonly [Sha256Hex, ...Sha256Hex[]], is: (one: Against) => boolean): void => {
      const [file] = told;
      const order = firstWithheld(kernel, "file", told)?.by ?? orders.find(is)?.by;
      if (order !== undefined) bar("material_under_order", { file, order });
'''),
('for (const file of files) judge(file, (one) => holds(one, file));','for (const file of files) judge([file], ({ named }) => holds(named, file));'),
('''      judge(material, (one) => isAlike(one.named, document, bytes, material));
''','''      const told = bytes === null ? ([material] as const) : ([material, bytes] as const);
      judge(told, ({ named }) => isAlike(named, document, ...told));
'''),
('  OrderedPart,\n  OrderRef,\n','  OrderEffect,\n  OrderedPart,\n'),
])
sub(D+'reach.ts',[
('import { documentsNamed, entriesBringing, entryRef } from "./documents.ts";','import { digestAt, documentsNamed, entriesBringing, entryRef } from "./documents.ts";'),
('''// the editions. It is found once, as the order is placed.
''','''// the editions. It is found once, as the order is placed, but for the archives the record learns of later.
'''),
('''/** Finds what one part of an order reaches, or `null`''','''const keyOf = ({ case: of, edition }: EditionRef): string => `${of} ${edition}`;

/** Finds what withholding some files reaches: the files wherever they are, each entry that carries one, which has no part
 *  that could be left out, and each edition that does and was told of nothing else. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function reachOfFiles(
  kernel: Kernel,
  place: number,
  withheld: Iterable<Sha256Hex>,
  toldBefore: Iterable<EditionRef>,
): readonly Reached[] {
  const files = new Set(withheld);
  const told = new Set([...toldBefore].map(keyOf));
  const entries = [...inJson(files)].flatMap((json) =>
    kernel.rows(
      sql`SELECT case_id, entry, text_sha256 FROM ${ENTRIES} WHERE captured_bytes IS NOT NULL AND captured_sha256 IN (SELECT value FROM json_each(${json})) ORDER BY write_order`,
    ),
  );
  for (const row of entries) files.add(text(row, "text_sha256") as Sha256Hex);
  const carriers: Reached[] = [];
  for (const { file, at } of kernel.editions.carrying([...files]))
    for (const ref of at)
      if (!told.has(keyOf(ref))) {
        told.add(keyOf(ref));
        carriers.push({ place, namesFinding: false, reached: "file", in: ref, sha256: file });
      }
  return [
    ...entries.map((row) => entryReached(place, row)),
    ...[...files].map((sha256) => ({ place, namesFinding: false, reached: "file", in: null, sha256 }) as const),
    ...carriers,
  ];
}

const entryReached = (place: number, row: Row): Reached => {
  const { case: of, entry } = entryRef(row);
  return { place, namesFinding: false, reached: "entry", case: of, entry };
};

/** Finds what one part of an order reaches, or `null`'''),
('''    const { case: of, entry: number } = entryRef(row);
    reach({ place, namesFinding: false, reached: "entry", case: of, entry: number });
''','''    reach(entryReached(place, row));
'''),
('''  const { editions } = kernel;
  const found''','''  // The path of a file that is no document's own gives its digest, by which it is kept out where this copy lacks it.
  const digest = part.part === "file" ? digestAt(part.path) : null;
  if (digest !== null) files.add(digest);

  const { editions } = kernel;
  const found'''),
('''  const told = new Set<string>();
  const keyOf = ({ case: of, edition }: EditionRef): string => `${of} ${edition}`;
''','''  const told: EditionRef[] = [];
'''),
('    told.add(keyOf(at));\n  }\n  for (const digest of found.files) files.add(digest);','    told.push(at);\n  }\n  for (const file of found.files) files.add(file);'),
('  for (const digest of words) reach({ place, namesFinding: false, reached: "words", sha256: digest });','  for (const word of words) reach({ place, namesFinding: false, reached: "words", sha256: word });'),
('''  for (const digest of files) reach({ place, namesFinding: false, reached: "file", in: null, sha256: digest });
  for (const { file, at } of editions.carrying([...files]))
    for (const ref of at)
      if (!told.has(keyOf(ref))) {
        told.add(keyOf(ref));
        reach({ place, namesFinding: false, reached: "file", in: ref, sha256: file });
      }
''','''  for (const one of reachOfFiles(kernel, place, files, told)) reach(one);
'''),
('type { EditionReached, EditionRef, OrderedPart }','type { EditionReached, EditionRef, OrderedPart }'),
])
sub(D+'judge.ts',[
('import { barsAgainst, documentsNamed, isNamedBy }','import { barsAgainst, bytesStated, documentsNamed, isNamedBy }'),
('''  if (body.kind === "withdrawal" && through <= held) {
    // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
    const withdrawn = new Set(
      kernel
        .rows(sql`SELECT DISTINCT edition FROM ${STAMPS} WHERE case_id = ${of} AND stamp = 'withdrawn'`)
        .map((row) => row["edition"]),
    );
    if (concerned.every((edition) => withdrawn.has(edition))) return no("already_withdrawn");
  }
''','''  if (body.kind === "withdrawal" && isWithdrawn(kernel, of, entry.edition)) return no("already_withdrawn");
'''),
('''/** A file or a field of an edition the entry does not concern. */''','''/** Whether the withdrawals held here name already every edition that another would. It is read from what they say, since
 *  an edition this copy lacks has no stamp. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
function isWithdrawn(kernel: Kernel, of: Id<"CASE">, edition: DocketEntry["edition"]): boolean {
  const named = kernel
    .rows(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'withdrawal'`)
    .map((row) => (JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry).edition);
  let through = Math.max(0, ...named.map((one) => (typeof one === "number" ? 0 : one.through)));
  if (typeof edition === "number") return edition <= through || named.includes(edition);
  while (named.includes(through + 1)) through++;
  return edition.through <= through;
}

/** A file or a field of an edition the entry does not concern. */'''),
('import { ENDS, ENTRIES, HOLDS, REACH, STAMPS } from "./tables.ts";','import { ENDS, ENTRIES, HOLDS, REACH } from "./tables.ts";\nimport { textOf } from "./texts.ts";'),
('''  const [its] = documents;
  if (its !== undefined) {
    const isNamed = withheld("file", its.material) || body''','''  const [its] = bytesStated(kernel, documents);
  if (its !== undefined) {
    const isWithheld = [its.material, its.bytes].some((one) => one !== null && withheld("file", one));
    const isNamed = isWithheld || body'''),
])
sub(D+'orders.ts',[
('''function stampOf(kernel: Kernel, row: Row): Stamp {''','''/** The places of an order's parts that an edition is stamped with, by its stamp's row: those it was placed with, and
 *  each by which an archive learned of since is withheld there. */
export const placesStamped = (kernel: Kernel, stamp: Row): readonly number[] => {
  const later = kernel.rows(
    sql`SELECT DISTINCT place FROM ${REACH} WHERE order_case = ${text(stamp, "by_case")} AND order_entry = ${whole(stamp, "by_entry")} AND case_id = ${text(stamp, "case_id")} AND edition = ${whole(stamp, "edition")}`,
  );
  return [...new Set([...(JSON.parse(text(stamp, "places")) as number[]), ...later.map((row) => whole(row, "place"))])];
};

function stampOf(kernel: Kernel, row: Row): Stamp {'''),
('json_each(${text(row, "places")})','json_each(${canonicalJson(placesStamped(kernel, row))})'),
('SELECT stamp, by_case, by_entry, places, at FROM','SELECT case_id, edition, stamp, by_case, by_entry, places, at FROM'),
('import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";','import { canonicalJson, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";'),
])
sub(D+'placing.ts',[
('''  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const [place, part] of parts.entries())
''','''  const by: OrderRef = { case: entry.case, entry: entry.entry };
  for (const [place, part] of parts.entries())
'''),
('''  for (const [seq, one] of reached.entries()) {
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
''','''  keepReach(tx, by, 0, reached);
'''),
('''/** Keeps what an order withholds, stamps every''','''/** Keeps what an order reaches, numbered on from what is kept of it. */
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

/** Keeps what an order withholds, stamps every'''),
('SELECT case_id, edition, places FROM ${STAMPS} WHERE by_case','SELECT case_id, edition, by_case, by_entry, places FROM ${STAMPS} WHERE by_case'),
('.filter((row) => (JSON.parse(text(row, "places")) as number[]).some((place) => ended.includes(place)))','.filter((row) => placesStamped(kernel, row).some((place) => ended.includes(place)))'),
('''/** What a deletion takes, for the published editions to carry out. */''','''// ---- what the record learns after an order ----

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

/** What a deletion takes, for the published editions to carry out. */'''),
('import { keepBytes, otherFormsOf } from "./documents.ts";','import { keepBytes, type Ordered, ordered, otherFormsOf } from "./documents.ts";'),
('import { accept, refuse } from "./outcome.ts";\nimport type { Reached } from "./reach.ts";','import { placesStamped } from "./orders.ts";\nimport { accept, must, refuse } from "./outcome.ts";\nimport { type Reached, reachOfFiles } from "./reach.ts";'),
('import { ENDS, ENTRIES, HOLDS, KEYS, REACH, STAMPS, WORDS }','import { ENDS, ENTRIES, HOLDS, KEYS, REACH, STAMPS, SYSTEM, WORDS }'),
('''  const { kind } = body;
  const isStamping = kind === "withdrawal" || kind === "deletion" || kind === "court_order";
''','''  const isHolding = body.kind === "court_order" && body.order.effect !== "unseal";
  const isStamping = body.kind === "withdrawal" || body.kind === "deletion" || isHolding;
'''),
])
sub(D+'documents.ts',[('type Ordered = Against','export type Ordered = Against'),('type Against = {','export type Against = {')])
sub(D+'crossing.ts',[])
sub(D+'tables.ts',[
('''/** What each part of an order reaches in the record as it stood when the order was placed. Nothing published later can
 *  hold what an order withholds, since publishing it is refused, by the document as by its bytes, so the reach is found
 *  once.''','''/** What each part of an order reaches in the record as it stood when the order was placed. Nothing published later can
 *  hold what an order withholds, since publishing it is refused, by the document as by its bytes, so the reach is found
 *  once; only an archive that the record learns of afterwards adds to it, with what carries that (`withholdArchives`).'''),
])
sub(P+'files.ts',[
('''      if ("path" in place) return [{ case''','''      // The manifest lists every file but itself.
      if ("path" in place)
        return place.path === MANIFEST_PATH ? [] : [{ case'''),
])
sub(P+'findings.ts',[
('''/** What an owner found of a finding that this copy lacks: the last word since each putting back of a copy. */
function foundVersions(kernel: Kernel, finding: Id<"INQ">): ReadonlyMap<string, readonly Version[]> {
''','''/** Whether two versions can both have been published: each number is one text's, and each text has one number. */
const isOne = (a: Version, b: Version): boolean => (a.edition === b.edition) === (a.sha256 === b.sha256);

/** What an owner found of a finding that this copy lacks, by the last word since each putting back of a copy: the
 *  putting back each is of, and the versions, where a later word governs over what an earlier one says otherwise. */
function foundVersions(
  kernel: Kernel,
  finding: Id<"INQ">,
): { readonly since: ReadonlySet<string>; readonly versions: readonly Version[] } {
'''),
('''  return new Map(said.map((row) => [text(row, "put_back"), JSON.parse(text(row, "versions")) as readonly Version[]]));
''','''  const words = new Map(
    said.map((row) => [text(row, "put_back"), JSON.parse(text(row, "versions")) as readonly Version[]]),
  );
  let versions: readonly Version[] = [];
  for (const word of words.values())
    versions = [...versions.filter((one) => word.every((other) => isOne(one, other))), ...word];
  return { since: new Set(words.keys()), versions };
'''),
('found.has(since)','found.since.has(since)'),
('''  const lost = [...found.values()].flat();
  const itsLost = lost.find''','''  const itsLost = found.versions.find'''),
('[...held, ...lost]','[...held, ...found.versions]'),
('''/** Whether the versions an owner gives can stand beside those held here: each number is one text's, and each text has one
 *  number. */''','''/** Whether the versions an owner gives can stand beside those held here. */'''),
('''  const isOne = (a: Version, b: Version): boolean => (a.edition === b.edition) === (a.sha256 === b.sha256);
''',''),
])
sub(P+'carry.ts',[
('fileOfEntry(crossing as ClearedEntry);','fileOfEntry(crossing as ClearedEntry, kernel?.start.docket);'),
])
sub(P+'case-files.ts',[
('''      if (error instanceof Lost) {
        end(kernel, ref, project, error.digest);
        endedRows = true;
        continue;
      }
      const wait = Math.min(FIRST_RETRY_MILLISECONDS * 2 ** failures, LAST_RETRY_MILLISECONDS);
      const failed = error instanceof Failed ? error : null;
''','''      const isLost = error instanceof Lost;
      if (isLost && (await dropUpload(kernel, ref))) {
        // One deleted meanwhile is left as above.
        if (deletedBy(kernel, ref) !== null) continue;
        end(kernel, ref, project, error.digest);
        endedRows = true;
        continue;
      }
      const wait = Math.min(FIRST_RETRY_MILLISECONDS * 2 ** failures, LAST_RETRY_MILLISECONDS);
      const failed = isLost ? new Failed("an archive under way could not be abandoned") : error instanceof Failed ? error : null;
'''),
('import { claimOf } from "./deletion.ts";','import { claimOf, dropUpload } from "./deletion.ts";'),
])
sub(P+'deletion.ts',[
('''/** The upload of an archive that was under way when the edition was deleted: its parts hold what the archive would. */
async function''','''/** Abandons the upload of an archive under way, whose parts hold what the archive would, and says whether none is left. */
export async function'''),
])
sub('packages/slice/publication/test/publication.test.ts',[('"documents", "case-files", "deletion", "export", "rebuilt"]) {','"documents", "case-files", "deletion", "export", "numbers", "rebuilt"]) {')])
