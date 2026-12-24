// Each document and observation of a case as the case states it: how it travels, under which fingerprint, with whose
// word and through whose hands; and what of it is still wanted. Whether its source is withheld is judged first.
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import { type PassagePart, passageParts, textStatesOf } from "@civicsmith/intake-acquisition";
import {
  arrivalsOf,
  type CaptureAccount,
  captureAccounts,
  gradeOf,
  type HeldDocument,
  heldDocuments,
  partsOf,
} from "@civicsmith/intake-capture";
import type { HoldRelease } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { authoritiesHeld, type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type CaseDay,
  type CaseMoment,
  type Credit,
  type CustodyHop,
  type CustodyHopByDay,
  dayOf,
  type ExtractedUnit,
  type Material,
  type RegisterExtract,
  type ReleasedFromHold,
  type StandardAccess,
  type Travels,
  writeExtractedText,
} from "@civicsmith/slice-case-document";
import {
  type Carried,
  carry,
  coveredText,
  observationsNamed,
  originalSeal,
  readObservation,
  type ToCover,
} from "@civicsmith/slice-content";
import { whereIs } from "@civicsmith/slice-publication";
import { extractOf, type RowExtract } from "@civicsmith/slice-registers";
import type { CaseNotice, CaseWant, DocumentShown, LeavesOut } from "../contract.ts";
import { ackOf, askedAgainAt, knowsOf, ofDocument, partsAgainOf } from "./acks.ts";
import { lacksOf, leftOutOf, type Vouched, vouchedFor } from "./attest.ts";
import { besideInArchives, inBatches, isObservation } from "./carried.ts";
import { asCredit, type Contribution, type Credits, vouchersOf } from "./credit-rows.ts";
import type { DocumentIn } from "./gather.ts";
import { type Home, homeOf, lookedThrough } from "./home.ts";
import { type Attributed, attributedOf } from "./sources.ts";
import type { Shelf } from "./state.ts";
import { keyOf, plain } from "./values.ts";
import * as W from "./wording.ts";

type AnyMaterial = Material;
type DocumentMaterial = Extract<Material, { readonly is: "document" | "photo" | "member_document" }>;

/** One document or observation as it is stated; what is wanted of it, and shown; and what this package judges it by
 *  again. `isPlaceheld` says that some of it stands in for what is still wanted, so what the format's checks find of
 *  that alone is not a fault. */
export type Stated = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly material: AnyMaterial;
  readonly relied: boolean;
  readonly isWithheld: boolean;
  readonly isPlaceheld: boolean;
  readonly home: Home | null;
  readonly covers: readonly ToCover[];
  readonly carried: Carried | null;
  readonly container: Id<string> | null;
  readonly attributed: Attributed | null;
  readonly shown: DocumentShown;
  readonly names: readonly string[];
  readonly registers: readonly RowExtract[];
};
export type Materials = {
  readonly stated: ReadonlyMap<Id<string>, Stated>;
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  /** The documents that can't be stated at all: not seen, not told of, or with no capture. */
  readonly unstated: ReadonlyMap<Id<string>, "unseen" | "unread">;
  /** The documents out of use, which are stated all the same so that what rests on them can be told. */
  readonly held: ReadonlySet<Id<string>>;
};

/** What the materials are composed under. */
export type Composing = {
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly draft: string;
  readonly credits: Credits;
  readonly credit: (member: Actor) => Credit;
  /** The days unnamed material came in, and how an instant is stated beside them. */
  readonly days: ReadonlySet<CaseDay>;
  readonly moment: (at: Instant) => CaseMoment;
  readonly graded: ReadonlyMap<Id<string>, "A" | "B" | "C">;
  readonly restricted: ReadonlyMap<
    Id<string>,
    { readonly citedAs: string; readonly access: Exclude<StandardAccess, "free"> }
  >;
};

const OWNERS = "owners" as const;
const MEMBERS = "members" as const;

/** The days on which material from an unnamed source came in: of every document whose source the case withholds, and of
 *  every account that relays somebody unnamed. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function daysWithheld(shelf: Shelf, ctx: CallContext, documents: Iterable<DocumentIn>): ReadonlySet<CaseDay> {
  const days = new Set<CaseDay>();
  for (const { document } of documents) {
    if (isObservation(document)) {
      const [held] = observationsNamed(shelf.state.given.contents, ctx, [document]);
      if (held?.relays === "unnamed") days.add(dayOf(held.at));
    } else for (const day of attributedOf(shelf.state, ctx, document)?.days ?? []) days.add(day);
  }
  return days;
}

export async function materialsOf(composing: Composing, documents: readonly DocumentIn[]): Promise<Materials> {
  const { shelf, ctx, draft } = composing;
  const { contents, capturing } = shelf.state.given;
  const stated = new Map<Id<string>, Stated>();
  const wants: CaseWant[] = [];
  const notices: CaseNotice[] = [];
  const unstated = new Map<Id<string>, "unseen" | "unread">();
  const heldFrom = new Set<Id<string>>();
  const papers = documents.filter(({ document }) => !isObservation(document));
  const ids = papers.map(({ document }) => document);
  const held = inBatches(ids, (some) => heldDocuments(capturing, ctx, some));

  // What members decided to cover, in each document and in the files held beside one in its archive, is read first: how
  // a document travels turns on both.
  const homes = new Map<Id<string>, Home | "not_in_use" | "files_unavailable">();
  const beside = await besideInArchives(shelf, ctx, ids);
  for (const document of new Set([...ids, ...beside.filter((one) => lookedThrough(shelf, draft).includes(one))]))
    homes.set(document, await homeOf(shelf, ctx, draft, document));
  const covers = (document: Id<string>): readonly ToCover[] | null => {
    const home = homes.get(document);
    return home === undefined || typeof home === "string" ? null : home.covers();
  };
  const carried: (Carried | null)[] = [];
  for (let at = 0; at < ids.length; at += 200)
    carried.push(...(await carry(contents, ctx, ids.slice(at, at + 200), covers)));

  for (const [at, paper] of papers.entries()) {
    const { document } = paper;
    const facts = held[at] ?? null;
    if (facts === null) unstated.set(document, "unseen");
    if (facts === null || facts.capture === null) {
      if (facts !== null) unstated.set(document, "unread");
      continue;
    }
    const attributed = attributedOf(shelf.state, ctx, document);
    if (attributed === null) {
      unstated.set(document, "unread");
      continue;
    }
    const home = homes.get(document);
    const one = new Paper(
      composing,
      paper,
      facts,
      facts.capture,
      attributed,
      carried[at] ?? null,
      home === undefined || typeof home === "string" ? null : home,
    );
    await one.read();
    if (one.isHeld) heldFrom.add(document);
    stated.set(document, one.state());
    wants.push(...one.wants);
    notices.push(...one.notices);
  }
  for (const observed of documents) {
    if (!isObservation(observed.document)) continue;
    const made = await accountOf(composing, observed);
    if (made === null) unstated.set(observed.document, "unseen");
    else {
      stated.set(observed.document, made.stated);
      wants.push(...made.wants);
      notices.push(...made.notices);
    }
  }
  return { stated, wants, notices, unstated, held: heldFrom };
}

/** One document, read and then stated. */
class Paper {
  readonly wants: CaseWant[] = [];
  readonly notices: CaseNotice[] = [];
  readonly #in: Composing;
  readonly #paper: DocumentIn;
  readonly #facts: HeldDocument;
  readonly #capture: Sha256Hex;
  readonly #attributed: Attributed;
  readonly #carried: Carried | null;
  readonly #home: Home | null;
  #accounts: readonly CaptureAccount[] = [];
  #hasReused = false;
  #rows: readonly RowExtract[] = [];
  #isPlaceheld = false;

  constructor(
    composing: Composing,
    paper: DocumentIn,
    facts: HeldDocument,
    capture: Sha256Hex,
    attributed: Attributed,
    carried: Carried | null,
    home: Home | null,
  ) {
    this.#in = composing;
    this.#paper = paper;
    this.#facts = facts;
    this.#capture = capture;
    this.#attributed = attributed;
    this.#carried = carried;
    this.#home = home;
  }

  get #id(): Id<string> {
    return this.#paper.document;
  }
  get isHeld(): boolean {
    return this.#facts.heldFrom !== null || this.#carried?.as === "held";
  }

  /** Reads what is only answered by waiting: the signed accounts, a page's reused parts, a register's rows. */
  async read(): Promise<void> {
    const { shelf, ctx } = this.#in;
    const { ops, registers } = shelf.state.given;
    const accounts = await call(ops, ctx, captureAccounts, { document: this.#id });
    this.#accounts = accounts.ok ? accounts.value : [];
    if (this.#facts.page !== null)
      for (let after: string | null = null; ; ) {
        const page = await partsIn(shelf, ctx, this.#id, after);
        if (!page.ok) break;
        this.#hasReused ||= page.value.items.some(({ reused }) => reused);
        after = page.value.next;
        if (after === null || this.#hasReused) break;
      }
    if (this.#carried?.as !== "register_extract") return;
    const rows: RowExtract[] = [];
    for (const { place } of this.#paper.cited) {
      const row = await extractOf(registers, ctx, this.#id, place);
      if (row.ok) rows.push(row.value);
    }
    this.#rows = rows;
  }

  #want(want: CaseWant): void {
    this.wants.push(want);
    this.#isPlaceheld = true;
  }

  /** Whether the member supplied the document, by the ways it came: what a file was cut from, served with or redacted
   *  from decides for it. */
  #isSupplied(document: Id<string> = this.#id, depth = 0): boolean {
    const arrivals = arrivalsOf(this.#in.shelf.state.given.capturing, document);
    return !arrivals.some(
      ({ came, from }) =>
        came === "fetched" ||
        came === "register_part" ||
        (from !== null &&
          depth < 8 &&
          ["with_page", "unpacked", "redacted"].includes(came) &&
          !this.#isSupplied(from, depth + 1)),
    );
  }

  /** How the document travels, with what is wanted or told where it can't go as it should. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  #travels(): Travels {
    const document = this.#id;
    const carried = this.#carried;
    const alone: Travels = { as: "fingerprint" };
    const restricted = this.#in.restricted.get(document);
    if (restricted !== undefined)
      return this.#paper.relied ? { as: "passages_only", ...restricted, howToRead: W.HOW_TO_READ } : alone;
    if (carried === null) return this.#left("not_whole", { told: MEMBERS, want: "home_details_check", document });
    switch (carried.as) {
      case "whole":
        return carried.is === "observation" || carried.container === null || !carried.container.travels
          ? { as: "whole", container: null }
          : { as: "whole", container: carried.container.capture };
      case "photo_copy":
        return {
          as: "photo_copy",
          copy: carried.copy.digest,
          pixels: carried.copy.pixels,
          covered: carried.copy.covered,
        };
      case "cleaned_copy":
        return { as: "cleaned_copy", copy: carried.copy, nothingToClean: carried.same };
      case "covered_copy":
        return {
          as: "covered_copy",
          copy: carried.copy.digest,
          covered: carried.copy.covered,
          leftOut: carried.copy.leftOut,
        };
      case "register_extract":
        return { as: "register_extract", rows: this.#extracts() };
      case "waiting":
        return carried.is === "photo"
          ? this.#must({ told: MEMBERS, want: "copy", document })
          : this.#left("copy_waiting", { told: MEMBERS, want: "copy", document });
      case "unchecked":
        return this.#must({
          told: MEMBERS,
          want: carried.is === "photo" ? "photo_check" : "home_details_check",
          document,
        });
      case "cannot":
        if (carried.is === "photo")
          return this.#must({ told: MEMBERS, want: "other_material", document, why: carried.why });
        if (carried.is === "covered")
          return this.#left("copy_unmade", { told: MEMBERS, want: "cover", document, why: plain<never>(carried.why) });
        if (carried.is === "member_document")
          return this.#left("copy_unmade", { told: MEMBERS, want: "other_material", document, why: carried.why });
        return this.#left("not_whole", null);
      case "held":
        return alone;
    }
  }
  #must(want: CaseWant): Travels {
    this.#want(want);
    return { as: "fingerprint" };
  }
  /** What a relied-on finding needs is wanted; what only supports goes by its fingerprint, and the owner is told. */
  #left(why: Extract<CaseNotice, { readonly notice: "not_included" }>["why"], want: CaseWant | null): Travels {
    if (this.#paper.relied) {
      if (want !== null) this.#want(want);
    } else this.notices.push({ notice: "not_included", document: this.#id, why });
    return { as: "fingerprint" };
  }
  #extracts(): readonly RegisterExtract[] {
    const { moment } = this.#in;
    return this.#rows.map((row, at): RegisterExtract => {
      const { origin } = row.source;
      return {
        address: this.#paper.cited[at]?.address as RegisterExtract["address"],
        register: row.register,
        cells: row.cells,
        leftOut: row.leftOut,
        file: {
          origin:
            origin.came === "served" ? { ...origin, at: moment(origin.at) } : { ...origin, at: moment(origin.at) },
          inside: row.source.inside,
          bytes: row.source.bytes,
          sha256: row.source.sha256,
          of: row.source.of,
        },
        line: row.line,
        standing:
          row.standing.standing === "stands" ? row.standing : { ...row.standing, since: moment(row.standing.since) },
        laterVersion: row.laterVersion,
        useLimit: row.useLimit,
      };
    });
  }

  get #isPhoto(): boolean {
    const carried = this.#carried;
    return (
      carried?.as === "photo_copy" ||
      (carried !== null && "is" in carried && carried.is === "photo") ||
      (this.#facts.mediaType?.startsWith("image/") ?? false)
    );
  }

  /** Whether the fingerprint stated is a sealed one: of every copy that is not the file itself, and of what goes by its
   *  fingerprint alone where a copy of it would leave something out. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  #isSealed(travels: Travels): boolean {
    switch (travels.as) {
      case "photo_copy":
      case "covered_copy":
        return true;
      case "cleaned_copy":
        return !travels.nothingToClean;
      case "fingerprint":
      case "passages_only": {
        const holdsPerson =
          this.#home !== null &&
          (this.#home.looked.printed.details.length > 0 || (this.#home.kept?.marked.length ?? 0) > 0);
        const holdsNothing = this.#carried?.as === "cleaned_copy" && this.#carried.same;
        return this.#isPhoto || holdsPerson || (this.#isSupplied() && !holdsNothing);
      }
      default:
        return false;
    }
  }

  /** The text the case carries with the document: its own where it travels whole, the copy's where something is covered. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  #text(travels: Travels): Sha256Hex | null {
    const units = unitsOf(this.#in.shelf, this.#in.ctx, this.#paper, travels);
    return units === null ? null : sha256(writeExtractedText(units));
  }

  state(): Stated {
    const { shelf, ctx, draft, credits, credit, moment, days } = this.#in;
    const document = this.#id;
    const { told, isWithheld } = this.#attributed;
    const travels = this.#travels();
    const isSealed = this.#isSealed(travels);
    const seal = isSealed ? originalSeal(shelf.state.given.contents, ctx, document) : null;
    const stated = seal?.ok === true ? seal.value.fingerprint : this.#capture;
    const leftOut = leftOutOf(shelf, draft, document);
    const vouched = vouchedFor(
      shelf,
      ctx,
      { document, capture: this.#capture, sealed: seal?.ok === true ? seal.value.fingerprint : null },
      told.timestamps,
    );
    // Of several, one dated on no day an unnamed source's material came in is stated before one that is.
    const stamp = leftOut.has("timestamp")
      ? undefined
      : (vouched.stamps.find(({ states }) => isWithheld || !days.has(dayOf(states))) ?? vouched.stamps[0]);
    const receipts = this.#receipts();
    const common = {
      sha256: stated,
      document,
      title: this.#facts.name,
      text: this.#text(travels),
      travels,
      captureGrade: this.#grade(),
      releases: this.#releases(),
      sealed: isSealed,
      leftVisible: (this.#home?.leftVisible() ?? []).map(({ what, reason }) => ({ what, reason })),
    };
    const material = isWithheld
      ? this.#unnamed(common, vouched, stamp, receipts)
      : this.#named(common, vouched, stamp, receipts, leftOut);
    const lacking = lacksOf(material);
    const ack = ackOf(shelf, draft, ofDocument(document));
    const shownAs = sha256(keyOf([document, stated, lacking])) as string as DocumentShown["document"] & string;
    const isAcked = ack !== null && ack.shown === shownAs && lacking.length > 0 && this.#paper.relied;
    const selfAttested = isAcked && ack.reason !== null ? { by: credit(ack.by), at: ack.at, reason: ack.reason } : null;
    if (this.#paper.relied && lacking.length > 0 && selfAttested === null)
      this.#want({
        told: OWNERS,
        want: "self_attested_acknowledged",
        document,
        lacking,
        askedAgain: askedAgainAt(shelf, draft, document),
        shown: shownAs as never,
      });
    const parts = partsAgainOf(shelf, draft, document);
    if (this.#hasReused && parts === null) this.wants.push({ told: MEMBERS, want: "parts_asked_again", document });
    this.#tell(travels, isSealed, vouched, leftOut, stamp !== undefined);
    const whole = (
      isWithheld
        ? {
            ...material,
            selfAttested:
              selfAttested === null
                ? null
                : { by: selfAttested.by, day: dayOf(selfAttested.at), reason: selfAttested.reason },
          }
        : { ...material, selfAttested: selfAttested === null ? null : { ...selfAttested, at: moment(selfAttested.at) } }
    ) as DocumentMaterial;
    void credits;
    return {
      document,
      capture: this.#capture,
      material: whole,
      relied: this.#paper.relied,
      isWithheld,
      isPlaceheld: this.#isPlaceheld,
      home: this.#home,
      covers: this.#home?.covers() ?? [],
      carried: this.#carried,
      container: travels.as === "whole" && travels.container !== null ? this.#facts.cutFrom : null,
      attributed: this.#attributed,
      shown: {
        document,
        grade: common.captureGrade === "A" ? null : common.captureGrade,
        coAttested: lacking.length === 0,
        lacking,
        acknowledged: isAcked && ack.reason !== null ? { by: ack.by, at: ack.at, reason: ack.reason } : null,
        parts,
        accounts: this.#accounts.map(({ words, at, signature }) => ({
          words,
          at,
          inTheCase: material.attestations.some((one) => one.by === "member" && one.signed?.signature === signature),
        })),
      },
      names: [...new Set(this.#rows.flatMap(({ names }) => names))],
      registers: this.#rows,
    };
  }

  /** The record's own letter for how the copy was obtained, as the legs that rest on it were graded by. */
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  #grade(): "A" | "B" | "C" | null {
    const bound = this.#in.graded.get(this.#id);
    if (bound !== undefined) return bound;
    const note = gradeOf(this.#in.shelf.state.given.capturing, this.#in.ctx, this.#id);
    return note.ok ? note.value.letter : null;
  }

  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  #releases(): readonly ReleasedFromHold[] {
    const [text] = textStatesOf(this.#in.shelf.state.given.acquiring, this.#in.ctx, [this.#id]);
    const releases = (text?.releases ?? []) as readonly HoldRelease[];
    if (releases.length > 0)
      this.notices.push({ notice: "released_from_hold", document: this.#id, releases: plain<never>(releases) });
    return releases.map((one): ReleasedFromHold => {
      const released = {
        day: dayOf(one.at),
        found: one.findings.map(({ engine, is, name }) => ({ engine, is, name })),
      };
      return one.how === "members"
        ? { ...released, how: "members", reasons: [one.words[0].reason, one.words[1].reason] }
        : { ...released, how: "second_engine", engine: one.engine };
    });
  }

  /** The receipt whose chain the case states, the first the call may see: of a document that somebody gave and that also
   *  came from nobody, one of the latter, so that nothing is told of whoever gave it. */
  // canon:b89akp — The fence sits on the provenance chain, and every hop names who
  #receipts(): readonly Receipt[] {
    const all = receiptsOf(this.#in.shelf.state.given.provenance, this.#in.ctx, this.#capture).filter(
      ({ document }) => document === this.#id,
    );
    if (this.#attributed.told.rests !== "no_source") return all;
    const ofNobody = all.filter(({ source }) => source === null || source.source === "own_browser");
    return ofNobody.length === 0 ? all.slice(0, 0) : ofNobody;
  }

  #hops(
    receipt: Receipt | undefined,
  ): readonly { readonly who: CustodyHopByDay["who"]; readonly did: string; readonly at: Instant | null }[] {
    if (receipt === undefined) return [];
    const { route, source, hops, at, by } = receipt;
    const isGiven = source !== null && source.source !== "own_browser";
    const { isWithheld, named } = this.#attributed;
    const { credit } = this.#in;
    const outer = hops.map(({ who, asserts }) => ({
      // The words a member stated of a giver, and a knock's receipt, never stand in a case.
      who: isGiven
        ? isWithheld || named === null
          ? ({ withheld: true, reason: W.WITHHELD } as const)
          : { named: named.named }
        : who === by
          ? { member: credit(by) }
          : who === null
            ? ("unrecorded" as const)
            : { named: who },
      did: W.CAME[route],
      at: asserts.at,
    }));
    const isOwn = route === "in_person";
    const did = receipt.fetched ? W.FETCHED : W.RECEIVED;
    return isOwn ? outer : [...outer, { who: { member: credit(by) }, did, at }];
  }

  #named(
    common: Omit<
      DocumentMaterial,
      "is" | "custody" | "author" | "source" | "origin" | "archivedCopy" | "attestations" | "selfAttested"
    >,
    vouched: Vouched,
    stamp: Vouched["stamps"][number] | undefined,
    receipts: readonly Receipt[],
    leftOut: ReadonlySet<LeavesOut>,
  ): DocumentMaterial {
    const { moment, credit } = this.#in;
    const receipt = receipts[0];
    const archive = leftOut.has("archived_copy") ? undefined : vouched.archives[0];
    const origin = this.#facts.address;
    const signs = leftOut.has("signed_accounts") || common.sealed ? [] : this.#accounts;
    return {
      ...common,
      is: this.#isPhoto ? "photo" : this.#isSupplied() ? "member_document" : "document",
      custody: this.#hops(receipt).map(
        (hop): CustodyHop => ({
          ...hop,
          who: hop.who as CustodyHop["who"],
          at: hop.at === null ? null : moment(hop.at),
        }),
      ),
      author: this.#author(false) as never,
      source: this.#attributed.named ?? this.#publisher(receipt),
      origin,
      archivedCopy: archive?.copy ?? null,
      attestations: [
        ...signs.flatMap((one) => {
          const as = credit(one.by);
          return as.level === "name"
            ? [
                {
                  by: "member" as const,
                  at: moment(one.at),
                  credit: as as { level: "name"; name: string },
                  signed: { statement: one.words, signature: one.signature },
                },
              ]
            : [];
        }),
        ...(stamp === undefined
          ? []
          : [{ by: "timestamp" as const, authority: stamp.service, at: moment(stamp.states), token: stamp.token }]),
        ...(archive === undefined ? [] : [{ by: "archive" as const, locator: archive.copy, at: moment(archive.at) }]),
        { by: "project" as const, at: moment(this.#facts.entered) },
        { by: "team" as const },
      ],
      selfAttested: null,
    } as DocumentMaterial;
  }
  /** Who published a document that no person gave: the host that served it, or the member who made it. */
  #publisher(receipt: Receipt | undefined): { readonly named: string; readonly basis: "published_it" | "consent" } {
    if (receipt === undefined) return { named: this.#facts.address ?? this.#id, basis: "published_it" };
    const who = receipt.hops[0]?.who ?? null;
    if (receipt.route !== "in_person" && who !== null && who !== receipt.by)
      return { named: who, basis: "published_it" };
    const made = this.#in.credit(receipt.by);
    return { named: "name" in made ? made.name : "A member of the team", basis: "consent" };
  }

  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  #author(isByDay: boolean) {
    const [authority] = authoritiesHeld(this.#in.shelf.state.given.provenance, [
      { document: this.#id, capture: this.#capture },
    ]);
    if (authority?.status === "determined") return { named: authority.issuer };
    const at = authority?.at ?? this.#facts.entered;
    return isByDay
      ? { undetermined: true as const, day: dayOf(at), basis: W.NOT_DETERMINED }
      : { undetermined: true as const, asOf: this.#in.moment(at), basis: W.NOT_DETERMINED };
  }

  /** A document whose source is withheld, every when by the day. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  #unnamed(
    common: Omit<
      DocumentMaterial,
      "is" | "custody" | "author" | "source" | "origin" | "archivedCopy" | "attestations" | "selfAttested"
    >,
    vouched: Vouched,
    stamp: Vouched["stamps"][number] | undefined,
    receipts: readonly Receipt[],
  ): DocumentMaterial {
    const { shelf, draft, credits } = this.#in;
    const document = this.#id;
    const { told, genuine, knowers, unsaid, days } = this.#attributed;
    const knows = knowsOf(shelf, draft, document);
    if (knows === null) this.#want({ told: OWNERS, want: "how_they_know", material: document });
    if (unsaid.length > 0) this.wants.push({ told: OWNERS, want: "knows_source", document });
    const accounts = common.sealed || leftOutOf(shelf, draft, document).has("signed_accounts") ? [] : this.#accounts;
    const vouchers = vouchersOf(this.#attributed).map((member) => {
      const inForce = credits.of({ key: `attested ${document}`, member });
      const credit = asCredit(inForce);
      const signed = credit.level === "name" ? accounts.find(({ by }) => by === member) : undefined;
      return {
        by: "member" as const,
        day: (days[0] ?? dayOf(this.#facts.entered)) as CaseDay,
        credit,
        signed: signed === undefined ? null : { statement: signed.words, signature: signed.signature },
        knowsSource: knowers.includes(member),
      };
    });
    return {
      ...common,
      is: this.#isPhoto ? "photo" : "member_document",
      custody: this.#hops(receipts[0]).map(
        ({ who, did, at }): CustodyHopByDay => ({ who, did, day: at === null ? null : dayOf(at) }),
      ),
      author: this.#author(true) as never,
      source: {
        withheld: true,
        reason: W.WITHHELD,
        knows: knows ?? { notSafeToSay: true },
        genuine: genuine?.shown ?? null,
        receipts: told.sources.flatMap((one) =>
          one.receipts.map(({ fingerprint, day }) => ({ fingerprint, day: day as CaseDay })),
        ),
      },
      origin: null,
      archivedCopy: null,
      attestations: [
        ...vouchers,
        ...(stamp === undefined
          ? []
          : [{ by: "timestamp" as const, authority: stamp.service, day: dayOf(stamp.states), token: stamp.token }]),
        { by: "project" as const, day: dayOf(this.#facts.entered) },
        { by: "team" as const },
      ],
      selfAttested: null,
      earlierTimestamp: vouched.hasOther || leftOutOf(shelf, draft, document).has("timestamp") ? "left_out" : "none",
    } as DocumentMaterial;
  }

  /** What the owner is shown of the document. */
  #tell(
    travels: Travels,
    isSealed: boolean,
    vouched: Vouched,
    leftOut: ReadonlySet<LeavesOut>,
    hasStamp: boolean,
  ): void {
    const document = this.#id;
    const { told, isWithheld, genuine, days } = this.#attributed;
    if (this.#carried?.as === "covered_copy" && travels.as === "covered_copy")
      this.notices.push({
        notice: "covered",
        document,
        covered: travels.covered,
        leftOut: travels.leftOut,
        unread: this.#carried.copy.unread.length > 0,
        publicElsewhere: this.#facts.address !== null || vouched.archives.length > 0,
        fingerprintPublic: isSealed && isNamedPublic(this.#in.shelf, this.#capture),
      });
    for (const { reason, by, at } of this.#home?.leftVisible() ?? [])
      this.notices.push({ notice: "left_visible", document, reason, by, at });
    const shown = isWithheld ? [] : told.sources.flatMap((one) => one.shown);
    if (shown.length > 0) this.notices.push({ notice: "source_shown", document, shown: plain<never>(shown) });
    if (genuine !== null && isWithheld)
      this.notices.push({ notice: "shown_genuine", document, shown: plain<never>(genuine.shown), by: genuine.by });
    // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
    if (arrivalsOf(this.#in.shelf.state.given.capturing, document).some(({ signedIn }) => signedIn === true))
      this.notices.push({ notice: "fetched_signed_in", document });
    const today = dayOf(this.#in.shelf.state.instant());
    if (days.includes(today)) this.notices.push({ notice: "came_in_today", document, day: today });
    if (isWithheld && !hasStamp)
      this.notices.push({
        notice: "no_timestamp_to_show",
        document,
        due: vouched.waits === "waits" || vouched.waits === null ? null : vouched.waits,
      });
    for (const what of [...leftOut].sort()) this.notices.push({ notice: "left_out", document, what });
    const names = [...new Set(this.#rows.flatMap((row) => row.names))];
    if (names.length > 0) this.notices.push({ notice: "names_in_a_row", document, names });
    if (!isWithheld) {
      // What another document's account says may tell the hour an unnamed source's material came in.
      if (this.#in.days.size > 0 && this.#accounts.length > 0)
        this.notices.push({ notice: "judge_by_reading", what: { in: "signed_account", document } });
      return;
    }
    for (const what of ["document_title", "document_words", "how_they_know"] as const)
      this.notices.push({ notice: "judge_by_reading", what: { in: what, document } });
    if (this.#accounts.length > 0)
      this.notices.push({ notice: "judge_by_reading", what: { in: "signed_account", document } });
    if (genuine !== null) this.notices.push({ notice: "judge_by_reading", what: { in: "shown_genuine", document } });
  }
}

export const WHOLE: Extent = Object.freeze({ kind: "document", ref: "document" });

const partsIn = (shelf: Shelf, ctx: CallContext, document: Id<string>, after: string | null) =>
  call(shelf.state.given.ops, ctx, partsOf, { document, after, limit: 200 });

/** The units of a document's text as a case carries them, or `null` where it carries none. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function unitsOf(
  shelf: Shelf,
  ctx: CallContext,
  { document, cited }: Pick<DocumentIn, "document" | "cited">,
  travels: Travels,
): readonly ExtractedUnit[] | null {
  const { acquiring, contents } = shelf.state.given;
  if (travels.as === "covered_copy") {
    const read = coveredText(contents, ctx, document, travels.copy);
    if (!read.ok) return null;
    const { units, leftOut } = read.value;
    // Where a passage quoted stands in a part left out, the text would seem to deny it.
    return cited.some(({ place }) => leftOut.some((out) => extentCovers(out, place) || extentCovers(place, out)))
      ? null
      : units;
  }
  if (travels.as !== "whole") return null;
  const whole = passageParts(acquiring, ctx, document, WHOLE);
  if (!whole.ok) return null;
  const units = [...whole.value].map(unitOf);
  // Words an engine read in a picture stand at the picture's own place alone.
  for (const { place } of cited) {
    if ((place as { readonly kind: string }).kind !== "image") continue;
    const read = passageParts(acquiring, ctx, document, place);
    if (read.ok) units.push(...[...read.value].map(unitOf));
  }
  return units.length === 0 ? null : units;
}
const unitOf = ({ place, text }: PassagePart): ExtractedUnit => ({
  extent: place as unknown as ExtractedUnit["extent"],
  text,
});

/** Whether an edition already published states a capture's own digest. */
const isNamedPublic = (shelf: Shelf, capture: Sha256Hex): boolean => {
  const read = whereIs(shelf.state.given.publication, capture);
  return read.ok ? read.value.length > 0 : read.code === "file_withheld";
};

/** A member's own account, as the case states it. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
async function accountOf(composing: Composing, { document, relied, cited }: DocumentIn) {
  const { shelf, ctx, draft, credits, moment } = composing;
  const { contents, ops } = shelf.state.given;
  const [held] = observationsNamed(contents, ctx, [document]);
  const read = await call(ops, ctx, readObservation, { observation: document });
  if (held == null || !read.ok) return null;
  const wants: CaseWant[] = [];
  const notices: CaseNotice[] = [];
  const contribution: Contribution = { key: `observation ${document}`, member: held.by };
  const credit = asCredit(credits.of(contribution));
  const isRelayed = held.relays === "unnamed";
  const knows = isRelayed ? knowsOf(shelf, draft, document) : null;
  if (isRelayed && knows === null) wants.push({ told: OWNERS, want: "how_they_know", material: document });
  if (isRelayed)
    for (const what of ["observation", "how_they_know"] as const)
      notices.push({ notice: "judge_by_reading", what: { in: what, document } });
  const place = cited[0]?.place ?? WHOLE;
  const text = sha256(writeExtractedText([{ extent: place, text: read.value.words }]));
  const common = {
    sha256: held.capture,
    document,
    title: null,
    text,
    travels: { as: "whole" as const, container: null },
    is: "observation" as const,
    author: null,
    origin: null,
    archivedCopy: null,
  };
  const day = dayOf(held.at);
  const material = (
    isRelayed
      ? {
          ...common,
          custody: [{ who: { member: credit }, did: W.OBSERVED, day }],
          source: { withheld: true, reason: W.WITHHELD, knows: knows ?? { notSafeToSay: true } },
          attestations: [
            { by: "member", day, credit, signed: null, knowsSource: true },
            { by: "project", day },
            { by: "team" },
          ],
          earlierTimestamp: "none",
        }
      : {
          ...common,
          custody: [{ who: { member: credit }, did: W.OBSERVED, at: moment(held.at) }],
          source: null,
          attestations: [
            { by: "member", at: moment(held.at), credit, signed: null },
            { by: "project", at: moment(held.at) },
            { by: "team" },
          ],
        }
  ) as Material;
  const stated: Stated = {
    document,
    capture: held.capture,
    material,
    relied,
    isWithheld: isRelayed,
    isPlaceheld: wants.length > 0,
    home: null,
    covers: [],
    carried: null,
    container: null,
    attributed: null,
    shown: { document, grade: null, coAttested: false, lacking: [], acknowledged: null, parts: null, accounts: [] },
    names: [],
    registers: [],
  };
  return { stated, wants, notices };
}
