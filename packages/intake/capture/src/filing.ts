// The one act by which a file becomes a document, and what is judged before it.

import { keepArrivalPlace, oweAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_LIMITS, keptFiles, nameFile, namingOf } from "@civicsmith/intake-captured-files";
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  normalizeObjectType,
  type Outcome,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { type Fetch, type Receipt, recordReceipt, registerBytes } from "@civicsmith/kernel-provenance";
import { focusOf, heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalRow, arrivalRows, arrivalsAt, insertArrival, isOwnCopy, putNote } from "./arrivals.ts";
import { comingAgain, putAbove } from "./below.ts";
import { ARRIVAL_ID, WORDS_MAX } from "./declare.ts";
import { captureCame, hasGivenWay, markOf } from "./giving-way.ts";
import { gradeHeld, isReceiptSeen, isReceivedLetter, letterKept, noteOf } from "./grade.ts";
import { isPublic } from "./holding.ts";
import { cameBy, fetchOf, howItCame, judgeObserved, namesCapturer, saidOf, servedOf, sourceOf } from "./observed.ts";
import { followsOf, Ready } from "./ready.ts";
import { createBundle } from "./record.ts";
import {
  documentRow,
  Hold,
  heldBy,
  heldRow,
  limitOf,
  nextOf,
  notAway,
  putChanged,
  putDue,
  runIn,
  type State,
  seesDocument,
} from "./state.ts";
import { ARRIVAL, COURSE, DOCUMENT, GAVE_WAY, HOLDING, MATERIAL, PURPOSE } from "./tables.ts";
import { accept, isLine, isWords, refuse, textOrNull } from "./values.ts";

type Limits = readonly Id<string>[];

// ---- what a filing says, judged ----

// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
/** Whether the call may name what a capture is for: a question it sees that is the team's, which a project's own scope
 *  doesn't hold; and a project it sees in full. */
export function isPurposeKnown(state: State, ctx: CallContext, { question, project }: C.Purpose): boolean {
  if (question !== null) {
    const held = heldAndVisible(state.given.record, ctx, question);
    if (!held.ok || held.value.held !== "bundle" || held.value.project !== null) return false;
    if (normalizeObjectType(held.value.type) !== "inquiry") return false;
  }
  if (project === null) return true;
  const { projects } = ctx.sight;
  return projects === "all" ? (state.given.everyProject() as Limits).includes(project) : projects.includes(project);
}

/** Why the projects named can't limit what the call brings, as the record would say it, or `null`. The caller must have
 *  joined each, since a document's limit is a confidence, which one that they only read opens to nobody. In a call of no
 *  member's own, which sees every project, the member behind it must have joined each, and so there must be one. */
export function limitRefused(
  state: State,
  ctx: CallContext,
  projects: Limits,
  member: Actor | null,
): Exclude<C.LimitRefused, C.PublicNotLimited> | null {
  const isNamed = projects.every((one) => typeof one === "string" && one !== "" && one.trim() === one);
  if (projects.length === 0 || !isNamed || new Set(projects).size !== projects.length) return "restriction_malformed";
  const joined = joinedOf(ctx.sight);
  if (joined !== "all") return projects.every((one) => joined.includes(one)) ? null : "restriction_unseen";
  const every = state.given.everyProject() as Limits;
  if (!projects.every((one) => every.includes(one))) return "restriction_not_project";
  return member !== null && projects.every((one) => state.given.joined(one, member)) ? null : "restriction_unseen";
}

/** The member behind a call: the caller of a member's own, else whom the filing names. */
const behindOf = (ctx: CallContext, filing: C.DocumentFiling): Actor | null =>
  filing.member ?? (ctx.class === "interface" ? ctx.caller : null);

/** How deep a document lies within archives, by the receipt whose chain is least deep of those the call may see, as
 *  `kernel/provenance` chooses the one on which it builds; `null` where the call may see none. */
function depthOf(state: State, ctx: CallContext, document: string): number | null {
  const depths = arrivalRows(state, document).flatMap((one) =>
    one.depth !== null && isReceiptSeen(state, ctx, one) ? [one.depth] : [],
  );
  return depths.length === 0 ? null : Math.min(...depths);
}

/** Whether what is said of the document it was cut or made from can be what happened: the bytes are that one's; and a
 *  page's part came with an arrival of the page that is held, by the member that one presented as, from its source or an
 *  archive, and says when an archive took it where one served that arrival and only there. */
function isSourceTold(state: State, observed: C.DocumentFiling["observed"]): boolean {
  const isOf = (document: string, capture: string) => documentRow(state, document)?.capture === capture;
  if (observed.route === "unpacked") return isOf(observed.containerDocument, observed.container);
  if (observed.route === "redacted") return isOf(observed.originalDocument, observed.original);
  if (observed.route !== "with_page") return true;
  const page = arrivalRows(state, observed.pageDocument).find(({ at }) => at === observed.pageArrival.at);
  if (page === undefined || !isOf(observed.pageDocument, observed.page)) return false;
  return (
    page.came === "fetched" &&
    page.by === observed.pageArrival.by &&
    (observed.archivedAt !== null) === (page.route === "archive")
  );
}
/** The member whom a fetch made for this filing presented as, `null` for none. A file of an imported edition was fetched
 *  before, by whoever brought it, who may be another than the member it is filed for, and may have left. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
const fetchingFor = (observed: C.DocumentFiling["observed"]): Actor | null =>
  observed.route === "imported" ? null : (fetchOf(observed)?.onBehalfOf ?? null);
/** Whether what is said of a fetch goes with the rest of the filing: it presented as the member who is behind it, and one
 *  that the caller made signed in names the place. */
function isFetchTold(ctx: CallContext, { observed, member, place }: C.DocumentFiling): boolean {
  const fetch = fetchOf(observed);
  if (fetch === null) return true;
  const by = fetchingFor(observed);
  if (member !== null && by !== null && by !== member) return false;
  return fetch.signedInAs === null || place !== null || ctx.class !== "interface";
}

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
function filingRefused(state: State, ctx: CallContext, filing: C.DocumentFiling): C.FilingRefused | null {
  const { name, mediaType, note, observed, letter, member, limitedTo } = filing;
  if ([name, mediaType].some((line) => line !== null && !isLine(line, WORDS_MAX))) return "words_malformed";
  if (note !== null && !isWords(note, WORDS_MAX)) return "words_malformed";
  if (ctx.class === "assistant") return "assistant_capture";
  const wrong = judgeObserved(ctx, observed, WORDS_MAX);
  if (wrong !== null) return wrong;
  if (!isFetchTold(ctx, filing)) return "observation_malformed";
  if (namesCapturer(observed, [ctx.caller, member])) return "capturer_as_source";

  const came = cameBy(observed);
  const isAuthored = came === "given" || came === "pulled" || came === "own_browser" || came === "in_person";
  if (isAuthored ? !isReceivedLetter(letter) : letter !== null && came !== "imported") return "letter_malformed";
  if (letter !== null && !["A", "B", "C"].includes(letter)) return "letter_malformed";

  const behind = [member, fetchingFor(observed)];
  if (behind.some((one) => one !== null && state.given.activeMember(one) !== true)) return "member_gone";
  const from = sourceOf(observed);
  if (from === null ? limitedTo === "as_source" : !seesDocument(state, ctx, from)) return "document_unknown";
  if (!isSourceTold(state, observed)) return "observation_malformed";
  if (from !== null && (came === "unpacked" || came === "redacted")) {
    // Its receipt rests on one of that document's own, and may tell nobody of one that is kept from them.
    const depth = depthOf(state, ctx, from);
    if (depth === null) return "document_unknown";
    if (came === "unpacked" && depth + 1 > CAPTURE_LIMITS.archiveDepth) return "container_too_deep";
  }
  if (!isPurposeKnown(state, ctx, filing.purpose)) return "purpose_unknown";

  if (limitedTo === "as_source") return null;
  // What was cut from a document, or served with it, tells of it, so no more may see it than see that one.
  const over = from !== null && (came === "unpacked" || came === "with_page") ? limitOf(state, from) : null;
  if (over !== null && !limitedTo?.every((one) => over.includes(one))) return "restriction_malformed";
  if (limitedTo === null) return null;
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  if (isPublicFiling(state, filing)) return "public_not_limited";
  return limitRefused(state, ctx, limitedTo, behindOf(ctx, filing));
}
/** Whether what is filed came by a public way itself, or was made from a document that did. */
function isPublicFiling(state: State, { observed, transport }: C.DocumentFiling): boolean {
  const from = sourceOf(observed);
  return howItCame(observed, transport).public || (from !== null && isPublic(state, from));
}
export const judgeFiling: typeof C.judgeFiling = (hold, ctx, filing) => {
  const refused = filingRefused(Hold.of(hold), ctx, filing);
  return refused === null ? accept(true) : refuse(refused);
};

// ---- which document holds the bytes ----

/** The sight a filing gives a document, and who brought it in as the register of its homes has it. */
type Sight = { readonly limited: Limits | null; readonly broughtBy: Actor | null };
function sightOf(state: State, ctx: CallContext, filing: C.DocumentFiling): Sight {
  const by = behindOf(ctx, filing);
  if (filing.limitedTo !== "as_source") return { limited: filing.limitedTo, broughtBy: by };
  const from = sourceOf(filing.observed);
  if (from === null) throw new TypeError("capture: a filing takes the sight of a document and names none");
  const limited = limitOf(state, from);
  const source = textOrNull(heldRow(state, from).brought_by) as Actor | null;
  // The homes of a limited document are told apart by who brought it in, which its source was by somebody else. One that
  // is open may be limited later, so it too has a member who brought it in, though nobody stands behind this call.
  return { limited, broughtBy: limited === null ? (by ?? source) : source };
}
const sameLimits = (a: Limits | null, b: Limits | null): boolean =>
  a === null || b === null ? a === b : a.length === b.length && a.every((one) => b.includes(one));

/** The home of these bytes that is open to the team, the first to have come, one that holds them still before one that
 *  doesn't; the one of which an arrival of this sight is a second sighting; `null` for none; and the letters limited to
 *  projects whose file of these bytes gave way, of which no arrival is one. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
function homesOf(state: State, capture: string, sight: Sight) {
  // One whose file of these bytes gave way is their home still in the register, and holds them no more: they are told to
  // be its own as they came, to the readers it has, however they are brought in, and nothing brings them back into it.
  const homes = state
    .rows(
      sql`SELECT document, brought_by, 1 AS holds, n FROM ${DOCUMENT} WHERE capture = ${capture} UNION ALL SELECT document, brought_by, 0 AS holds, n FROM ${DOCUMENT} WHERE capture IS NOT ${capture} AND document IN (SELECT document FROM ${GAVE_WAY} WHERE capture = ${capture} OR (covered = 1 AND capture = ${markOf(state, capture)})) ORDER BY holds DESC, n`,
    )
    .map((row) => ({
      document: String(row.document) as C.InformationId,
      broughtBy: textOrNull(row.brought_by),
      limited: limitOf(state, String(row.document)),
      holds: row.holds === 1,
    }));
  const letters = homes.filter(({ limited, holds }) => limited !== null && !holds);
  const open = homes.find(({ limited }) => limited === null) ?? null;
  const same = homes.find(
    (one) =>
      !letters.includes(one) &&
      sameLimits(one.limited, sight.limited) &&
      (sight.limited === null || one.broughtBy === sight.broughtBy),
  );
  return { open: open?.document ?? null, same: same?.document ?? null, letters };
}
/** Whether a member is there to be told what the file is: they give it, pull it, make a document of a page's part or
 *  approve a copy, in a call of their own. What a request brings may be filed in a later call, with nobody there. */
const isMemberThere = (ctx: CallContext, { observed, heldOpenly }: C.DocumentFiling): boolean =>
  ctx.class === "interface" &&
  (["given", "pulled", "own_browser", "in_person", "with_page"].includes(cameBy(observed)) ||
    (observed.route === "redacted" && heldOpenly === "refuse"));
/** An open document that holds the bytes within it, as a file of an archive or a part of a page, `null` for none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function openWithin(state: State, capture: Sha256Hex): C.InformationId | null {
  const within = namingOf(state.given.fileHold, capture).find(
    ({ document, as }) =>
      (as === "entry" || as === "part") && documentRow(state, document) !== null && limitOf(state, document) === null,
  );
  return (within?.document ?? null) as C.InformationId | null;
}

// ---- an arrival, written ----

/** How the fetch of a part, or of what was cut from a document, was directed and signed in, which another arrival
 *  says. */
function asOf(state: State, filing: C.DocumentFiling, page: ArrivalRow | null) {
  const { observed } = filing;
  const fetch = fetchOf(observed);
  const directed = fetch?.directedBy ?? page?.directedBy ?? null;
  if (observed.route === "own_browser") return { directed, signedIn: observed.source.signedInAs !== null };
  if (page !== null) return { directed, signedIn: page.signedIn };
  // The part of a register's file has that file's address, and came to the record as that did.
  const isPart = observed.route === "register_part" && fetch === null;
  const from = observed.route === "unpacked" || isPart ? sourceOf(observed) : null;
  if (from === null) return { directed, signedIn: (fetch?.signedInAs ?? null) !== null };
  const ways = new Set(arrivalRows(state, from).map(({ signedIn }) => signedIn));
  const [way] = ways;
  return { directed, signedIn: ways.size === 1 && way !== undefined ? way : null };
}
/** Whether a person gave it, by an upload or a knock that was pulled, or by the document it was made from. What a member
 *  made or obtained in person nobody gave. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function givenByPerson(state: State, came: ArrivalRow["came"], from: Id<string> | null): boolean {
  if (came === "given" || came === "pulled") return true;
  if (from === null || came === "with_page") return false;
  return arrivalRows(state, from).some(({ given }) => given);
}

type Arriving = {
  readonly document: C.InformationId;
  /** `null` for a document's first arrival. */
  readonly confirmed: C.AlreadyHeld["confirmed"] | null;
  readonly file: C.FileReady["file"];
  readonly filing: C.DocumentFiling;
  /** Whether the bytes it stands for came unprotected, where none came with it. */
  readonly stoodUnprotected?: boolean;
};
/** Records an arrival of a document that is held, with its receipt where it has one of its own, its note, what it was
 *  for and what is owed over it. */
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
function recordArrival(state: State, tx: Transaction, ctx: CallContext, arriving: Arriving) {
  const { document, confirmed, file, filing } = arriving;
  const { observed } = filing;
  const { came, ...how } = howItCame(observed, filing.transport);
  const unprotected = how.unprotected || arriving.stoodUnprotected === true;
  const from = sourceOf(observed);
  const page =
    observed.route === "with_page"
      ? (arrivalRows(state, observed.pageDocument).find(({ at }) => at === observed.pageArrival.at) ?? null)
      : null;
  if (observed.route === "with_page" && page === null)
    throw new TypeError("capture: a page's part names no arrival of its page");
  const by = observed.route === "redacted" ? observed.madeBy : (fetchedFor(observed, page) ?? behindOf(ctx, filing));

  const earlier = arrivalRows(state, document);
  const said = saidOf(filing, by, unprotected);
  // Only the latest receipt can stand for an arrival, since what is owed over it is owed over the latest.
  const latest = earlier.findLast(({ ownReceipt }) => ownReceipt);
  // The team's own copy, brought in again, shows no way in of the letter that was sent: a receipt of it would state a
  // digest of which nothing stays once that copy gives way, and would take with it who brought it and who gave it.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  const isCopy = captureCame(state, document) !== file.capture;
  const stated = !isCopy && latest?.said === said ? latest : null;
  const receipt = !isCopy && stated === null ? receiptOf(state, tx, ctx, arriving, page) : null;
  const at = freeInstant(receipt?.at ?? state.instant(), earlier);
  const { directed, signedIn } = asOf(state, filing, page);
  const letter = letterKept(state, came, filing, behindOf(ctx, filing), from, page?.at ?? null, unprotected);
  const given = givenByPerson(state, came, from);
  const fetched =
    how.fetched || (from !== null && came === "unpacked" && arrivalRows(state, from).some((one) => one.fetched));

  const year = new Date(state.given.clock.now()).getUTCFullYear();
  const id = allocateId(tx, ARRIVAL_ID, year, null);
  if (!id.ok) throw new TypeError(`capture: an arrival was given no name (${id.code})`);
  const arrival = id.value;
  const flag = (value: boolean | null) => (value === null ? null : Number(value));
  const json = (value: unknown) => (value === null ? null : canonicalJson(value as JsonValue));
  const root = receipt === null ? null : rootOf(state, observed, receipt);
  insertArrival(tx, {
    n: nextOf(tx, ARRIVAL),
    arrival,
    document,
    at,
    own_receipt: Number(receipt !== null),
    receipt_at: receipt?.at ?? stated?.receiptAt ?? null,
    came,
    route: observed.route,
    confirmed: confirmed ?? "first",
    caller: ctx.caller,
    by_actor: by,
    asked: filing.asked,
    name: filing.name,
    media_type: filing.mediaType,
    address: how.address,
    normal: how.normal,
    address_cut: 0,
    served_by: how.servedBy,
    served_at: how.servedAt,
    directed: json(directed),
    signed_in: flag(signedIn),
    from_document: from,
    from_copy: came === "unpacked" && from !== null ? Number(isOwnCopy(state, from)) : null,
    depth: receipt === null ? null : came === "unpacked" && from !== null ? 1 + (depthOf(state, ctx, from) ?? 0) : 0,
    page_at: page?.at ?? null,
    letter: letter.letter,
    letter_by: letter.letterBy,
    kept: json(letter.kept),
    unprotected: Number(letter.unprotected),
    fetched: Number(fetched),
    public: Number(isPublicFiling(state, filing)),
    given: Number(given),
    said,
    transport: json(filing.transport),
    copy_said: json(filing.copy),
    root_arrival: root?.arrival ?? null,
    root_address: root?.address ?? null,
    root_by: root?.by ?? null,
    root_signed_in: flag(root?.signedIn ?? null),
  });
  if (came === "unpacked" && from !== null) putAbove(state, tx, document, from, null);
  if (filing.note !== null) putNote(tx, arrival, document, filing.note);
  recordPurpose(state, tx, document, filing.purpose, behindOf(ctx, filing), at);
  // Nothing is owed over bytes that gave way, nor over the team's own copy, and the place they came through is kept.
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  const isGone = hasGivenWay(state, document, file.capture);
  if (isGone || isCopy) {
    const through = { route: observed.route, member: fetchedFor(observed, page), signedIn: signedIn === true };
    keepArrivalPlace(state.given.attesting, tx, document, through, filing.place);
  }
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  if (isGone) return { arrival, at };
  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  nameFile(state.given.fileHold, tx, file.capture, {
    as: "document",
    document,
    name: filing.name,
    mediaType: filing.mediaType,
    fetched,
  });
  if (isCopy) return { arrival, at };
  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  oweAttestations(state.given.attesting, tx, ctx, file.capture, document, filing.archiveSave, {
    givenByPerson: given,
    place: filing.place,
  });
  return { arrival, at };
}
/** The member a fetch presented as, `null` for what was not fetched. */
const fetchedFor = (observed: C.DocumentFiling["observed"], page: ArrivalRow | null): Actor | null =>
  (fetchOf(observed) as Fetch | null)?.onBehalfOf ?? page?.by ?? null;
/** The instant given, or the next at which the document has no arrival yet, so that one instant names one arrival. */
function freeInstant(at: Instant, earlier: readonly ArrivalRow[]): Instant {
  const taken = new Set(earlier.map((one) => Date.parse(one.at)));
  let time = Date.parse(at);
  while (taken.has(time)) time += 1;
  return instantAt(time, "millisecond");
}
/** The arrival by which the receipt of a file cut from an archive says that it came, where that one has an address: of
 *  those of the archive, and those by which the archive's own receipts say that it came, the one whose address the
 *  receipt states. Of several at one address it is one that was fetched as the receipt says; what they differ in still
 *  is not told. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function rootOf(state: State, observed: C.DocumentFiling["observed"], receipt: Receipt): ArrivalRow["root"] {
  if (observed.route !== "unpacked") return null;
  const { fetch, hops } = receipt;
  const stated = hops.flatMap(({ asserts: { locator } }) => (locator.locator === "address" ? [locator.address] : []));
  const ways = arrivalRows(state, observed.containerDocument)
    .filter(({ ownReceipt }) => ownReceipt)
    .flatMap(
      ({ arrival, address, by, signedIn, root }) =>
        root ?? (address === null ? [] : { arrival, address, by, signedIn }),
    )
    .filter(
      ({ address, by, signedIn }) =>
        // A file's inner path may follow the address.
        stated.some((text) => text.startsWith(address)) &&
        (fetch === null || (by === fetch.onBehalfOf && signedIn === (fetch.signedInAs !== null))),
    );
  // Where one address begins another, the longer is the one that is stated.
  const longest = Math.max(...ways.map(({ address }) => address.length));
  const [first, ...rest] = ways.filter(({ address }) => address.length === longest);
  if (first === undefined) return null;
  const isOne = rest.every(({ by, signedIn }) => by === first.by && signedIn === first.signedIn);
  return isOne ? first : { ...first, by: null, signedIn: null };
}
/** Records what provenance keeps of an arrival, and returns its receipt. What it could refuse was judged before anything
 *  was written. */
function receiptOf(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { document, file, filing }: Arriving,
  page: ArrivalRow | null,
): Receipt {
  const { observed } = filing;
  // An arrival of the page with no receipt of its own is known to provenance by the one that states the same.
  const told =
    observed.route === "with_page" && page !== null
      ? { ...observed, pageArrival: { ...observed.pageArrival, at: page.receiptAt ?? page.at } }
      : observed;
  const receipt = recordReceipt(state.given.provenance, tx, ctx, file.capture, document, filing.evidence, told);
  if (!receipt.ok) throw new TypeError(`capture: an arrival had no receipt (${receipt.code})`);
  return receipt.value;
}
// canon:fycvfs — A project's interest in material is a property of the project
export function recordPurpose(
  state: State,
  tx: Transaction,
  document: string,
  { question, project }: C.Purpose,
  asker: Actor | null,
  at: Instant,
): void {
  if (question === null && project === null) return;
  const isKept = state
    .rows(sql`SELECT question, project, asker FROM ${PURPOSE} WHERE document = ${document}`)
    .some((row) => row.question === question && row.project === project && row.asker === asker);
  if (isKept) return;
  runIn(
    tx,
    sql`INSERT INTO ${PURPOSE} (n, document, question, project, asker, at) VALUES (${nextOf(tx, PURPOSE)}, ${document}, ${question}, ${project}, ${asker}, ${at})`,
  );
}

// ---- a new document ----

/** Writes what is kept of a document once, as it is filed: who brought it in and who holds it. */
export function insertDocument(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: C.InformationId,
  of: { readonly capture: string | null; readonly bytes: number | null; readonly uncaptured: string | null },
  broughtBy: Actor | null,
  holder: Actor | null,
  isLimited: boolean,
): void {
  const at = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT} (n, document, capture, bytes, uncaptured, brought_by, out_since, ever_limited) VALUES (${nextOf(tx, DOCUMENT)}, ${document}, ${of.capture}, ${of.bytes}, ${of.uncaptured}, ${broughtBy}, ${of.capture === null ? null : at}, ${Number(isLimited)})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${HOLDING} (n, document, holder, by_actor, at) VALUES (${nextOf(tx, HOLDING)}, ${document}, ${holder}, ${ctx.caller}, ${at})`,
  );
}
/** Keeps whose confidential material a new document was captured from: what the document it came from answers now. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
function keepMaterial(state: State, tx: Transaction, document: C.InformationId, from: Id<string>): void {
  const focus = focusOf(state.given.record, from);
  if (!focus.ok) throw new TypeError(`capture: whose material a document is could not be told (${focus.code})`);
  for (const project of focus.value)
    runIn(tx, sql`INSERT INTO ${MATERIAL} (document, project) VALUES (${document}, ${project})`);
}
/** Dates a document's capture in its course, with the letter it has now and the weighing it came with. */
// canon:rwrmga — Every submission carries its classification and its criticality
export function dateCapture(
  state: State,
  tx: Transaction,
  document: string,
  at: Instant,
  weighing: C.WeighingHeld | null,
): void {
  const { letter } = gradeHeld(state, null, document);
  runIn(
    tx,
    sql`INSERT INTO ${COURSE} (n, document, did, at, by_actor, letter, classification, criticality) VALUES (${nextOf(tx, COURSE)}, ${document}, 'captured', ${at}, ${weighing?.by ?? null}, ${letter}, ${weighing?.classification ?? null}, ${weighing?.criticality ?? null})`,
  );
}

/** The newest document that stands whole at an address and that the call may see. */
const newestAt = (state: State, ctx: CallContext, normal: string | null): C.InformationId | null =>
  normal === null
    ? null
    : (arrivalsAt(state, normal).find(({ document }) => seesDocument(state, ctx, document))?.document ?? null);

type Filed = Outcome<C.Captured | C.AlreadyHeld, C.FilingRefused | C.HeldOpenly | C.LetterAsSent>;
// canon:he108p — No intake path writes the live record directly
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
export const fileDocument: typeof C.fileDocument = (hold, open, ctx, given, filing): Filed => {
  const state = Hold.of(hold);
  notAway(ctx);
  const follows = followsOf(state);
  const ready = Ready.of(given);
  const { file } = ready;
  const refused = filingRefused(state, ctx, filing);
  if (refused !== null) return refuse(refused);
  if (filing.observed.route === "redacted" && filing.observed.original === file.capture)
    return refuse("observation_malformed");
  const sight = sightOf(state, ctx, filing);
  const homes = homesOf(state, file.capture, sight);
  const tx = state.join(open);
  if (sight.limited !== null && filing.heldOpenly === "refuse") {
    const held = homes.open ?? openWithin(state, file.capture);
    if (held !== null) return refuse("held_openly", { items: [held] });
  }
  if (sight.limited !== null && homes.open !== null) {
    return accept(cameOnceMore(state, tx, ctx, homes.open, file, filing.observed));
  }
  if (homes.same !== null) {
    const again = { document: homes.same, confirmed: "same_bytes", file, filing } as const;
    return accept(sightAgain(state, open, tx, ctx, again, ready));
  }
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  if (isMemberThere(ctx, filing)) {
    const seen = homes.letters.find((one) => seesDocument(state, ctx, one.document));
    if (seen !== undefined) return refuse("letter_as_sent", { items: [seen.document] });
  } else {
    // Whoever will read what is filed reads the letter too, so its name tells them nothing that is kept from them.
    const alike = homes.letters.find((one) => sameLimits(one.limited, sight.limited));
    if (alike !== undefined) return accept(cameOnceMore(state, tx, ctx, alike.document, file, filing.observed));
  }

  const earlier = newestAt(state, ctx, howItCame(filing.observed, filing.transport).normal);
  const from = sourceOf(filing.observed);
  const limited =
    sight.limited === null
      ? null
      : filing.limitedTo === "as_source" && from !== null
        ? { as: from }
        : { to: sight.limited };
  const { document } = createBundle(state, tx, ctx, file, limited);
  const holder = filing.limitedTo === "as_source" && from !== null ? heldBy(state, from) : sight.broughtBy;
  insertDocument(state, tx, ctx, document, { ...file, uncaptured: null }, sight.broughtBy, holder, limited !== null);
  if (from !== null) keepMaterial(state, tx, document, from);
  const home = registerBytes(state.given.provenance, tx, ctx, file.capture, document, [], sight.broughtBy ?? undefined);
  if (!home.ok) throw new TypeError(`capture: a document was no home of its bytes (${home.code})`);
  const { arrival, at } = recordArrival(state, tx, ctx, { document, confirmed: null, file, filing });
  dateCapture(state, tx, document, at, filing.weighing);
  const filed = { document, arrival, file, again: false, came: ready.came };
  const page = follows.follow(open, ctx, filed, ready.given);
  return accept({
    outcome: "captured",
    document,
    arrival,
    capture: file.capture,
    grade: noteOf(state, ctx, document),
    page,
    served: servedOf(filing.transport),
    earlier,
  });
};

/** Bytes that would be limited and that the team holds openly, or that a letter came as: no arrival says so, since it
 *  would show the document's readers who gave them. Kept is only from which document they came once more, and how. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function cameOnceMore(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: C.InformationId,
  { capture }: C.FileReady["file"],
  observed: C.DocumentFiling["observed"],
): C.AlreadyHeld {
  const from = sourceOf(observed);
  if (from !== null) putAbove(state, tx, document, from, cameBy(observed));
  const grade = noteOf(state, ctx, document);
  return { outcome: "already_held", document, arrival: null, capture, confirmed: "same_bytes", served: null, grade };
}

/** A second sighting: another arrival of a document that is held, and what follows it. */
// canon:xpn043 — A member is told in one sentence that the document is already held, and never asked to adjudicate it
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
function sightAgain(
  state: State,
  open: Transaction,
  tx: Transaction,
  ctx: CallContext,
  again: Arriving & { readonly confirmed: C.AlreadyHeld["confirmed"] },
  ready: Ready | null,
): C.AlreadyHeld {
  const { document, confirmed, file, filing } = again;
  const came = comingAgain(state, document);
  const { arrival, at } = recordArrival(state, tx, ctx, again);
  came(tx, { arrival, at });
  putChanged(tx, document);
  putDue(tx, document);
  const filed = { document, arrival, file, again: true, came: ready?.came ?? "unchanged" } as const;
  if (!hasGivenWay(state, document, file.capture)) followsOf(state).follow(open, ctx, filed, ready?.given ?? null);
  return {
    outcome: "already_held",
    document,
    arrival,
    capture: file.capture,
    confirmed,
    served: servedOf(filing.transport),
    grade: noteOf(state, ctx, document),
  };
}

// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
export const fileUnchanged: typeof C.fileUnchanged = (hold, open, ctx, asked, filing) => {
  const state = Hold.of(hold);
  notAway(ctx);
  followsOf(state);
  const { normal } = howItCame(filing.observed, filing.transport);
  const standing = normal === null ? [] : arrivalsAt(state, normal);
  const stood = standing.filter(({ document }) => document === asked);
  if (stood.length === 0 || limitOf(state, asked) !== null || !seesDocument(state, ctx, asked))
    return refuse("document_unknown");
  const refused = filingRefused(state, ctx, filing);
  if (refused !== null) throw new TypeError(`capture: an unchanged source was stated so that it is ${refused}`);
  const document = asked as C.InformationId;
  const file = keptFiles(state.given.fileHold).known(String(documentRow(state, document)?.capture) as never);
  if (file === null) throw new TypeError("capture: the document's file is not kept");
  // Whoever could change those bytes unseen could change what the source is asked by, so its word lifts nothing.
  const stoodUnprotected = stood.some(({ unprotected }) => unprotected);
  const again = { document, confirmed: "said_unchanged", file, filing, stoodUnprotected } as const;
  return accept(sightAgain(state, open, state.join(open), ctx, again, null));
};
