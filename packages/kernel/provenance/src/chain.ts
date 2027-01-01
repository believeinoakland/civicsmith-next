// Building a receipt's chain of hops and its content authority from what the capturing component observed. Pure: the
// caller passes the instant, the actor and, for an unpacked capture, the chain of its container.
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  parseInstant,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, parsePackageName } from "@civicsmith/kernel-store";
import type {
  AddressVaried,
  ContentAuthority,
  CopyStated,
  DirectingActKind,
  Fetch,
  FetchedViaArchive,
  Hop,
  Observation,
  OwnBrowser,
  Receipt,
  ReceivedSource,
  ServedWithPage,
  StatedGiver,
  UnnamedSender,
} from "../contract.ts";
import type { Source } from "./sources.ts";

/** The chain of the container an unpacked capture was cut from: its hops, whether and how it was fetched, where it
 *  came from when received, how many containers it lies inside itself, with the document of each, its own first, the
 *  document of the page whose fetch it states, if any, whether the address it came at was cut back, the number of the
 *  receipt all this was read from, that of the one whose giver it repeats, which is its own where it repeats
 *  none, and what it was made from itself, whose digests its hops state none of. */
export type ContainerChain = {
  readonly hops: readonly Hop[];
  readonly fetched: boolean;
  readonly fetch: Fetch | null;
  readonly source: Receipt["source"];
  readonly depth: number;
  readonly documents: readonly Id<string>[];
  readonly page: Id<string> | null;
  readonly addressCut: boolean;
  readonly receipt: number;
  readonly giverReceipt: number;
  readonly sources: readonly Source[];
};

/** How the page a part was served with was fetched: from its source or from an archive. */
export type PageFetch = { readonly through: "direct" | "archive"; readonly fetch: Fetch };

/** The capture a new one is made from, read from its receipts: an unpacked capture's container, or the page a part was
 *  served with. */
export type Parent = { readonly container: ContainerChain } | { readonly page: PageFetch } | null;

/** A page's part as an archive served it, which is built as any capture through one, but that the archive may not have
 *  said when it took it. */
type PartViaArchive = Omit<FetchedViaArchive, "archivedAt"> & {
  readonly archivedAt: NonNullable<ServedWithPage["archivedAt"]>;
};

/** What a receipt is built of, short of its capture, document, actor and evidence. */
export type Built = {
  readonly fetched: boolean;
  readonly fetch: Fetch | null;
  readonly source: Receipt["source"];
  readonly hops: readonly Hop[];
  readonly authority: ContentAuthority;
  readonly address: string | null;
  readonly depth: number;
  readonly cutFrom: readonly Id<string>[];
};

// A hop's evidence: the kind of evidence, a code, and the facts the observation gave of it, as canonical JSON.
const evidence = (kind: string, facts: Readonly<Record<string, JsonValue>> = {}): string =>
  canonicalJson({ kind, ...facts });

const hop = (
  who: Hop["who"],
  sha256: Sha256Hex,
  locator: Hop["asserts"]["locator"],
  at: Instant | null,
  shown: string,
  binding: Hop["binding"],
): Hop => Object.freeze({ who, asserts: Object.freeze({ sha256, locator, at }), evidence: shown, binding });

// A response the system read over TLS is bound to the host that served it; over plain HTTP it is only stated. Read from
// the address actually fetched, not the document's.
const servedBinding = (address: string): Hop["binding"] => (/^https:\/\//i.test(address) ? "bound" : "stated");

/** Whether an address is one over http, by which anyone between its host and whoever fetches it could change the bytes
 *  unseen. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const isOverHttp = (address: string): boolean => /^\s*http:/i.test(address);

// The host an address names, lower-cased, as the origin a second hop reaches; an address that names none is named
// whole. A backslash ends the host, as it does where a web address is parsed to be fetched.
export function hostOf(address: string): string {
  const host = /^[a-z][a-z0-9+.-]*:\/\/(\[[^\]]*\]|[^\\/?#:]+)/i.exec(address)?.[1];
  return host === undefined ? address : host.toLowerCase();
}

// The locator an entry cut from a container is read at: the container's own address with the inner path after `#`,
// so the entry is never taken for a version of its container; in hand, the container's custody.
function entryLocator(innerPath: string, chain: ContainerChain): Hop["asserts"]["locator"] {
  const outer = chain.hops[0]?.asserts.locator;
  if (outer === undefined) throw new Error("provenance: a container's chain has a hop");
  if (outer.locator === "in_hand") return outer;
  return Object.freeze({ locator: "address", address: `${outer.address}#${innerPath}` });
}

const undetermined = (otherOrigins: readonly string[], by: Actor, at: Instant): ContentAuthority =>
  Object.freeze({ status: "undetermined", otherOrigins: Object.freeze([...new Set(otherOrigins)]), by, at });

// The act that directed a fetch, and how its run made the address, where it did: the declared facts alone.
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
const directionHeld = (directedBy: Fetch["directedBy"]): Fetch["directedBy"] => {
  if (directedBy.directed === "none") return Object.freeze({ directed: "none" });
  const { kind, act } = directedBy;
  if (!("varied" in directedBy)) return Object.freeze({ directed: "act", kind, act });
  const { from, changed } = directedBy.varied;
  const each = Object.freeze(changed.map(({ was, now }) => Object.freeze({ was, now })));
  return Object.freeze({ directed: "act", kind: "run", act, varied: Object.freeze({ from, changed: each }) });
};

// How the fetch was made and where received material came from, as the receipt holds them: the declared facts alone,
// so nothing else the observation's object carries, such as an account, is kept.
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
const fetchHeld = ({ retrievedFrom, onBehalfOf, directedBy, signedInAs }: Fetch): Fetch =>
  Object.freeze({
    retrievedFrom,
    onBehalfOf,
    directedBy: directionHeld(directedBy),
    signedInAs,
  });

const sourceHeld = (source: StatedGiver | UnnamedSender): ReceivedSource =>
  source.source === "stated"
    ? Object.freeze({
        source: "stated",
        giver: source.giver,
        ...(source.gave !== undefined && { gave: source.gave }),
      })
    : Object.freeze({ source: "unnamed_sender", receipt: source.receipt });

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
const copyHeld = ({ copy, takenAt, left }: CopyStated): CopyStated =>
  Object.freeze({
    copy,
    takenAt,
    left: Object.freeze(left.map(({ what, count }) => Object.freeze({ what, count }))),
  });

const browserHeld = ({ began, means, signedInAs, unprotected, copy }: OwnBrowser): OwnBrowser =>
  Object.freeze({
    source: "own_browser",
    began,
    means,
    signedInAs,
    unprotected,
    copy: copy === null ? null : copyHeld(copy),
  });

/** Builds the receipt's chain, from the team back to the origin, how it was fetched or where it came from, and its
 *  content authority, from the observation, the instant of receipt, the actor whose act the capture is, the system's
 *  name, and what the capture was made from (`null` for a route that names nothing). */
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
export function buildChain(
  capture: Sha256Hex,
  observed: Observation | PartViaArchive,
  at: Instant,
  caller: Actor,
  system: Actor,
  parent: Parent,
): Built {
  switch (observed.route) {
    // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
    // canon:mfgg9y — Authority follows the data, not the code that rendered it
    // canon:1ar7x7 — Provenance authority and content authority
    case "direct": {
      const { address } = observed.locator;
      const { retrievedFrom } = observed.fetch;
      const host = hostOf(address);
      // Who served the bytes is the host only when the server is the host the document's address names, and the bytes
      // were fetched from that host; a CDN, the host a redirect ended at or any other server is another origin that
      // supplied them.
      const from = hostOf(retrievedFrom);
      const servers = [
        ...(observed.servedBy.toLowerCase() === host ? [] : [observed.servedBy]),
        ...(from === host || from === observed.servedBy.toLowerCase() ? [] : [from]),
      ];
      const others = [...servers, ...observed.otherOrigins];
      return {
        fetched: true,
        fetch: fetchHeld(observed.fetch),
        source: null,
        hops: [
          hop(
            observed.servedBy,
            capture,
            observed.locator,
            at,
            evidence("served_response"),
            servedBinding(retrievedFrom),
          ),
        ],
        authority:
          observed.hostAlone && others.length === 0
            ? Object.freeze({ status: "determined", issuer: host, by: system, at })
            : undetermined(others, system, at),
        address,
        depth: 0,
        cutFrom: [],
      };
    }
    // canon:fc2wc8 — Trust through an intermediary is accepted when disclosed, with the grade adjusted
    // canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
    // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
    case "archive": {
      const { address } = observed.locator;
      const { archive, archivedAt } = observed;
      const [taken, claim] =
        archivedAt === "not_told" ? [null, { archive, archived_at: archivedAt }] : [archivedAt, { archive }];
      return {
        fetched: true,
        fetch: fetchHeld(observed.fetch),
        source: null,
        hops: [
          hop(
            archive,
            capture,
            observed.locator,
            at,
            evidence("archive_response"),
            servedBinding(observed.fetch.retrievedFrom),
          ),
          hop(hostOf(address), capture, observed.locator, taken, evidence("archive_claim", claim), "stated"),
        ],
        authority: undetermined([archive], system, at),
        address,
        depth: 0,
        cutFrom: [],
      };
    }
    // The hop is the source's, who carries no name when unnamed and is identified by the knock's receipt.
    // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
    // canon:hpw9ba — The capturing member is never recorded as the source
    // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
    case "upload":
    case "doorbell": {
      const { source } = observed;
      const who = source.source === "stated" ? source.giver : source.receipt;
      return {
        fetched: false,
        fetch: null,
        source: sourceHeld(source),
        hops: [hop(who, capture, observed.locator, null, evidence(observed.route), "stated")],
        authority: undetermined([], system, at),
        address: observed.locator.locator === "address" ? observed.locator.address : null,
        depth: 0,
        cutFrom: [],
      };
    }
    // The member asserts that their browser was given these bytes at that address; that its host served them is only
    // their word, so the publisher is reached by a second hop, as through an archive.
    // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
    // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
    // canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
    case "own_browser": {
      const { began, means } = observed.source;
      const { address } = observed.locator;
      return {
        fetched: false,
        fetch: null,
        source: browserHeld(observed.source),
        hops: [
          hop(caller, capture, observed.locator, began, evidence("own_browser", { means }), "stated"),
          hop(hostOf(address), capture, observed.locator, began, evidence("member_claim"), "stated"),
        ],
        authority: undetermined([], system, at),
        address,
        depth: 0,
        cutFrom: [],
      };
    }
    // canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
    case "unpacked": {
      if (parent === null || !("container" in parent)) {
        throw new Error("provenance: an unpacked capture's chain is built from its container's");
      }
      const { container } = parent;
      const locator = entryLocator(observed.innerPath, container);
      const entry = hop(
        system,
        capture,
        locator,
        at,
        evidence("container_entry", { container: observed.container, inner_path: observed.innerPath }),
        "bound",
      );
      return {
        fetched: container.fetched,
        fetch: container.fetch,
        source: container.source,
        hops: [entry, ...container.hops],
        authority: undetermined([], system, at),
        // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
        address: locator.locator === "address" && !container.addressCut ? locator.address : null,
        depth: container.depth + 1,
        cutFrom: container.documents,
      };
    }
    // The part was fetched as its page was, by its own server and from its own address: its chain is that of such a
    // capture, save that it was served then and not as it is filed.
    // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
    case "with_page": {
      if (parent === null || !("page" in parent)) {
        throw new Error("provenance: a page's part is built from its page's fetch");
      }
      const { through, fetch } = parent.page;
      const { locator, retrievedFrom, servedBy, servedAt, archivedAt } = observed;
      const { directedBy } = fetch;
      // A run made the page's address from one it had found, never the part's, which the page itself names.
      const act: Fetch["directedBy"] =
        "varied" in directedBy ? { directed: "act", kind: directedBy.kind, act: directedBy.act } : directedBy;
      const own = { ...fetch, retrievedFrom, directedBy: act };
      const served: Observation | PartViaArchive =
        through === "archive" && archivedAt !== null
          ? { route: "archive", locator, fetch: own, archive: servedBy, archivedAt }
          : { route: "direct", locator, fetch: own, servedBy, hostAlone: true, otherOrigins: [] };
      const built = buildChain(capture, served, at, caller, system, null);
      const [first, ...rest] = built.hops;
      if (first === undefined) throw new Error("provenance: a fetched capture's chain has a hop");
      const shown = evidence("served_with_page", { page: observed.page });
      return { ...built, hops: [hop(first.who, capture, locator, servedAt, shown, first.binding), ...rest] };
    }
    // One hop, whoever made the copy, and nothing of where the original came from: a reader of the copy may be one who
    // may not see the original.
    // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
    // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
    case "redacted": {
      const { original, made, madeBy, madeAt, removed } = observed;
      const facts = {
        original,
        made,
        made_by: madeBy,
        removed: removed.map(({ class: kind, reason }) => ({ class: kind, reason })),
      };
      const here = made === "here";
      return {
        fetched: false,
        fetch: null,
        source: null,
        hops: [
          hop(
            here ? system : madeBy,
            capture,
            Object.freeze({ locator: "in_hand", custody: "" }),
            madeAt,
            evidence("redacted_copy", facts),
            here ? "bound" : "stated",
          ),
        ],
        authority: undetermined([], system, at),
        address: null,
        depth: 0,
        cutFrom: [],
      };
    }
    // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
    case "in_person":
      return {
        fetched: false,
        fetch: null,
        source: null,
        hops: [
          hop(
            caller,
            capture,
            observed.locator,
            observed.madeAt,
            evidence("member_attestation", {
              device_or_setting: observed.deviceOrSetting,
              attestation: observed.attestation,
            }),
            "stated",
          ),
        ],
        authority: undetermined([], system, at),
        address: null,
        depth: 0,
        cutFrom: [],
      };
    // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
    case "imported":
      return {
        fetched: observed.fetch !== null,
        fetch: observed.fetch === null ? null : fetchHeld(observed.fetch),
        source: null,
        hops: [
          hop(
            observed.publisher,
            capture,
            observed.locator,
            null,
            evidence(observed.publisherShown ? "published_edition" : "edition_claimed", { edition: observed.edition }),
            "stated",
          ),
        ],
        authority: undetermined([], system, at),
        address: observed.locator.address,
        depth: 0,
        cutFrom: [],
      };
    // This program asserts what it kept of the file, and the host the whole file, by its digest; a file that a document
    // holds has its origin in that document's receipt alone.
    // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
    // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
    case "register_part": {
      const { file, fileOf, inside, fileAt, dropped, locator, servedBy } = observed;
      const facts = { file, of: fileOf, inside, dropped };
      const kept = hop(system, capture, locator, at, evidence("register_part", facts), "bound");
      const served =
        servedBy === null
          ? []
          : [hop(servedBy, file, locator, fileAt, evidence("served_whole", { of: fileOf }), "bound")];
      return {
        fetched: observed.fetch !== null,
        fetch: observed.fetch === null ? null : fetchHeld(observed.fetch),
        source: null,
        hops: [kept, ...served],
        authority: undetermined([], system, at),
        address: locator.address,
        depth: 0,
        cutFrom: [],
      };
    }
  }
}

const named = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// A user name before a host: at the start of an address, with or without its scheme and slashes, or after the scheme of
// an address held within it, as an archive's replay holds one. Slashes count in any number and either way round, as an
// address parser takes them; within an address `&` also ends the inner one, being the next of the outer's parameters.
const LOGIN = /^[\\/]*[^\\/?#]*@|:[\\/]+[^\\/?#&]*@/;
const ESCAPED = /%(23|25|2f|3a|3f|40|5c)/gi;
/** How many times over an inner address may be escaped and still be read. */
const ESCAPES_READ = 4;

function carriesLogin(address: string): boolean {
  let shown = address.trim();
  for (let read = 0; read <= ESCAPES_READ; read++) {
    if (LOGIN.test(shown)) return true;
    const opened = shown.replace(ESCAPED, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)));
    if (opened === shown) return false;
    shown = opened;
  }
  return false;
}

// An address, or the name of a server or an origin, that names something and carries no user name or password, which a
// receipt would show to every reader. One holding a control character is refused: an address parser drops some of them,
// so it would not be the address fetched, and could hide a login.
// canon:drdgpk — Supply your own source login so a refused capture can succeed
const soundAddress = (address: string): boolean => named(address) && !/\p{Cc}/u.test(address) && !carriesLogin(address);

// Whether the call is a member's own act: theirs, through their own signed-in session.
// canon:xrdpye — A member's standing question that runs without a member's act only reads
const isMembersOwn = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;
const ownAct = (ctx: CallContext, member: Actor): boolean => isMembersOwn(ctx) && ctx.caller === member;

// Whether a name could be a member's: not a package's, nor that of a caller that is no member.
const couldBeMember = (ctx: CallContext, name: Actor): boolean =>
  named(name) && !parsePackageName(name).ok && (name !== ctx.caller || ctx.class === "interface");

const soundVariation = ({ from, changed }: AddressVaried): boolean =>
  soundAddress(from) && changed.length > 0 && changed.every(({ was, now }) => named(was) && named(now) && was !== now);

// The kinds of act that never sign in anywhere.
const UNSIGNED: readonly DirectingActKind[] = ["sweep", "follow", "import", "register"];

// A fetch is some member's always. With no act behind it, it is that member's own call. Signed in anywhere, it is that
// too, or a run's, which the system records in a call of its own; a sweep, something followed, an import or a
// register's bringing in never signs in.
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
function soundFetch({ retrievedFrom, onBehalfOf, directedBy, signedInAs }: Fetch, ctx: CallContext): boolean {
  if (!soundAddress(retrievedFrom) || !couldBeMember(ctx, onBehalfOf)) return false;
  if (directedBy.directed === "act" && !named(directedBy.act)) return false;
  if (directedBy.directed === "none") return ownAct(ctx, onBehalfOf);
  if ("varied" in directedBy && !(directedBy.kind === "run" && soundVariation(directedBy.varied))) return false;
  if (signedInAs === null) return true;
  if (UNSIGNED.includes(directedBy.kind)) return false;
  return ownAct(ctx, onBehalfOf) || (directedBy.kind === "run" && ctx.class === "scheduler");
}

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const isCopyStated = ({ copy, takenAt, left }: CopyStated): boolean =>
  parseInstant(takenAt).ok &&
  left.every(({ count }) => Number.isSafeInteger(count) && count > 0) &&
  new Set(left.map(({ what }) => what)).size === left.length &&
  (copy !== "as_sent" || left.length === 0);

export const isOfficeName = (words: string): boolean =>
  named(words) && [...words].length <= 200 && !/[\r\n\t\u2028\u2029]/u.test(words);

/** Whether the giver stated, or the receipt given for an unnamed sender, is the handle of the member who brought the
 *  material in. */
// canon:hpw9ba — The capturing member is never recorded as the source
export function capturerStatedAsSource(observed: Observation, caller: Actor): boolean {
  if (observed.route !== "upload" && observed.route !== "doorbell") return false;
  const { source } = observed;
  const stated = source.source === "stated" ? source.giver : source.receipt;
  return stated.trim().replace(/^@\s*/, "").toLowerCase() === caller.toLowerCase();
}

/** Whether the observation could be what happened: every name and address it gives is named in at least one character
 *  besides spaces, no address, server or origin carries a login, and its fetch is sound for the call recording it. */
// canon:z4kz1j — Product packages are written in strict TypeScript
export function observationSound(observed: Observation, ctx: CallContext): boolean {
  const locator = "locator" in observed ? observed.locator : null;
  if (locator !== null && locator.locator === "address" && !soundAddress(locator.address)) return false;
  if ("fetch" in observed && observed.fetch !== null && !soundFetch(observed.fetch, ctx)) return false;
  switch (observed.route) {
    case "direct":
      return soundAddress(observed.servedBy) && observed.otherOrigins.every(soundAddress);
    case "archive":
      return soundAddress(observed.archive);
    case "own_browser": {
      const { unprotected, copy } = observed.source;
      return (
        isMembersOwn(ctx) &&
        unprotected === isOverHttp(observed.locator.address) &&
        (copy === null || isCopyStated(copy))
      );
    }
    case "imported":
      return named(observed.publisher) && (observed.fetch !== null || isMembersOwn(ctx) || ctx.class === "scheduler");
    case "register_part":
      return (
        parseInstant(observed.fileAt).ok &&
        (observed.fetch === null) === (observed.servedBy === null) &&
        (observed.servedBy === null || soundAddress(observed.servedBy)) &&
        (observed.fetch !== null) === (observed.fromDocument === null) &&
        (observed.inside === null || named(observed.inside)) &&
        (isMembersOwn(ctx) || ctx.class === "scheduler")
      );
    case "unpacked":
      return named(observed.innerPath);
    case "with_page":
      return soundAddress(observed.retrievedFrom) && soundAddress(observed.servedBy);
    case "redacted":
      return (
        couldBeMember(ctx, observed.madeBy) &&
        observed.removed.length > 0 &&
        observed.removed.every((one) => named(one.class) && named(one.reason))
      );
    case "upload":
      return named(observed.source.giver);
    case "doorbell":
      return named(observed.source.receipt);
    default:
      return true;
  }
}
