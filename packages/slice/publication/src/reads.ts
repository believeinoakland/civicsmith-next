// The reads of editions, of cases and of the findings they publish, and the feed of what moved.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { FindingRole } from "@civicsmith/slice-case-document";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import {
  casesBringing,
  type DeletionGround,
  type Delivered,
  type EditionRef,
  type EditionStanding,
  editionStanding,
  entryKeys,
  type OrderRef,
} from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type {
  FindingPublished,
  LinkToDeleted,
  Move,
  Naming,
  PublishedCase,
  PublishedLink,
  RemovingStamp,
  RestingDocument,
  ShownDocument,
  WithheldLink,
} from "../contract.ts";
import { editionRef, inJson, Kernel, keyAsActor, text, textOrNull, whole } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { replacedAt, stringsOf } from "./paths.ts";
import { page } from "./positions.ts";
import {
  deletedBy,
  documentAt,
  filesWithheldBy,
  type Standing,
  wholeWithheldBy,
  withheldAt,
  withheldFrom,
  withheldWithin,
} from "./standing.ts";
import {
  DELETIONS,
  EDITIONS,
  FINDINGS,
  KEYS,
  LINKS,
  MOVES,
  NAMINGS,
  REMOVED_UNDER_HOLD,
  RESTS,
  SIGNATURES,
} from "./tables.ts";
import { factsOf, textOf } from "./texts.ts";

const editionRow = (kernel: Kernel, { case: of, edition }: EditionRef): Row | null =>
  kernel.one(sql`SELECT * FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);

// ---- one edition ----

/** What may be shown of an edition's text. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
function shownDocument(kernel: Kernel, row: Row, standing: readonly Standing[]): ShownDocument {
  const gone = deletedBy(kernel, editionRef(row));
  if (gone !== null) return { shown: "deleted", by: gone };
  if (wholeWithheldBy(standing) !== null) return { shown: "withheld" };
  const signed = textOf(kernel, text(row, "document"));
  const document = factsOf(signed);
  const fields = standing.flatMap(({ reached, withholding }) =>
    reached === "field" && withholding.at !== null
      ? [{ at: withholding.at, with: withholding as unknown as JsonValue }]
      : [],
  );
  if (fields.length > 0) return { shown: "in_part", facts: replacedAt(document, fields) };
  const signature = text(row, "signature") as Sha256Hex;
  const isWithheld = standing.length > 0 && filesWithheldBy(kernel, [signature]) !== null;
  return { shown: "whole", text: signed, document, signature: isWithheld ? null : textOf(kernel, signature) };
}

/** The order that withholds an edition's naming of something, or `null`: one that withholds the whole text, or that
 *  leaves no place in it where the thing is still named. */
function namingWithheldBy(
  kernel: Kernel,
  ref: EditionRef,
  name: string,
  standing: readonly Standing[],
): OrderRef | null {
  const whole = wholeWithheldBy(standing);
  if (whole !== null || !standing.some(({ reached }) => reached === "field")) return whole;
  const document = documentAt(kernel, ref);
  const by = [...stringsOf(document)]
    .filter(({ text: said }) => said === name)
    .map(({ at }) => withheldAt(standing, at));
  return by.length > 0 && by.every((one) => one !== null) ? (by[0] ?? null) : null;
}

/** The links added to an edition. One whose finding, or whose other, an order leaves unnamed would name it, so in its
 *  place stands that an order withholds it, and which; and so for one to an edition since deleted. */
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
function linksOf(
  kernel: Kernel,
  ref: EditionRef,
  standing: readonly Standing[],
): readonly (PublishedLink | WithheldLink | LinkToDeleted)[] {
  if (deletedBy(kernel, ref) !== null) return [];
  return kernel
    .rows(sql`SELECT * FROM ${LINKS} WHERE case_id = ${ref.case} AND edition = ${ref.edition} ORDER BY write_order`)
    .map(
      (row): PublishedLink => ({
        at: ref,
        finding: text(row, "finding") as Id<"INQ">,
        as: text(row, "link_as") as Contract.LinkAs,
        to: {
          case: text(row, "to_case") as Id<"CASE">,
          edition: whole(row, "to_edition"),
          finding: text(row, "to_finding") as Id<"INQ">,
        },
        linkedAt: text(row, "linked_at") as Instant,
      }),
    )
    .map((link) => {
      const { finding, as, to } = link;
      const other = { case: to.case, edition: to.edition };
      const own = namingWithheldBy(kernel, ref, finding, standing);
      if (own !== null) return { at: ref, finding: null, as, withheld: own };
      const gone = deletedBy(kernel, other);
      if (gone !== null) return { at: ref, finding, as, deletedBy: gone };
      const by = namingWithheldBy(kernel, other, to.finding, withheldFrom(kernel, other));
      return by === null ? link : { at: ref, finding, as, withheld: by };
    });
}

// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const publishedEdition: typeof Contract.publishedEdition = (publication, { case: of, edition }) => {
  const kernel = Kernel.of(publication);
  const ref = { case: of, edition };
  const row = editionRow(kernel, ref);
  if (row === null) return refuse("edition_unknown");
  const standing = withheldFrom(kernel, ref);
  return accept({
    ...ref,
    project: text(row, "project") as Id<string>,
    sha256: text(row, "document") as Sha256Hex,
    key: text(row, "signing_key") as SshPublicKey,
    signedAt: text(row, "signed_at") as CaseMoment,
    publishedAt: text(row, "published_at") as Instant,
    delivered: text(row, "delivered") as Delivered,
    displayName: textOrNull(row, "display_name"),
    document: shownDocument(kernel, row, standing),
    links: linksOf(kernel, ref, standing),
    standing: editionStanding(kernel.start.docket, ref),
  });
};

/** The stamps by which something is taken now from an edition that stands. */
const removing = ({ stamps, withheld }: EditionStanding): readonly RemovingStamp[] =>
  stamps.filter(
    (one): one is RemovingStamp =>
      one.is === "document_deleted" ||
      (one.is === "ordered" && withheld.some(({ by }) => by.case === one.by.case && by.entry === one.by.entry)),
  );

// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export const removedFrom: typeof Contract.removedFrom = (publication, ref) => {
  const kernel = Kernel.of(publication);
  if (editionRow(kernel, ref) === null) return refuse("edition_unknown");
  const { docket } = kernel.start;
  const standing = editionStanding(docket, ref);
  const [first, ...rest] = standing.deletedBy === null ? removing(standing) : [];
  if (first === undefined) return accept(null);
  let next: number | null = null;
  for (let edition = standing.newest ?? ref.edition; next === null && edition > ref.edition; edition--) {
    const later = editionStanding(docket, { case: ref.case, edition });
    if (later.deletedBy === null && !later.withdrawn && removing(later).length === 0) next = edition;
  }
  return accept({ by: [first, ...rest], conclusions: "unchanged", next });
};

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export const signaturesOf: typeof Contract.signaturesOf = (publication, ref) => {
  const kernel = Kernel.of(publication);
  if (editionRow(kernel, ref) === null) return refuse("edition_unknown");
  const gone = deletedBy(kernel, ref);
  if (gone !== null) return refuse("edition_deleted", { order: gone });
  return accept(
    kernel
      .rows(
        sql`SELECT s.of_kind, s.named, s.id, s.sha256, s.signature FROM ${SIGNATURES} s WHERE s.case_id = ${ref.case} AND s.edition = ${ref.edition} ORDER BY s.place`,
      )
      .map((row) => {
        const named = text(row, "named");
        return {
          of: row["of_kind"] === "finding" ? { finding: named } : { material: named as Sha256Hex },
          id: text(row, "id") as Id<string>,
          sha256: text(row, "sha256") as Sha256Hex,
          signature: textOf(kernel, text(row, "signature")),
        };
      }),
  );
};

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const signingKeys: typeof Contract.signingKeys = (publication) => {
  const kernel = Kernel.of(publication);
  const ofEditions = kernel
    .rows(sql`SELECT signing_key FROM ${KEYS}`)
    .map((row) => text(row, "signing_key") as SshPublicKey);
  return [...new Set([...ofEditions, ...entryKeys(kernel.start.docket)])].sort();
};

export const editionAsSigned: typeof Contract.editionAsSigned = (publication, ref) => {
  const kernel = Kernel.of(publication);
  const row = editionRow(kernel, ref);
  if (row === null) return refuse("edition_unknown");
  const gone = deletedBy(kernel, ref);
  if (gone !== null) return refuse("edition_deleted", { order: gone });
  const digest = text(row, "document") as Sha256Hex;
  const signed = textOf(kernel, digest);
  return accept({ text: signed, document: factsOf(signed), sha256: digest });
};

// ---- cases ----

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const publishedCases: typeof Contract.publishedCases = (publication, project, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, next } = page({ of: "publishedCases", project }, after, limit, (from, most) =>
    kernel
      .rows(
        sql`SELECT e.* FROM ${EDITIONS} e WHERE (${project} IS NULL OR e.project = ${project}) AND e.write_order < ${typeof from === "number" ? from : Number.MAX_SAFE_INTEGER} AND NOT EXISTS (SELECT 1 FROM ${EDITIONS} n WHERE n.case_id = e.case_id AND n.edition > e.edition) ORDER BY e.write_order DESC LIMIT ${most}`,
      )
      .map((row) => ({ place: whole(row, "write_order"), item: row })),
  );
  return {
    items: items.map((row): PublishedCase => {
      const ref = editionRef(row);
      const standing = withheldFrom(kernel, ref);
      const first = editionRow(kernel, { case: ref.case, edition: 1 });
      if (first === null) throw new Error("publication: a case has no first edition");
      const hasTitle = deletedBy(kernel, ref) === null && withheldWithin(standing, "title") === null;
      return {
        case: ref.case,
        project: text(row, "project") as Id<string>,
        newest: ref.edition,
        title: hasTitle ? factsOf(textOf(kernel, text(row, "document"))).title : null,
        firstPublishedAt: text(first, "published_at") as Instant,
        publishedAt: text(row, "published_at") as Instant,
        standing: editionStanding(kernel.start.docket, ref),
      };
    }),
    next,
  };
};

export const editionsOf: typeof Contract.editionsOf = (publication, of) => {
  const kernel = Kernel.of(publication);
  return kernel
    .rows(sql`SELECT case_id, edition, document, published_at FROM ${EDITIONS} WHERE case_id = ${of} ORDER BY edition`)
    .map((row) => ({
      edition: whole(row, "edition"),
      sha256: text(row, "document") as Sha256Hex,
      publishedAt: text(row, "published_at") as Instant,
      standing: editionStanding(kernel.start.docket, editionRef(row)),
    }));
};

// canon:tg3dnr — A project's states
export const hasPublished: typeof Contract.hasPublished = (publication, project) =>
  Kernel.of(publication).one(sql`SELECT 1 AS held FROM ${EDITIONS} WHERE project = ${project} LIMIT 1`) !== null;

// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const isPublished: typeof Contract.isPublished = (publication, { case: of, edition }) =>
  Kernel.of(publication).one(sql`SELECT 1 AS held FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`) !==
  null;

// ---- findings ----

/** A finding as its row and its edition's hold it. */
// canon:5ph26k — A case has no strength of its own
function findingOf(kernel: Kernel, row: Row): FindingPublished {
  const ref = editionRef(row);
  const standing = withheldFrom(kernel, ref);
  const finding = text(row, "inquiry") as Id<"INQ">;
  const digest = text(row, "sha256") as Sha256Hex;
  const key = text(row, "finding_key");
  let claim: string | null = null;
  if (wholeWithheldBy(standing) === null && deletedBy(kernel, ref) === null) {
    // The finding's own text states its claim, and is far shorter than the case's.
    claim = (JSON.parse(textOf(kernel, digest)) as { readonly claim: string }).claim;
    if (standing.some(({ reached }) => reached === "field")) {
      const place = documentAt(kernel, ref)?.chain.findIndex((one) => one.key === key) ?? -1;
      if (withheldAt(standing, `chain[${place}].claim`) !== null) claim = null;
    }
  }
  return {
    at: ref,
    project: text(row, "project") as Id<string>,
    finding,
    findingEdition: whole(row, "finding_edition"),
    sha256: digest,
    key,
    role: text(row, "role") as FindingRole,
    strength: JSON.parse(text(row, "strength")) as FindingPublished["strength"],
    claim,
    manifest: text(row, "manifest") as Sha256Hex,
    standing: editionStanding(kernel.start.docket, ref),
  };
}

// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const findingAt: typeof Contract.findingAt = (publication, ref, finding) => {
  const kernel = Kernel.of(publication);
  if (editionRow(kernel, ref) === null) return refuse("edition_unknown");
  const row = kernel.one(
    sql`SELECT f.*, e.project, e.manifest FROM ${FINDINGS} f JOIN ${EDITIONS} e ON e.case_id = f.case_id AND e.edition = f.edition WHERE f.case_id = ${ref.case} AND f.edition = ${ref.edition} AND f.inquiry = ${finding}`,
  );
  return row === null ? refuse("finding_unknown") : accept(findingOf(kernel, row));
};

const startOf = (from: unknown): number => (typeof from === "number" ? from : 0);

// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const editionsOfFinding: typeof Contract.editionsOfFinding = (publication, finding, digest, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, next } = page({ of: "editionsOfFinding", finding, sha256: digest }, after, limit, (from, most) =>
    kernel
      .rows(
        sql`SELECT f.*, e.project, e.manifest, e.write_order AS placed FROM ${FINDINGS} f JOIN ${EDITIONS} e ON e.case_id = f.case_id AND e.edition = f.edition WHERE f.inquiry = ${finding} AND (${digest} IS NULL OR f.sha256 = ${digest}) AND e.write_order > ${startOf(from)} ORDER BY e.write_order LIMIT ${most}`,
      )
      .map((row) => ({ place: whole(row, "placed"), item: row })),
  );
  return { items: items.map((row) => findingOf(kernel, row)), next };
};

// ---- what the published record names and rests on ----

// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
export const editionsNaming: typeof Contract.editionsNaming = (publication, named, after, limit) => {
  const kernel = Kernel.of(publication);
  const name = "id" in named ? named.id : named.capture;
  const { items, next } = page({ of: "editionsNaming", named }, after, limit, (from, most) =>
    kernel
      .rows(
        sql`SELECT n.case_id, n.edition, n.named_as, e.project, e.write_order AS placed FROM ${NAMINGS} n JOIN ${EDITIONS} e ON e.case_id = n.case_id AND e.edition = n.edition WHERE n.name = ${name} AND e.write_order > ${startOf(from)} ORDER BY e.write_order LIMIT ${most}`,
      )
      .map((row) => ({ place: whole(row, "placed"), item: row })),
  );
  return {
    items: items.map((row): Naming => {
      const at = editionRef(row);
      const standing = withheldFrom(kernel, at);
      return {
        at,
        project: text(row, "project") as Id<string>,
        as: text(row, "named_as") as Naming["as"],
        withheld: namingWithheldBy(kernel, at, name, standing),
        standing: editionStanding(kernel.start.docket, at),
      };
    }),
    next,
  };
};

/** How many documents the findings rest on are looked at in one go, where many may be of editions withdrawn. */
const RESTING_AT_ONCE = 200;

// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingDocuments: typeof Contract.restingDocuments = (publication, after, limit) => {
  const kernel = Kernel.of(publication);
  const seen = new Map<string, boolean>();
  const isWithdrawn = (at: EditionRef): boolean => {
    const key = `${at.case} ${at.edition}`;
    const known = seen.get(key) ?? editionStanding(kernel.start.docket, at).withdrawn;
    seen.set(key, known);
    return known;
  };
  /** The findings of the newest editions, none withdrawn, that rest on a document. */
  const findingsOn = ({ capture, document }: { readonly capture: string; readonly document: string }) =>
    kernel
      .rows(
        sql`SELECT r.case_id, r.edition, r.inquiry, e.project FROM ${RESTS} r JOIN ${EDITIONS} e ON e.case_id = r.case_id AND e.edition = r.edition WHERE r.capture = ${capture} AND r.document = ${document} AND NOT EXISTS (SELECT 1 FROM ${EDITIONS} n WHERE n.case_id = r.case_id AND n.edition > r.edition) ORDER BY e.write_order, r.inquiry`,
      )
      .map((row) => ({
        at: editionRef(row),
        finding: text(row, "inquiry") as Id<"INQ">,
        project: text(row, "project") as Id<string>,
      }))
      .filter(({ at }) => !isWithdrawn(at));
  const { items, next } = page({ of: "restingDocuments" }, after, limit, (from, most) => {
    let place = typeof from === "object" && from !== null && "capture" in from ? from : { capture: "", document: "" };
    const found: { readonly place: typeof place; readonly item: RestingDocument }[] = [];
    for (;;) {
      const rows = kernel.rows(
        sql`SELECT DISTINCT r.capture, r.document FROM ${RESTS} r WHERE (r.capture, r.document) > (${place.capture}, ${place.document}) AND NOT EXISTS (SELECT 1 FROM ${EDITIONS} n WHERE n.case_id = r.case_id AND n.edition > r.edition) ORDER BY r.capture, r.document LIMIT ${RESTING_AT_ONCE}`,
      );
      for (const row of rows) {
        place = { capture: text(row, "capture"), document: text(row, "document") };
        const findings = findingsOn(place);
        const item = { document: place.document as Id<string>, capture: place.capture as Sha256Hex, findings };
        if (findings.length > 0) found.push({ place, item });
        if (found.length === most) return found;
      }
      if (rows.length < RESTING_AT_ONCE) return found;
    }
  });
  return { items, next };
};

/** The cases of which anything published names one of the documents or their bytes. An edition deleted has no names left,
 *  and which entries bring one is the docket's to say. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const casesResting: typeof Contract.casesResting = (publication, captures) => {
  const kernel = Kernel.of(publication);
  return (documents) => {
    const cases = new Set<Id<"CASE">>(casesBringing(kernel.start.docket, documents));
    const bytes = captures(documents).filter((one) => one !== null);
    for (const json of inJson([...documents, ...bytes]))
      for (const row of kernel.rows(
        sql`SELECT DISTINCT case_id FROM ${NAMINGS} WHERE name IN (SELECT value FROM json_each(${json}))`,
      ))
        cases.add(text(row, "case_id") as Id<"CASE">);
    return [...cases].sort();
  };
};

// ---- what moved ----

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const movesAfter: typeof Contract.movesAfter = (publication, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, last } = page({ of: "movesAfter" }, after, limit, (from, most) =>
    kernel.rows(sql`SELECT * FROM ${MOVES} WHERE seq > ${startOf(from)} ORDER BY seq LIMIT ${most}`).map((row) => ({
      place: whole(row, "seq"),
      item: {
        case: text(row, "case_id"),
        project: text(row, "project"),
        at: text(row, "at"),
        ...(JSON.parse(text(row, "happened")) as object),
      } as Move,
    })),
  );
  return { items, next: last };
};

// ---- what went under a hold ----

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const publishedRemovedUnderHold: typeof Contract.publishedRemovedUnderHold = (publication, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, last } = page({ of: "publishedRemovedUnderHold" }, after, limit, (from, most) =>
    kernel
      .rows(
        sql`SELECT h.hold, h.at AS removed_at, h.write_order, h.from_edition, h.material, d.*, e.project FROM ${REMOVED_UNDER_HOLD} h JOIN ${DELETIONS} d ON d.by_case = h.by_case AND d.by_entry = h.by_entry JOIN ${EDITIONS} e ON e.case_id = d.case_id AND e.edition = 1 WHERE h.write_order > ${startOf(from)} ORDER BY h.write_order LIMIT ${most}`,
      )
      .map((row) => {
        const of = text(row, "case_id") as Id<"CASE">;
        const what =
          row["edition"] !== null
            ? { was: "edition" as const, edition: editionRef(row) }
            : row["entry"] !== null
              ? { was: "copy" as const, docket: { case: of, entry: whole(row, "entry") } }
              : {
                  was: "document" as const,
                  edition: { case: of, edition: whole(row, "from_edition") },
                  material: text(row, "material") as Sha256Hex,
                };
        return {
          place: whole(row, "write_order"),
          item: {
            what,
            project: text(row, "project") as Id<string>,
            ground: text(row, "ground") as DeletionGround["is"],
            by: keyAsActor(text(row, "signing_key")),
            at: text(row, "removed_at") as Instant,
            hold: text(row, "hold") as "in_place" | "unknown",
          },
        };
      }),
  );
  return { removed: items, next: last };
};
