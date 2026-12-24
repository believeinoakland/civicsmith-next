// The one act by which a file becomes a document, or a second sighting of one. A route states what it alone knows: what
// provenance is to record, and what goes with that. Everything the observation says already is read from it here, so
// that a receipt and this package's own rows can't differ.
import {
  type ArchiveSaveChoice,
  keepDocumentPlace,
  oweAttestations,
  type SourcePlace,
  type Validators,
} from "@civicsmith/intake-fetch";
import {
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Sha256Hex,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CapturerAsSource,
  type ContainerTooDeep,
  type EvidenceClass,
  type Locator,
  type Observation,
  recordReceipt,
  registerBytes,
  registeredHomes,
} from "@civicsmith/kernel-provenance";
import { judge, promote } from "@civicsmith/kernel-record";
import { type Actor, allocateId, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { archiveFiled, isTeamsCopy } from "./archives.ts";
import { markDue } from "./derive.ts";
import { giveFile } from "./feed.ts";
import { asksSave, gradeNote, keepGradesFrom, keptGrade, keptGradeOfArrival, toldOfOriginal } from "./grade.ts";
import { capturedAt, holdersOfBytes, openHolders } from "./held.ts";
import { ARRIVAL_ID, INFORMATION } from "./ids.ts";
import { intended, isHeld, type Kept } from "./keep.ts";
import type { FileKind } from "./kinds.ts";
import { completeness } from "./parts.ts";
import { isOpen } from "./plan.ts";
import { insert } from "./rows.ts";
import {
  arrivalOf,
  arrivalRows,
  docRow,
  firstArrival,
  limitsOf,
  normsOf,
  ownSession,
  purposeRows,
  sameLimits,
  seenDoc,
  standsAt,
} from "./sight.ts";
import { fetchedPublicly } from "./standing.ts";
import { changed, type Named, nextNumber, type State, writeAct } from "./state.ts";
import { ARRIVAL, ARRIVAL_UNTOLD, type ArrivalRow, DOCUMENT, type NewArrival, PURPOSE } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

export { giveFile } from "./feed.ts";

/** One thing a file is captured for, and who asked. */
type AskedFor = C.Purpose & { readonly asker: Actor; readonly at: Instant };
/** What is told of any arrival, with bytes or without. */
type Arriving = {
  /** The member who brought it, or whom the fetch presented as; `null` where none stood behind it. */
  readonly by: Actor | null;
  /** When it was asked for, and whether that was a member's own act, for `broughtByMember`. */
  readonly asked: Instant | null;
  readonly ownAct: boolean;
  /** Beside those of what it was made from where that is what it is captured for: a file cut from an archive. */
  readonly askedFor: readonly AskedFor[] | "as_its_source";
};
/** What a fetch of the system's says of itself beside the observation; `null` for what was not fetched. */
export type FetchedHow = {
  readonly transport: C.Transport;
  readonly validators: Validators;
  /** Any of it came over an unprotected connection. */
  readonly unprotected: boolean;
};
/** What is kept of what fetch observed. */
export const transportOf = (
  { observed }: { readonly observed: Omit<C.Transport, "through"> },
  through: C.Transport["through"],
): C.Transport => {
  const { sent, presented, redirects, servedFrom, status, headers, at } = observed;
  return { through, sent, presented, redirects, servedFrom, status, headers, at };
};
/** A file to be filed. Everything that waits was done before: its bytes are held, or its pieces are, and an intent
 *  names them; its kind is known; and what the bytes are over was refused. */
export type Filing = Arriving & {
  readonly kept: Kept;
  readonly kind: FileKind;
  readonly name: string | null;
  /** The name was taken from the address, and goes when that is cut. */
  readonly nameFromAddress?: boolean;
  readonly mediaType: string | null;
  /** A stranger's words, kept with this arrival. */
  readonly note?: string | null;
  /** Only a file someone brought can be a shell: one the system fetched is never given here. */
  readonly shell?: boolean;
  readonly rendered?: C.Completeness["rendered"];
  /** The projects a member limits it to, `null` for the team. What it was made from limits it by itself. */
  readonly limitedTo: readonly Id<string>[] | null;
  /** A redacted copy that opens to the team, whatever its original is limited to. */
  readonly opensToTeam?: boolean;
  /** Who brought it in, by whom a second sighting of what is limited is judged; and who holds it, the same by default. Of
   *  what is made from a document that is limited, whoever holds that one does, whatever is given here. */
  readonly receivedBy: Actor | null;
  readonly holder?: Actor | null;
  /** What provenance records of it. What is stated of it is held there alone, so another statement has its own receipt. */
  readonly observed: Observation;
  /** `null` for what its source is, or a document. */
  readonly evidence: EvidenceClass | null;
  /** The letter a member put on it, or the lower one of an imported file (`importedLetter`), and whose; `null` for
   *  every route whose letter is computed. */
  readonly letter: { readonly letter: C.ReceivedLetter; readonly by: Actor | null } | null;
  /** For a fetch by the system. Of a page's part it is the part's own, with no transport where the browser loaded it as
   *  it rendered the page. */
  readonly fetched: FetchedHow | { readonly unprotected: boolean } | null;
  /** The page's parts were fetched anew with it, so that a receipt is written for them to name. */
  readonly partsAnew?: boolean;
  /** The weighing it enters at, and whose; nothing for one no member gave. Of a second sighting it is not used. */
  readonly weighing: { readonly weighing: C.Weighing; readonly by: Actor | null } | null;
  /** `team_setting` wherever no member chose. */
  readonly archiveSave: ArchiveSaveChoice;
  /** Where it was signed in, which a fetch the system made signed in always states. */
  readonly place: SourcePlace | null;
  /** The archive it was cut from: what it opens under, and how deep that one lies. */
  readonly archive?: { readonly opening: string; readonly depth: number } | null;
};
/** What was filed: the document; its arrival's name and instant, which no other of the document's has; whether a receipt
 *  was written; and, for a second sighting, how it was confirmed. */
export type Filed = {
  readonly document: C.InformationId;
  readonly arrival: C.ArrivalId;
  readonly capture: Sha256Hex;
  readonly at: Instant;
  readonly receipt: boolean;
  readonly confirmed: C.AlreadyHeld["confirmed"] | null;
};
/** Why a file isn't filed. `held_openly` names the document that holds the bytes open. `files_unavailable`: the file is
 *  just being cleared, and may be brought again. `container_too_deep`: it lies in more archives than are opened.
 *  `observation_malformed` and `capturer_as_source`: provenance judges what was stated, and nothing else can before. */
export type FileRefused =
  C.LimitRefused | C.HeldOpenly | C.FilesUnavailable | ContainerTooDeep | C.ArrivalMalformed | CapturerAsSource;

// ---- what an observation says ----

/** What a route's observation says of the arrival, for this package's own row. */
type Said = Pick<
  NewArrival,
  "came" | "route" | "from_document" | "address" | "signed_in" | "served_at" | "served_by" | "unprotected"
> &
  Partial<
    Pick<
      NewArrival,
      "grade_kept" | "from_copy" | "through_arrival" | "through_address" | "through_by" | "through_signed"
    >
  >;

const addressIn = (locator: Locator): string | null => (locator.locator === "address" ? locator.address : null);
/** Whether a document came signed in, for what is made from it: not where it ever came with nobody signed in, and `null`
 *  where it can't be told. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function signedInOf(arrivals: readonly ArrivalRow[]): boolean | null {
  const said = arrivals.flatMap((arrival) => arrival.signed_in ?? []);
  return said.length === 0 ? null : said.every((signedIn) => signedIn);
}

function saidBy(state: State, ctx: CallContext, given: Filing): Said {
  const { observed, fetched } = given;
  const unprotected = fetched?.unprotected ?? false;
  const nowhere = { from_document: null, address: null, signed_in: null, served_at: null, served_by: null } as const;
  const received = { ...nowhere, route: observed.route, unprotected: false } as const;
  switch (observed.route) {
    case "direct":
    case "archive": {
      if (fetched === null || !("transport" in fetched)) throw new TypeError("capture: a fetch says how it was made");
      const { transport } = fetched;
      const signedIn = observed.fetch.signedInAs !== null;
      const byArchive = observed.route === "archive";
      return {
        ...received,
        came: "fetched",
        route: transport.through.route,
        address: addressIn(observed.locator),
        signed_in: signedIn,
        served_at: byArchive ? observed.archivedAt : transport.at,
        served_by: byArchive ? "archive" : "publisher",
        unprotected,
      };
    }
    // Whether whoever gave it was signed in where they had it can't be told.
    case "upload": {
      const address = addressIn(observed.locator);
      return { ...received, came: "given", address, served_by: address === null ? null : "stated" };
    }
    case "own_browser": {
      const signedIn = observed.source.signedInAs !== null;
      return {
        ...received,
        came: "own_browser",
        address: addressIn(observed.locator),
        served_by: "stated",
        signed_in: signedIn,
        unprotected: observed.source.unprotected,
      };
    }
    case "in_person":
      return { ...received, came: "in_person" };
    case "doorbell":
      return { ...received, came: "pulled" };
    case "imported":
      return {
        ...received,
        came: "imported",
        address: addressIn(observed.locator),
        served_by: "stated",
        signed_in: observed.fetch === null ? null : observed.fetch.signedInAs !== null,
        unprotected,
      };
    // It is no version of what the file's address serves, so it is at no address here.
    // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
    case "register_part": {
      const from = observed.fromDocument as C.InformationId | null;
      const signedIn = observed.fetch === null ? null : observed.fetch.signedInAs !== null;
      const arrivals = from === null ? null : arrivalRows(state, from);
      return {
        ...received,
        came: "register_part",
        from_document: from,
        signed_in: arrivals === null ? signedIn : signedInOf(arrivals),
        unprotected,
        grade_kept: from === null ? null : toldOfOriginal(state, ctx, from).grade,
      };
    }
    case "unpacked": {
      const from = observed.containerDocument as C.InformationId;
      const arrivals = arrivalRows(state, from);
      // A cut of the archive's address, or of the outermost one's, is to reach this file by it.
      const through = arrivals.find((one) => one.address !== null || one.through_address !== null) ?? null;
      const own = through?.address != null;
      return {
        ...received,
        came: "unpacked",
        from_document: from,
        signed_in: signedInOf(arrivals),
        unprotected: false,
        grade_kept: keptGrade(state, ctx, from),
        from_copy: isTeamsCopy(state, from),
        through_address: own ? through.address : (through?.through_address ?? null),
        through_by: own ? through.by_actor : (through?.through_by ?? null),
        through_signed: own ? through.signed_in : (through?.through_signed ?? null),
        through_arrival: own ? through.arrival : (through?.through_arrival ?? null),
      };
    }
    case "with_page": {
      const from = observed.pageDocument as C.InformationId;
      const { by, at } = observed.pageArrival;
      const page = arrivalOf(state, { document: from, receiptAt: at });
      if (page?.by_actor !== by) throw new TypeError("capture: a part names an arrival its page doesn't have");
      const archived = observed.archivedAt !== null;
      return {
        ...received,
        came: "with_page",
        from_document: from,
        address: addressIn(observed.locator),
        signed_in: page.signed_in,
        served_at: observed.archivedAt ?? observed.servedAt,
        served_by: archived ? "archive" : "publisher",
        unprotected,
        grade_kept: keptGradeOfArrival(state, ctx, from, page.arrival),
        // By this alone the part's letter finds that arrival's again.
        through_arrival: page.arrival,
      };
    }
    case "redacted": {
      const from = observed.originalDocument as C.InformationId;
      const arrivals = arrivalRows(state, from);
      return {
        ...received,
        came: "redacted",
        from_document: from,
        signed_in: signedInOf(arrivals),
        grade_kept: toldOfOriginal(state, ctx, from).grade,
      };
    }
  }
}
/** Whether a person gave the material, which then gets a second timestamp once the day has ended. What was made from a
 *  document was given where that was. What a member made or obtained in person nobody gave. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function givenByPerson(state: State, came: ArrivalRow["came"], from: string | null): boolean {
  if (came === "given" || came === "pulled") return true;
  if (from === null || (came !== "redacted" && came !== "register_part")) return false;
  return arrivalRows(state, from).some(
    (one) => one.from_document !== from && givenByPerson(state, one.came, one.from_document),
  );
}

// ---- where it goes ----

/** The projects the arrival is limited to, `null` for the whole team: those a member named, and those of what it was
 *  made from. */
function limitsFor(state: State, given: Filing, from: string | null): readonly Id<string>[] | null {
  const source = from === null || given.opensToTeam === true ? null : limitsOf(state, from as Id<string>);
  if (given.limitedTo === null && source === null) return null;
  return [...new Set([...(given.limitedTo ?? []), ...(source ?? [])])];
}

/** The document this arrival is a second sighting of, `null` where it is to be one of its own; or the document that
 *  holds the bytes openly, where they were to be limited. A document it may not be a sighting of is told to nobody. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:ep3cxn — Registering held bytes under a second document is refused by name
function homeFor(
  state: State,
  capture: Sha256Hex,
  limits: readonly Id<string>[] | null,
  receivedBy: Actor | null,
): Outcome<C.InformationId | null, C.HeldOpenly, Named> {
  let fits: C.InformationId | null = null;
  for (const { document, as } of holdersOfBytes(state, capture)) {
    const row = as === "capture" ? docRow(state, document) : null;
    if (row === null) continue;
    const theirs = limitsOf(state, row.document);
    if (limits !== null && theirs === null) return refuse("held_openly", { items: [row.document] });
    const same = sameLimits(limits, theirs) && (limits === null || row.received_by === receivedBy);
    if (same) fits ??= row.document;
  }
  // A home is about to be registered, and a register that can't be read is never taken for one that has none.
  const homes = fits === null ? registeredHomes(state.given.provenance, capture) : null;
  if (homes?.home === "undetermined" || (homes?.home === "held" && homes.unresolved > 0))
    throw new TypeError("capture: which documents hold these bytes can't be read");
  return accept(fits);
}

const TITLE = "A captured document";
const PATH = "capture";
type Sight = { readonly limitedTo: readonly Id<string>[] | null; readonly from: C.InformationId | null };
/** The write that makes the bundle of a document. It says nothing of a name, an address, a giver or a note, since a
 *  history can't be written again when one of them is cut. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
function creationOf(
  state: State,
  ctx: CallContext,
  file: { readonly digest: Sha256Hex; readonly bytes: number } | null,
  sight: Sight,
): Parameters<typeof promote>[3] {
  const now = state.instant();
  const text = writeDocument(
    {
      id: "",
      object_type: INFORMATION.name,
      schema: `${INFORMATION.name}@1`,
      title: TITLE,
      current_state: "collected",
      prior_state: null,
      created: now,
      last_updated: now,
      produced_by: "",
      group: "",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    },
    "",
  );
  const inline = { held: "inline", path: "bundle.md", text, sha256: null } as const;
  return {
    target: {
      create: INFORMATION.name,
      year: state.year(),
      slug: null,
      ...(sight.limitedTo === null ? {} : { restrictedTo: sight.limitedTo }),
      ...(sight.from === null ? {} : { capturedFrom: [sight.from] }),
    },
    writer:
      ctx.class === "interface" ? { writer: "authored" } : { writer: "mechanical", operation: state.registered.files },
    files: file === null ? [inline] : [inline, { held: "large", path: PATH, sha256: file.digest, bytes: file.bytes }],
    resolves: [],
    ...(file === null ? {} : { capture: PATH }),
  };
}
/** A refusal of the record's as this contract has it; `null` for one that is a defect here. */
const limitCode = (code: string): C.LimitRefused | null => {
  switch (code) {
    case "restriction_malformed":
    case "restriction_unseen":
    case "restriction_not_project":
    case "projects_unreadable":
      return code;
    default:
      return null;
  }
};
/** Why a member may not limit material to these projects now, or `null`, having written nothing. A second sighting
 *  makes no bundle, so nothing else judges the projects it names. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function limitRefused(
  state: State,
  ctx: CallContext,
  limitedTo: readonly Id<string>[] | null,
): C.LimitRefused | null {
  if (limitedTo === null) return null;
  const judged = judge(state.given.record, ctx, creationOf(state, ctx, null, { limitedTo, from: null }));
  if (judged.ok) return null;
  return limitCode(judged.code) ?? must(judged, "a document's bundle");
}
function bundleOf(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  file: { readonly digest: Sha256Hex; readonly bytes: number } | null,
  sight: Sight,
): Outcome<{ readonly document: C.InformationId; readonly at: Instant }, C.LimitRefused> {
  const made = promote(state.given.record, tx, ctx, creationOf(state, ctx, file, sight));
  if (!made.ok) {
    const code = limitCode(made.code);
    return code === null ? must(made, "a document's bundle") : refuse(code);
  }
  if (made.value.landed !== "promoted") throw new TypeError("capture: a new document has no earlier version");
  return accept({ document: made.value.bundle as C.InformationId, at: made.value.at });
}

// ---- filing ----

/** Files a file in the open transaction, as a new document or a second sighting of the one it may be: the bundle, its
 *  home, receipt and attestations owed, the package's rows, the file's place in the feed, its archive rows, and what is
 *  to be made of it. It ends one intent of the file. A page's plan is its writer's to begin (`beginParts`), and so is
 *  the letting go of a spool. The caller returns a refusal from its transaction, which undoes what was written; one
 *  that joined another's judges first what may be refused. What can only be a defect throws. */
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
export function file(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: Filing,
): Outcome<Filed, FileRefused, Named> {
  const { kept, kind, observed } = given;
  const capture = kept.digest;
  if (!isHeld(state, capture)) return refuse("files_unavailable");
  const said = saidBy(state, ctx, given);
  if (given.opensToTeam === true && said.came !== "redacted")
    throw new TypeError("capture: only a redacted copy leaves the sight of what it was made from");
  const from = said.from_document ?? null;
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (given.limitedTo !== null && said.address !== null) return refuse("public_not_limited");
  const limits = limitsFor(state, given, from);
  // What is made of a document that is limited is held by whoever holds that one, whose act or call it was by.
  const isConfided = from !== null && given.opensToTeam !== true && limitsOf(state, from) !== null;
  const confided = isConfided ? docRow(state, from) : null;
  const home = homeFor(state, capture, limits, given.receivedBy);
  if (!home.ok) return home;
  // An open document that holds them and is no home of them, as a page does by a part, counts against limiting what a
  // member hands in as well; a file cut from what is limited already is filed all the same.
  const [open] = given.limitedTo === null ? [] : openHolders(state, capture);
  if (open !== undefined) return refuse("held_openly", { items: [open] });

  const held = home.value === null ? [] : arrivalRows(state, home.value);
  const letter = given.letter?.letter ?? null;
  const statement = statedOf(observed);
  const stated = statement === null ? null : state.sealed(tx, statement);
  const same = (one: ArrivalRow): boolean =>
    one.receipt_at !== null &&
    one.stated === stated &&
    one.letter === letter &&
    one.route === said.route &&
    one.from_document === from &&
    one.signed_in === said.signed_in &&
    one.unprotected === said.unprotected &&
    one.by_actor === given.by &&
    one.through_arrival === (said.through_arrival ?? null) &&
    one.address_norm === normed(said.address);
  // Whatever may make the copy worth more, or marks this arrival as another's, is a receipt of its own.
  // canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
  // Parts of an open page come with this arrival from here on, and a receipt of theirs can name no other.
  const partsAnew =
    given.partsAnew === true || (home.value !== null && said.came === "fetched" && isOpen(state, home.value));
  // The team's setting is for what its publisher served publicly: no archive could save what came otherwise.
  const mayAsk = given.archiveSave === "ask" || (fetchedPublicly(said) && said.served_by === "publisher");
  const receipted =
    home.value === null ||
    partsAnew ||
    (mayAsk && asksSave(state, ctx, home.value, given.archiveSave)) ||
    !held.some(same);

  let document = home.value;
  if (document === null) {
    const sight = { limitedTo: given.limitedTo, from: given.opensToTeam === true ? null : from };
    const made = bundleOf(state, tx, ctx, kept, sight);
    if (!made.ok) return made;
    document = made.value.document;
    const brought = limits === null || ownSession(ctx) ? undefined : (given.receivedBy ?? undefined);
    must(
      registerBytes(state.given.provenance, tx, ctx, capture, document, [], brought),
      "the home of a document's bytes",
    );
  }
  const source = from === null ? null : firstArrival(state, from);
  const evidence = given.evidence ?? source?.evidence ?? "document";
  let receiptAt: Instant | null = null;
  let takenBy: Actor | null = null;
  if (receipted) {
    const receipt = recordReceipt(state.given.provenance, tx, ctx, capture, document, evidence, observed);
    if (!receipt.ok) {
      const { code } = receipt;
      if (code === "container_too_deep" || code === "observation_malformed" || code === "capturer_as_source")
        return refuse(code);
      return must(receipt, "a receipt");
    }
    receiptAt = receipt.value.at;
    takenBy = receipt.value.by;
    oweAttestations(state.given.fetching, tx, ctx, capture, document, given.archiveSave, {
      givenByPerson: givenByPerson(state, said.came, from),
      place: given.place,
    });
  } else keepPlace(state, tx, document, given);
  const at = instantFor(held, receiptAt ?? state.instant());
  // What the source came signed in through is forgotten with this document too.
  if (from !== null && from !== document) keepDocumentPlace(state.given.fetching, tx, document, { document: from });

  if (home.value === null)
    insert(tx, DOCUMENT, {
      n: nextNumber(tx, "document"),
      document,
      capture,
      bytes: kept.bytes,
      format: kind.format,
      unread: kind.unread,
      packed: kind.packed,
      page: kind.page,
      shell: given.shell ?? false,
      rendered: given.rendered ?? null,
      name: given.name,
      name_from_address: given.name !== null && given.nameFromAddress === true,
      media_type: given.mediaType,
      entered: at,
      received_by: given.receivedBy,
      holder: confided !== null ? confided.holder : given.holder === undefined ? given.receivedBy : given.holder,
      limited: limits !== null,
    });
  const transport = given.fetched !== null && "transport" in given.fetched ? given.fetched : null;
  const arrival = arrived(state, tx, document, at, given, {
    ...said,
    receipt_at: receiptAt,
    taken_by: takenBy,
    first: home.value === null,
    evidence,
    letter,
    stated,
    letter_by: given.letter?.by ?? null,
    confirmed: home.value === null ? null : "same_bytes",
    note: given.note ?? null,
    signed_at: given.place,
    transport: transport?.transport ?? null,
    validators: transport?.validators ?? null,
  });
  if (home.value === null && given.weighing !== null) {
    const { weighing, by } = given.weighing;
    writeAct(tx, state, { document, act: "weighed", by, reason: null, detail: weighing, at });
  }

  const fed = {
    is: "document",
    document,
    capture,
    bytes: kept.bytes,
    name: given.name,
    mediaType: given.mediaType,
    at,
  };
  giveFile(tx, state, { ...fed, is: "document", fetched: said.came === "fetched" || said.came === "with_page" });
  if (kind.packed !== null) archiveFiled(tx, state, document, kind.packed, given.archive ?? null);
  // A new address may be what another page's link leads to.
  if (home.value === null || !held.some((one) => one.address_norm === normed(said.address)))
    markDue(tx, state, document);
  if (home.value !== null) {
    changed(tx, state, document);
    if (receipted) keepGradesFrom(tx, state, ctx, document);
  }
  intended(tx, [capture]);
  const confirmed = home.value === null ? null : "same_bytes";
  return accept({ document, arrival, capture, at, receipt: receipted, confirmed });
}

/** What whoever brought it stated of its coming that a receipt alone keeps, but for the address, which may be cut and is
 *  in the arrival's own row; `null` for what the system observed by itself, which that row holds. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function statedOf(observed: Observation): unknown {
  switch (observed.route) {
    case "upload":
    case "doorbell": {
      const { locator, source } = observed;
      return [source, locator.locator === "in_hand" ? locator.custody : null];
    }
    case "own_browser":
      return [observed.source];
    case "in_person":
      return [observed.madeAt, observed.deviceOrSetting, observed.attestation, observed.locator.custody];
    case "imported":
      return [observed.publisher, observed.publisherShown, observed.edition];
    case "register_part":
      return [observed.file, observed.fileOf, observed.inside, observed.fileAt, observed.dropped];
    case "redacted":
      return [observed.made, observed.madeAt, observed.removed];
    default:
      return null;
  }
}

const normed = (address: string | null | undefined): string | null => (address == null ? null : normOf(address));
/** Keeps where a sighting without a receipt came signed in, so that removing the document forgets that too. */
function keepPlace(
  state: State,
  tx: Transaction,
  document: C.InformationId,
  { place, by }: { readonly place: SourcePlace | null; readonly by: Actor | null },
): void {
  if (place === null) return;
  if (by === null) throw new TypeError("capture: somebody is signed in wherever a source was asked so");
  keepDocumentPlace(state.given.fetching, tx, document, { member: by, place });
}
/** The instant of an arrival that came at the one given: that, or the next that no other of the document's has. The clock
 *  may stand still between two. */
function instantFor(held: readonly ArrivalRow[], came: Instant): Instant {
  const taken = new Set<Instant>(held.map((one) => one.at));
  let at = came;
  while (taken.has(at)) at = instantAt(Date.parse(at) + 1, "millisecond");
  return at;
}
/** The ways of arriving by which no material is received in confidence. */
const PUBLISHED: ReadonlySet<C.Arrived["came"]> = new Set([
  "fetched",
  "own_browser",
  "imported",
  "register_part",
  "with_page",
]);
/** Writes an arrival's row, and what it was captured for. Answers the name it gives the arrival: every arrival is
 *  written here. */
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:fycvfs — A project's interest in material is a property of the project
function arrived(
  state: State,
  tx: Transaction,
  document: C.InformationId,
  at: Instant,
  { by, asked, ownAct, askedFor }: Arriving,
  row: Omit<
    NewArrival,
    "n" | "arrival" | "document" | "at" | "by_actor" | "asked" | "own_act" | "cut" | "address_norm" | "published"
  >,
): C.ArrivalId {
  const from = row.from_document ?? null;
  const published =
    PUBLISHED.has(row.came) ||
    (row.address ?? null) !== null ||
    (from !== null && arrivalRows(state, from).some((one) => one.published));
  const arrival = must(allocateId(tx, ARRIVAL_ID, state.year(), null), "an arrival's id");
  insert(tx, ARRIVAL, {
    ...row,
    n: nextNumber(tx, "arrival"),
    arrival,
    document,
    at,
    by_actor: by,
    asked,
    own_act: ownAct,
    cut: false,
    published,
    address_norm: normed(row.address),
    through_norm: normed(row.through_address),
  });
  const all = askedFor !== "as_its_source" ? askedFor : from === null ? [] : purposeRows(state, from);
  const held = purposeRows(state, document);
  for (const one of all) {
    if (one.question === null && one.project === null) continue;
    const known = held.some(
      (was) => was.question === one.question && was.project === one.project && was.asker === one.asker,
    );
    if (known) continue;
    insert(tx, PURPOSE, { document, question: one.question, project: one.project, asker: one.asker, at: one.at });
  }
  return arrival;
}

/** Keeps, in the open transaction, that the bytes of an open document came of a limited one too. No arrival of it says so,
 *  since its readers would be told of the other; one that came of that before it was opened says it already. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function leaveUntold(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  from_document: C.InformationId,
): void {
  if (arrivalRows(state, document).some((one) => one.from_document === from_document)) return;
  insert(tx, ARRIVAL_UNTOLD, { document, from_document }, "replace");
}

/** Records that the source said that what is held is unchanged, having served no bytes: an observation and no receipt.
 *  The caller has seen that the document is one this arrival may be a sighting of. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
export function secondSighting(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: Arriving & {
    readonly document: C.InformationId;
    /** The address asked, as the order had it. */
    readonly address: string;
    readonly signedIn: boolean;
    readonly fetched: FetchedHow;
    readonly place: SourcePlace | null;
  },
): Outcome<Filed, C.DocumentUnknown> {
  const { document, fetched, signedIn } = given;
  const row = seenDoc(state, ctx, document);
  if (row === null || row.capture === null) return refuse("document_unknown");
  const at = instantFor(arrivalRows(state, document), state.instant());
  const arrival = arrived(state, tx, document, at, given, {
    first: false,
    came: "fetched",
    route: fetched.transport.through.route,
    address: given.address,
    signed_in: signedIn,
    unprotected: fetched.unprotected,
    evidence: "document",
    confirmed: "said_unchanged",
    served_at: fetched.transport.at,
    served_by: "publisher",
    transport: fetched.transport,
    validators: fetched.validators,
  });
  keepPlace(state, tx, document, given);
  changed(tx, state, document);
  return accept({ document, arrival, capture: row.capture, at, receipt: false, confirmed: "said_unchanged" });
}

/** Files a source that can't be captured, as a document that holds no bytes: provenance has nothing of it, so what is
 *  known of it is in this package's rows alone. */
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
export function fileCitation(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: Arriving & {
    /** The address as it was written, or a description where there is none. */
    readonly source: { readonly address: string } | { readonly words: string };
    readonly why: string;
    readonly weighing: { readonly weighing: C.Weighing; readonly by: Actor };
  },
): C.InformationId {
  const { document, at } = must(bundleOf(state, tx, ctx, null, { limitedTo: null, from: null }), "a citation");
  const { source, why, by, weighing } = given;
  insert(tx, DOCUMENT, {
    n: nextNumber(tx, "document"),
    document,
    page: false,
    shell: false,
    name_from_address: false,
    uncaptured: why,
    cited_words: "words" in source ? source.words : null,
    entered: at,
    received_by: by,
    holder: by,
    limited: false,
  });
  const address = "address" in source ? source.address : null;
  arrived(state, tx, document, at, given, {
    first: true,
    came: "cited",
    address,
    unprotected: false,
    evidence: "document",
    served_by: address === null ? null : "stated",
  });
  writeAct(tx, state, { document, act: "weighed", by: weighing.by, reason: null, detail: weighing.weighing, at });
  return document;
}

// ---- telling ----

/** What the call is told of what was filed, once it is committed: with the grade note, a page's completeness, and the
 *  newest earlier document of the address that the call may see. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
export function told(state: State, ctx: CallContext, filed: Filed): C.Captured | C.AlreadyHeld {
  const { document, arrival, capture, confirmed } = filed;
  const grade = gradeNote(state, ctx, document);
  if (confirmed !== null) return { outcome: "already_held", document, arrival, capture, confirmed, grade };
  const page = completeness(state, document);
  return { outcome: "captured", document, arrival, capture, grade, page, earlier: earlierOf(state, ctx, document) };
}
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
function earlierOf(state: State, ctx: CallContext, document: C.InformationId): C.InformationId | null {
  const own = docRow(state, document)?.n ?? 0;
  const before = normsOf(standsAt(state, document))
    .flatMap((norm) => capturedAt(state, norm))
    .filter((row) => row.n < own);
  return before.sort((a, b) => b.n - a.n).find((row) => seenDoc(state, ctx, row.document) !== null)?.document ?? null;
}
