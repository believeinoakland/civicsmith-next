// The documents and observations a case rests on, as it states each: what `slice/case-evidence` answers of it, with its
// custody and who wrote it, which provenance keeps. Whether a source is withheld is known before any of it is said.

import { captureAccounts, type HeldDocument, heldDocument } from "@civicsmith/intake-review";
import type { Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { authoritiesHeld, type Hop, type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type Credit,
  type CustodyHop,
  dayOf,
  type Material,
  type MemberAttestation,
  type RegisterExtract,
  type ReleasedFromHold,
  type SelfAttested,
  type Travels,
} from "@civicsmith/slice-case-facts";
import { readObservation } from "@civicsmith/slice-content";
import { extractOf, type FileTraveling } from "@civicsmith/slice-registers";
import { wasPublic } from "@civicsmith/slice-renditions";
import type { CopyMaterial } from "@civicsmith/slice-review-copies";
import { confirmedAs, isWithArchive } from "./confirming.ts";
import { type Making, type Stated, thingKey } from "./making.ts";
import { addressFree, archiveTold, insideTold, nameTold, originTold } from "./person-facts.ts";
import {
  AUTHOR_UNTOLD,
  authorSupplied,
  GAVE,
  HOPS,
  MADE,
  MADE_BY_US,
  MEMBER_UNNAMED,
  NOT_NAMED,
  PUBLISHED_ROWS,
  THE_TEAM,
  TOOK_FROM_PUBLIC,
  TOOK_IN,
  US,
  WROTE,
} from "./said.ts";
import { type AcknowledgedAct, acknowledgedIn, standingOf } from "./standing.ts";
import { UnfreeTexts } from "./unfree.ts";

/** What an owner acknowledges of a document that nothing confirms: that document, as it stands, with what is lacking.
 *  When it was asked for again is no part of it. */
export const shownLacking = (making: Making, one: Stated) =>
  making.state.how(making.project, "self_attested", [one.material, one.own, [...one.confirmed.lacking].sort()]);

/** Every document and observation of the case, in the order it lists them, or `null` where one can't be read. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export async function materialsStated(making: Making): Promise<readonly CopyMaterial[] | null> {
  const stated: CopyMaterial[] = [];
  const unfree = await UnfreeTexts.of(making);
  let isAll = true;
  for (const { material, reliedOn, by } of making.reach.materials) {
    const one = making.stated(material);
    // What a rule's outcome is worked out from is stated whole or waited for, whatever finding it serves.
    const isWhole = reliedOn || by.includes("determination");
    // Each is asked, whatever the one before it lacks, so that all that is wanted is told at once.
    const made = one === null ? null : await materialStated(making, one, { reliedOn, isWhole }, unfree);
    if (made === null) isAll = false;
    else stated.push(made);
  }
  if (!isAll) return null;
  const isUnnamed = making.reach.materials.some(({ material }) => making.stated(material)?.source.withheld);
  // The order in which things came in would tell when an unnamed source's did.
  return isUnnamed ? stated.sort((a, b) => (a.sha256 < b.sha256 ? -1 : 1)) : stated;
}

async function materialStated(
  making: Making,
  held: Stated,
  /** Whether a relied-on finding rests on it; and whether it may not go as its fingerprint alone. */
  { reliedOn: isRelied, isWhole }: { readonly reliedOn: boolean; readonly isWhole: boolean },
  unfree: UnfreeTexts,
): Promise<CopyMaterial | null> {
  const travels = await travelsStated(making, held, isWhole, unfree);
  if (travels === null) return null;
  making.travelling.set(held.material, travels);
  const isInArchive = isWithArchive(travels);
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const one: Stated = { ...held, confirmed: confirmedAs(held.confirmed, isInArchive) };
  // Of one that travels as its fingerprint, or by its passages, no file of its own goes along.
  const isCarried = travels.as !== "fingerprint" && travels.as !== "private_list" && travels.as !== "passages_only";
  const overArchive = held.confirmed.overArchive?.token;
  making.files.push(
    ...one.files.filter(({ is, sha256 }) =>
      is === "attestation" ? isInArchive || sha256 !== overArchive : isCarried && (is !== "container" || isInArchive),
    ),
  );
  const alike = {
    sha256: one.stated,
    document: one.material,
    text: travels.as === "whole" || travels.as === "covered_copy" ? one.text : null,
    travels,
  };
  if (one.is === "observation") return observationStated(making, one, alike);
  const read = await call(making.state.given.ops, making.ctx, heldDocument, { document: one.material });
  return read.ok ? documentStated(making, one, isRelied, alike, read.value as unknown as HeldDocument) : null;
}
type Alike = Pick<Material, "sha256" | "document" | "text" | "travels">;

// ---- how each travels ----

/** How a document or observation travels in the case. What a relied-on finding or a rule rests on, and any photo, is wanted until
 *  it can; anything else goes as its fingerprint alone, which its owner is told. */
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
// canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
async function travelsStated(
  making: Making,
  one: Stated,
  isRelied: boolean,
  unfree: UnfreeTexts,
): Promise<Travels | null> {
  const { travels, material: document } = one;
  // Before the passages of a standard that it may hold: nothing of it is quoted.
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  if (travels.as === "private_list") return { as: "private_list" };
  const cited = making.standards.get(document) ?? (await unfree.heldTo(one));
  // Where nobody can tell what stands in a file, a member opens it first, whatever finding rests on it.
  const toOpen = cited === null ? unfree.toOpen(one) : [];
  for (const file of toOpen) making.want({ want: "sold_text_check", document: file });
  // The passages of a standard are quoted all the same, so somebody looks through what holds it first.
  if (cited !== null && travels.as !== "unchecked") return cited;
  const how = await uncitedStated(making, one, isRelied, unfree);
  return toOpen.length > 0 ? null : how;
}
/** The same of one that is held to no text's passages. */
async function uncitedStated(
  making: Making,
  one: Stated,
  isRelied: boolean,
  unfree: UnfreeTexts,
): Promise<Travels | null> {
  const { travels, material: document } = one;
  const wantsOr = (wanted: Parameters<Making["want"]>[0]): Travels | null => {
    const isPhoto = one.is === "photo" || ("is" in travels && travels.is === "photo");
    if (!isRelied && !isPhoto) return { as: "fingerprint" };
    making.want(wanted);
    return null;
  };
  switch (travels.as) {
    case "whole":
      // What keeps its archive back passes, so it is waited for; an archive that stays is gone without.
      if (isRelied && travels.is === "document" && waitsFor(travels.container))
        return wantsOr({ want: "copy", document });
      // An archive with such a text in another of its files stays, and the document goes without it.
      return { as: "whole", container: unfree.archiveWith(one) };
    case "photo_copy":
      return {
        as: "photo_copy",
        copy: travels.copy.digest,
        pixels: travels.copy.pixels,
        covered: travels.copy.covered,
      };
    case "cleaned_copy":
      return { as: "cleaned_copy", copy: travels.copy, nothingToClean: travels.same };
    case "covered_copy":
      return {
        as: "covered_copy",
        copy: travels.copy.digest,
        covered: travels.copy.covered,
        leftOut: travels.copy.leftOut,
      };
    case "waiting":
      return wantsOr({ want: "copy", document });
    case "unchecked":
      // Where nobody looked, nothing of it is carried or called looked at, whatever finding rests on it.
      making.want({ want: travels.is === "photo" ? "photo_check" : "home_details_check", document });
      return null;
    case "cannot":
      if (travels.is === "covered") return wantsOr({ want: "cover", document, why: travels.why as never });
      if (travels.is === "archive") {
        if (isRelied && travels.why === "holds_unlooked_through") {
          making.want({ want: "home_details_check", document });
          return null;
        }
        return isRelied && travels.passes ? wantsOr({ want: "copy", document }) : { as: "fingerprint" };
      }
      return wantsOr({ want: "other_material", document, why: travels.why });
    case "private_list":
      return { as: "private_list" };
    case "register_extract":
      return extractsStated(making, one);
    case "held":
      // That it is out of use is a fault of its own (`material_not_in_use`); a scan that is under way is waited for.
      return isRelied && travels.passes ? wantsOr({ want: "copy", document }) : { as: "fingerprint" };
  }
}

const waitsFor = (
  archive: Extract<Stated["travels"], { readonly is: "document"; readonly as: "whole" }>["container"],
) => archive !== null && !archive.travels && archive.passes;

/** The rows of a register's kept file that legs cite or rules read, each once. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
async function extractsStated(making: Making, one: Stated): Promise<Travels | null> {
  const { moment } = making;
  const { material } = one;
  const rows: RegisterExtract[] = [];
  for (const { address, place } of making.cited.get(material)?.values() ?? []) {
    const read = await extractOf(making.state.given.registers, making.ctx, material, place);
    if (!read.ok) return null;
    const { row, registerId, register, cells, leftOut, source, line, standing, laterVersion, useLimit } = read.value;
    const { bytes, sha256, of } = source;
    rows.push({
      address,
      register: { name: register.name, source: register.source, address: register.address },
      cells: cells.map(({ heading, written }) => ({ heading, written })),
      leftOut: [...leftOut],
      file: {
        ...fileCame(making, one, source),
        bytes,
        sha256,
        of,
      },
      line,
      standing:
        standing.standing === "stands" ? standing : { standing: standing.standing, since: moment(standing.since) },
      laterVersion,
      useLimit: useLimit === null ? null : { law: useLimit.law, words: useLimit.words },
    });
    making.rests.rows.push({ material, address, row, register: registerId });
    const named = making.rowNames.get(material) ?? [];
    making.rowNames.set(material, [...new Set([...named, ...read.value.names])]);
  }
  return { as: "register_extract", rows };
}

/** How a register's file came, as the case tells it, its address and the one it is said to be published at as `origin` of
 *  the same document is told. Where somebody who isn't named gave it, or gave it as well, neither
 *  the address nor the archive that one arrival alone names is told, nor an hour that isn't that of the arrival told. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function fileCame(
  making: Making,
  one: Stated,
  { origin, inside, sha256 }: FileTraveling,
): Pick<RegisterExtract["file"], "origin" | "inside"> {
  const { moment } = making;
  const { withheld, timestamps, handed, called } = one.source;
  const told = (address: string | null) => (address === null ? null : originTold(making, one, address));
  const isAll = !withheld && timestamps === "any";
  // Of a file expunged since, which has no fingerprint any more, no address is told either (`RegisterFile`).
  const address = sha256 === null ? null : told(called.address);
  // A file that anybody could get is public with every name in it; one that somebody gave, or took by a browser of their
  // own, may not be.
  const isPublic = origin.came === "served" && wasPublic(making.state.given.renditions, one.material, "record");
  const within = inside === null || isPublic ? inside : insideTold(making, inside);
  if (origin.came === "served") {
    const from = isAll ? told(origin.address) : address;
    return {
      origin: { came: "served", address: from, at: moment(origin.at), changed: origin.changed },
      inside: within,
    };
  }
  if (isAll)
    return { origin: { came: "given", at: moment(origin.at), published: told(origin.published) }, inside: within };
  const since = typeof timestamps === "object" ? timestamps.since : origin.at;
  return address !== null && handed === null
    ? { origin: { came: "served", address, at: moment(since), changed: null }, inside: null }
    : { origin: { came: "given", at: moment(handed?.at ?? since), published: null }, inside: null };
}

// ---- who vouches ----

type Dated<A> = A & { readonly at: Instant };
/** What states an instant, as the case states it of this material: the day alone where its source is withheld. */
const dated =
  (making: Making, isWithheld: boolean) =>
  <A extends object>({ at, ...rest }: Dated<A>) =>
    isWithheld ? { ...rest, day: dayOf(at) } : { ...rest, at: making.moment(at) };

/** The members who gave their word for a document, each credited as they chose, and the signed account of whoever is
 *  credited by name. A word waits for each member to say whether they know a withheld source. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
async function membersStated(
  making: Making,
  one: Stated,
  receipts: readonly Receipt[],
  told: AsItCame,
): Promise<readonly object[]> {
  const { withheld, sources, unsaid } = one.source;
  const on = dated(making, withheld);
  const shown = one.confirmed.accounts.filter((account) => account.inTheCase && told.isOfIt(account));
  const read =
    shown.length === 0
      ? null
      : await call(making.state.given.ops, making.ctx, captureAccounts, { document: one.material });
  const signedBy = (member: Actor, credit: Credit) => {
    const account = shown.findLast(({ by }) => by === member);
    if (credit.level !== "name" || account === undefined || read?.ok !== true) return null;
    const held = read.value.find(({ by, at }) => by === member && at === account.at);
    return held?.words == null || held.signature === null ? null : { statement: held.words, signature: held.signature };
  };
  const vouched: object[] = [];
  const vouching = new Set<Actor>();
  for (const { of, by, attests } of making.reach.contributions) {
    if (attests !== one.material || !("attested" in of)) continue;
    vouching.add(by);
    const credit = making.credit(of);
    if (withheld && unsaid.includes(of.attested)) making.want({ want: "knows_source", for: of });
    const at = receipts.find((receipt) => receipt.by === by)?.at ?? receipts[0]?.at;
    if (at === undefined) continue;
    const knowsSource = sources.some(({ said }) => said.some((word) => word.by === by && word.knows));
    vouched.push({
      ...on({ by: "member", credit, signed: signedBy(by, credit), at: told.when(at) }),
      ...(withheld ? { knowsSource } : {}),
    });
  }
  // Whoever captured a document that never came off the record vouches by a signed account alone.
  for (const { by, at } of shown) {
    if (vouching.has(by)) continue;
    vouching.add(by);
    const credit = making.creditOf(by);
    const signed = signedBy(by, credit);
    if (signed !== null) vouched.push(on({ by: "member", credit, signed, at: told.when(at) }));
  }
  return vouched;
}

// ---- a document ----

const isGiven = ({ source }: Receipt): boolean => source !== null && source.source !== "own_browser";
const kindOf = ({ evidence }: Hop): string => {
  try {
    return String((JSON.parse(evidence) as { readonly kind?: unknown }).kind);
  } catch {
    return "";
  }
};

async function documentStated(
  making: Making,
  one: Stated,
  isRelied: boolean,
  alike: Alike,
  held: HeldDocument,
): Promise<CopyMaterial | null> {
  const { given } = making.state;
  const { withheld, rests, handed } = one.source;
  const receipts = receiptsOf(given.provenance, making.ctx, one.own).filter(
    ({ document }) => document === one.material,
  );
  // Of a document that also came from nobody the case tells that arrival, and nothing of whoever gave it as well.
  if (receipts.some(({ fetch }) => fetch?.signedInAs != null)) making.signedIn.add(one.material);
  // canon:dv0gxq — Release requires Grade B or better on every attesting document
  const isOpen = held.setAside === null && held.heldFrom === null && held.grade.letter === "B";
  if (held.state === "collected" && isOpen) making.unvouched.add(one.material);
  const isUnheld = rests === "no_source";
  const receipt = (withheld ? null : toldBy(receipts, handed)) ?? receipts[0];
  const [authority] = authoritiesHeld(given.provenance, [{ document: one.material, capture: one.own }]);
  if (receipt === undefined || authority == null) return null;
  const on = dated(making, withheld);
  const taken = toldAt(one.source, receipt.at);
  const told = asItCame(one.source, isGiven(receipt) ? handed : { at: taken, by: receipt.by });
  const source = withheld ? unnamedStated(making, one) : await namedStated(making, one, receipt);
  if (source === null) return null;

  const taking = { who: { member: making.creditOf(receipt.by) }, at: receipt.at };
  const giver = "named" in source ? { named: source.named } : { withheld: true as const, reason: NOT_NAMED };
  const { address, addressCut } = one.source.called;
  const entered = told.when(held.entered);
  making.held.set(one.material, { own: one.own, address: addressCut ? null : address, entered });
  const custody = !isUnheld
    ? [{ who: giver, did: GAVE, ...(withheld ? { day: null } : { at: null }) }, on({ ...taking, did: TOOK_IN })]
    : !isGiven(receipt)
      ? hopsStated(making, receipt, taken)
      : handedStated(making, one, receipt);
  const vouched = await membersStated(making, one, receipts, told);
  const { releases, confirmed, sealed, is } = one;
  const confirming = confirmed.shown.map((shown) =>
    shown.by === "archive" ? { ...shown, locator: archiveTold(making, one, shown.locator) } : shown,
  );
  const archive = confirming.find((shown) => shown.by === "archive");
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  const undetermined = {
    undetermined: true,
    // A member may have typed whole addresses there, which are told as the document's own is.
    basis:
      authority.status === "undetermined" && authority.otherOrigins.length > 0
        ? authorSupplied(authority.otherOrigins.map((origin) => originTold(making, one, origin)))
        : AUTHOR_UNTOLD,
  };
  const made = {
    ...alike,
    is,
    title: nameTold(making, one),
    custody,
    author:
      authority.status === "determined"
        ? { named: authority.issuer }
        : withheld
          ? { ...undetermined, day: dayOf(authority.at) }
          : { ...undetermined, asOf: making.moment(told.when(authority.at)) },
    source,
    origin: address === null ? null : originTold(making, one, address),
    // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
    ...(withheld ? {} : { cutFromServed: confirmed.cutFromServed }),
    // A copy of the archive file that a document was cut from is attested, and is no copy of the document's own.
    archivedCopy: !confirmed.cutFromServed && archive !== undefined && "locator" in archive ? archive.locator : null,
    attestations: [...vouched, ...confirming, on({ by: "project", at: entered }), { by: "team" }],
    captureGrade: one.grade,
    selfAttested: isRelied ? selfAttestedOf(making, one, told) : null,
    releases: releases.map((release) => releasedStated(release, told)),
    sealed,
    ...(withheld ? { earlierTimestamp: confirmed.earlier ?? "none" } : {}),
  };
  return made as unknown as CopyMaterial;
}

/** Whether a hop was made by Civicsmith itself, which names its own package there. */
const isOurs = ({ who }: Pick<Hop, "who">): boolean => who?.startsWith("@civicsmith/") === true;
/** Whoever published the file that a register's rows were kept from, by its address, which their one hop gives. */
function publisherOf({ route, hops }: Receipt): string | null {
  const locator = route === "register_part" ? hops[0]?.asserts.locator : undefined;
  return locator?.locator === "address" ? (/^https?:\/\/([^/?#]+)/.exec(locator.address)?.[1] ?? null) : null;
}
/** The custody of what came from no person: each hop from its origin to the team, and who brought it in. A hop whose
 *  maker the record doesn't tell in a way the case may repeat reads `unrecorded`, never a guess. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
function hopsStated(making: Making, receipt: Receipt, at: Instant): readonly CustodyHop[] {
  const { by, source, fetched, route } = receipt;
  const publisher = publisherOf(receipt);
  const hops = receipt.hops.toReversed().flatMap((hop): CustodyHop[] => {
    const when = hop.asserts.at === null ? null : making.moment(isOurs(hop) && at !== receipt.at ? at : hop.asserts.at);
    if (hop.who === by) return [];
    const did = isOurs(hop) ? MADE_BY_US[route] : HOPS[kindOf(hop)];
    if (hop.who === null || did === undefined) return [{ who: "unrecorded", did: did ?? "handled it", at: when }];
    if (!isOurs(hop)) return [{ who: { named: hop.who }, did, at: when }];
    const kept = { who: { named: US }, did, at: when };
    return publisher === null ? [kept] : [{ who: { named: publisher }, did: PUBLISHED_ROWS, at: when }, kept];
  });
  // What the system took in by itself, no member did.
  if (receipt.class === "scheduler") {
    const [first] = receipt.hops;
    const isKept = first !== undefined && isOurs(first);
    return isKept ? hops : [...hops, { who: { named: US }, did: TOOK_IN, at: making.moment(at) }];
  }
  const isMade = !fetched && source === null && route === "in_person";
  return [...hops, { who: { member: making.creditOf(by) }, did: isMade ? MADE : TOOK_IN, at: making.moment(at) }];
}

/** When a case says that the team took in what no person gave: as its receipt has it, or, where that was made before the
 *  arrival that is told, as that one. Rows kept of a register's file, before somebody else brought the same file, would
 *  tell that the team had it already from a person who isn't named. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function toldAt({ timestamps, handed }: Stated["source"], at: Instant): Instant {
  const first = typeof timestamps === "object" ? (handed?.at ?? timestamps.since) : at;
  return Date.parse(at) < Date.parse(first) ? first : at;
}

/** Gives in the place of each instant that the record states of a document the one at which it came as the case tells
 *  it, where somebody who may not be named gave it as well: what was done to it before then, and since, can tell when
 *  they did. `null` is of an arrival that the case can't tell. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
const asItCame = (
  { timestamps, withheld }: Stated["source"],
  came: { readonly at: Instant; readonly by: Actor | null } | null,
): AsItCame => {
  // Of a source that isn't named the days alone are told; and where all may be, everything as it was.
  if (timestamps === "any" || withheld) return { when: (at) => at, notBefore: (at) => at, isOfIt: () => true };
  const since = came?.at ?? (timestamps === "day_end" ? null : timestamps.since);
  if (since === null) throw new TypeError("case-checks: a document of a named source has no arrival of theirs");
  const notBefore = (at: Instant): Instant => (Date.parse(at) < Date.parse(since) ? since : at);
  return {
    when: () => since,
    notBefore,
    isOfIt: ({ by, at }) => by === came?.by && Date.parse(at) >= Date.parse(since),
  };
};
/** `notBefore` is of what a member did with the document: one done sooner would tell that the team had it from somebody
 *  else, and is told as of the arrival. `isOfIt` is whether a signed account of a capture is of the arrival that the case
 *  tells: another's, or one signed before, is of how somebody else's came, and isn't told. */
type AsItCame = {
  readonly when: (at: Instant) => Instant;
  readonly notBefore: (at: Instant) => Instant;
  readonly isOfIt: (account: { readonly by: Actor; readonly at: Instant }) => boolean;
};
/** The receipt of the arrival that a case tells, of a document whose source isn't withheld: one that nobody gave; else,
 *  of those that somebody did, one that came as the arrival told did, inside another document or by itself, so that
 *  nothing is told of how somebody else's came. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function toldBy(receipts: readonly Receipt[], handed: Stated["source"]["handed"]): Receipt | null {
  const like = (each: Receipt): boolean => handed !== null && each.hops.some(isOurs) === handed.inside;
  const since = (each: Receipt): boolean => handed !== null && Date.parse(each.at) >= Date.parse(handed.at);
  return (
    receipts.find((each) => !isGiven(each)) ??
    receipts.find((each) => like(each) && since(each)) ??
    receipts.find(like) ??
    null
  );
}

/** The custody of what an office gave, or a member took from a public place, as they said: who gave it, and who brought
 *  it in. What the member wrote of it as they did is never repeated, since it may name somebody, but for the office's
 *  name. An arrival that the case can't tell of reads `unrecorded`, and nothing of it is told. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function handedStated(making: Making, { source }: Stated, receipt: Receipt): readonly CustodyHop[] {
  const { handed } = source;
  if (handed === null || handed.by === null) return [{ who: "unrecorded", did: "handled it", at: null }];
  const { at, by, office } = handed;
  // When an archive was opened can tell when somebody who may not be named had sent it; and that it isn't told would
  // tell that there is one, were it told elsewhere.
  const cut = receipt.hops.toReversed().flatMap((hop): CustodyHop[] => {
    const did = isOurs(hop) ? MADE_BY_US[receipt.route] : undefined;
    return did === undefined ? [] : [{ who: { named: US }, did, at: null }];
  });
  const took = { who: { member: making.creditOf(by) }, at: making.moment(at) };
  return office === null
    ? [{ ...took, did: TOOK_FROM_PUBLIC }, ...cut]
    : [{ who: { named: office }, did: GAVE, at: null }, { ...took, did: TOOK_IN }, ...cut];
}

/** Who a document is from, where that may be named: a source by what lets the case show them; else the site that
 *  published it, the office that gave it, or the member who made it. What a member wrote of whoever gave it is told of
 *  nobody here: it is the team that has it from a public place. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
async function namedStated(making: Making, one: Stated, receipt: Receipt) {
  if (one.source.rests === "no_source") {
    const publisher = publisherOf(receipt);
    if (publisher !== null) return { named: publisher, basis: "published_it" } as const;
    if (isGiven(receipt)) {
      const office = one.source.handed?.office ?? null;
      return office === null
        ? ({ named: THE_TEAM, basis: "consent" } as const)
        : ({ named: office, basis: "gave_it" } as const);
    }
    const origin = receipt.hops.toReversed().find((hop) => !isOurs(hop));
    // A redacted copy that Civicsmith made says nothing of where the original came from.
    if (origin === undefined && receipt.route === "redacted") return { named: THE_TEAM, basis: "consent" } as const;
    if (origin?.who == null) return null;
    if (origin.who !== receipt.by) return { named: origin.who, basis: "published_it" } as const;
    const credit = making.creditOf(receipt.by);
    return { named: "name" in credit ? credit.name : MEMBER_UNNAMED, basis: "consent" } as const;
  }
  const shown = one.source.sources.flatMap((source) => source.shown);
  const name = shown.find(({ is }) => is === "name") ?? shown.find(({ is }) => is === "pseudonym");
  if (name === undefined) return null;
  if (name.basis === "consent") return { named: name.value, basis: "consent" } as const;
  const { where } = name;
  if ("address" in where) return { named: name.value, basis: "already_public", citation: where.address } as const;
  const cited = await call(making.state.given.ops, making.ctx, heldDocument, { document: where.document });
  if (!cited.ok || cited.value.address === null) return null;
  const { address } = cited.value;
  const its = making.stated(where.document);
  const citation = its === null ? addressFree(making, address) : originTold(making, its, address);
  return { named: name.value, basis: "already_public", citation } as const;
}

/** An unnamed source of a document: withheld, how they know, what shows it genuine, and their receipts. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function unnamedStated(making: Making, one: Stated) {
  const { genuine, sources } = one.source;
  if (genuine !== null && genuine.shown.who === null) making.want({ want: "genuine_stated", document: one.material });
  return {
    ...relayedStated(making, one),
    genuine: genuine === null || genuine.shown.who === null ? null : genuine.shown,
    receipts: sources.flatMap(({ receipts }) => receipts),
  };
}
function relayedStated(making: Making, one: Stated) {
  const { howTheyKnow } = one.source;
  if (howTheyKnow === null) making.want({ want: "how_they_know", material: one.material });
  return { withheld: true, reason: NOT_NAMED, knows: howTheyKnow } as const;
}

/** That an owner relies on a document nothing outside the team vouches for: wanted until one says why. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
function selfAttestedOf(making: Making, one: Stated, told: AsItCame): SelfAttested | null {
  const { lacking, askedAgain, waits, archiveUnasked } = one.confirmed;
  const { material } = one;
  const { state, project, prepared } = making;
  const { draft } = making.asked.draft;
  const of = { kind: "self_attested", thing: material, finding: "" } as const;
  const how = shownLacking(making, one);
  if (prepared !== null) {
    // What a case prepared could not show then it says still, whatever came of asking since.
    const act = acknowledgedIn(state, project, prepared.acknowledged, of);
    if (act === null) return null;
    making.rests.acknowledged.push(act.act);
    return stated(making, one, act, told);
  }
  if (lacking.length === 0) return null;
  // An archive's copy that nobody had asked for isn't asked for again, so it holds no acknowledgment back.
  const isOnlyUnasked = archiveUnasked && !lacking.includes("timestamp");
  making.acknowledgeable.set(thingKey(of), { ...how, asked: askedAgain !== null || waits || isOnlyUnasked });
  const standing = standingOf(state, project, draft, of, how);
  if (standing.is !== "stands" || standing.of.reason === null) {
    making.want({ want: "self_attested_acknowledged", document: material, lacking, askedAgain, shown: how.shown });
    return null;
  }
  making.rests.acknowledged.push(standing.of.act);
  return stated(making, one, standing.of, told);
}
const stated = (
  making: Making,
  one: Stated,
  { by, at, reason }: AcknowledgedAct,
  { notBefore }: AsItCame,
): SelfAttested =>
  dated(
    making,
    one.source.withheld,
  )({
    ...{ by: making.creditOf(by), at: notBefore(at), reason: reason ?? "" },
  }) as SelfAttested;

// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
function releasedStated(release: Stated["releases"][number], { notBefore }: AsItCame): ReleasedFromHold {
  const found = release.findings.map(({ engine, is, name }) => ({ engine, is, name }));
  const alike = { day: dayOf(notBefore(release.at)), found };
  return release.how === "members"
    ? { ...alike, how: "members", reasons: [release.words[0].reason, release.words[1].reason] }
    : { ...alike, how: "second_engine", engine: release.engine };
}

// ---- an observation ----

/** A member's own account: they vouch for it first, credited as they chose. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
async function observationStated(making: Making, one: Stated, alike: Alike): Promise<CopyMaterial | null> {
  const read = await call(making.state.given.ops, making.ctx, readObservation, { observation: one.material });
  if (!read.ok) return null;
  const { by, at } = read.value;
  const { withheld, sources } = one.source;
  const on = dated(making, withheld);
  const credit = making.credit({ observation: read.value.observation });
  const word: Omit<MemberAttestation, "at"> = { by: "member", credit, signed: null };
  const knowsSource = sources.some(({ said }) => said.some((each) => each.by === by && each.knows));
  return {
    ...alike,
    is: "observation",
    title: null,
    custody: [on({ who: { member: credit }, did: WROTE, at })],
    author: null,
    source: withheld ? relayedStated(making, one) : null,
    origin: null,
    archivedCopy: null,
    attestations: [
      { ...on({ ...word, at }), ...(withheld ? { knowsSource } : {}) },
      ...one.confirmed.shown,
      on({ by: "project", at }),
      { by: "team" },
    ],
    ...(withheld ? { earlierTimestamp: one.confirmed.earlier ?? "none" } : {}),
  } as unknown as CopyMaterial;
}
