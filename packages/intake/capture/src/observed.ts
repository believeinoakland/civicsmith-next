// What was observed of an arrival: whether it can be what happened, and what of it an arrival's row states. Pure.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Fetch, isObservationSound, type Observation } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { inOrder, isWords } from "./values.ts";

export type Came = C.Arrived["came"];
const CAME: Readonly<Record<Observation["route"], Came>> = {
  direct: "fetched",
  archive: "fetched",
  upload: "given",
  doorbell: "pulled",
  own_browser: "own_browser",
  in_person: "in_person",
  unpacked: "unpacked",
  with_page: "with_page",
  redacted: "redacted",
  imported: "imported",
  register_part: "register_part",
};
export const cameBy = (observed: Observation): Came => CAME[observed.route];

/** The address it gives as the document's own, `null` for none. */
export const addressOf = (observed: Observation): string | null =>
  "locator" in observed && observed.locator.locator === "address" ? observed.locator.address : null;
/** The fetch of its own that it states, `null` for none: a page's part states only where its own bytes came from. */
export const fetchOf = (observed: Observation): Fetch | null => ("fetch" in observed ? observed.fetch : null);
/** The document it is cut or made from, `null` for none. */
export function sourceOf(observed: Observation): Id<string> | null {
  if (observed.route === "unpacked") return observed.containerDocument;
  if (observed.route === "with_page") return observed.pageDocument;
  if (observed.route === "redacted") return observed.originalDocument;
  return observed.route === "register_part" ? observed.fromDocument : null;
}

/** What an arrival's row states of where a copy came from and how, whoever is behind it. */
export type HowItCame = {
  readonly came: Came;
  readonly address: string | null;
  readonly normal: string | null;
  readonly servedBy: C.AddressServed["by"] | null;
  /** `null` too for an archive's copy of which the archive didn't say when it took it. */
  readonly servedAt: Instant | null;
  readonly unprotected: boolean;
  readonly fetched: boolean;
  readonly public: boolean;
};
const isHttp = (address: string): boolean => /^\s*http:/i.test(address);

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function howItCame(observed: Observation, transport: C.Transport | null): HowItCame {
  const came = cameBy(observed);
  const address = addressOf(observed);
  const fetch = fetchOf(observed);
  const servedBy = (): HowItCame["servedBy"] => {
    if (address === null || came === "register_part") return null;
    if (observed.route === "archive") return "archive";
    if (observed.route === "with_page") return observed.archivedAt === null ? "publisher" : "archive";
    return fetch === null ? "stated" : "publisher";
  };
  const servedAt = (): Instant | null => {
    if (observed.route === "archive") return observed.archivedAt;
    if (observed.route === "with_page") {
      const { archivedAt, servedAt } = observed;
      return archivedAt === "not_told" ? null : (archivedAt ?? servedAt);
    }
    return transport?.at ?? null;
  };
  const at = servedAt();
  return {
    came,
    address,
    // The part kept of a register's file is no version of what the file's address serves.
    normal: address === null || came === "register_part" ? null : normalizeAddress(address),
    servedBy: servedBy(),
    servedAt: at === null ? null : inOrder(at),
    unprotected: cameUnprotected(observed, transport),
    fetched: fetch !== null || came === "with_page",
    // Of what is made from a document of the record, that document says it.
    public: fetch !== null || came === "with_page" || (address !== null && sourceOf(observed) === null),
  };
}
function cameUnprotected(observed: Observation, transport: C.Transport | null): boolean {
  if (observed.route === "own_browser") return observed.source.unprotected;
  // Each address is written as it was asked: where a redirect leads to is asked over https first, whatever it says.
  if (transport !== null && (isHttp(transport.servedFrom) || transport.redirects.some(({ from }) => isHttp(from))))
    return true;
  const from = observed.route === "with_page" ? observed.retrievedFrom : fetchOf(observed)?.retrievedFrom;
  return from !== undefined && isHttp(from);
}

/** How a copy came from its source, `null` for what was not fetched. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
export const servedOf = (transport: C.Transport | null): C.CopyServed | null =>
  transport === null
    ? null
    : {
        route: transport.through.route,
        from: transport.servedFrom,
        redirected: transport.redirects.length > 0,
        at: transport.through.route === "archive" ? transport.through.archivedAt : transport.at,
      };

/** What was observed, without the digest of a document it was made from: that one is named by its id, and once it is
 *  expunged no digest that rests on its bytes stays with another. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function withoutDigest(observed: Observation): object {
  switch (observed.route) {
    case "unpacked":
      return { ...observed, container: null };
    case "with_page":
      return { ...observed, page: null };
    case "redacted":
      return { ...observed, original: null };
    case "register_part":
      return observed.fromDocument === null ? observed : { ...observed, file: null };
    default:
      return observed;
  }
}
/** A digest of all that is stated of an arrival but its instant and any digest of another document, whether its bytes
 *  came unprotected with it, which no receipt states and its letter goes by: one that states nothing else than the latest
 *  receipt has none of its own. */
export const saidOf = (filing: C.DocumentFiling, by: Actor | null, unprotected: boolean): string =>
  sha256(
    canonicalJson([
      withoutDigest(filing.observed),
      filing.evidence,
      filing.letter,
      by,
      unprotected,
    ] as unknown as JsonValue),
  );

// ---- whether it can be what happened ----

/** Whether `kernel/provenance` would take what was observed, and whether what it takes in words is within the bound
 *  here: judged beforehand, since it records a receipt only once a document is written. */
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export function judgeObserved(
  ctx: CallContext,
  observed: Observation,
  most: number,
): C.WordsMalformed | "observation_malformed" | null {
  if (!isObservationSound(observed, ctx)) return "observation_malformed";
  const words: readonly string[] = [
    ...("locator" in observed && observed.locator.locator === "in_hand" ? [observed.locator.custody] : []),
    ...(observed.route === "upload" ? [observed.source.giver] : []),
    ...(observed.route === "in_person" ? [observed.deviceOrSetting, observed.attestation] : []),
  ];
  return words.every((one) => isWords(one, most)) ? null : "words_malformed";
}

/** Whether a giver stated, or the receipt given for a sender with no name, is the handle of one of these members. */
export function namesCapturer(observed: Observation, members: readonly (Actor | null)[]): boolean {
  if (observed.route !== "upload" && observed.route !== "doorbell") return false;
  const plain = (name: string): string => name.trim().replace(/^@/, "").trim().toLowerCase();
  const said = plain(observed.source.source === "stated" ? observed.source.giver : observed.source.receipt);
  return members.some((member) => member !== null && plain(member) === said);
}
