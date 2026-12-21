// Building a receipt's chain of hops and its content authority from what the capturing component observed. Pure: the
// caller passes the instant, the actor and, for an unpacked capture, the chain of its container.
import { canonicalJson, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { ContentAuthority, Hop, Locator, Observation } from "../contract.ts";

/** The chain of the container an unpacked capture was cut from: its hops, whether it was fetched, and how many
 *  containers it lies inside itself; `null` when the container has no receipt to read. */
export type ContainerChain = {
  readonly hops: readonly Hop[];
  readonly fetched: boolean;
  readonly depth: number;
} | null;

/** What a receipt is built of, short of its capture, document, actor and evidence. */
export type Built = {
  readonly fetched: boolean;
  readonly hops: readonly Hop[];
  readonly authority: ContentAuthority;
  readonly address: string | null;
  readonly depth: number;
};

// A hop's evidence: the kind of evidence, a code, and the facts the observation gave of it, as canonical JSON.
const evidence = (kind: string, facts: Readonly<Record<string, JsonValue>> = {}): string =>
  canonicalJson({ kind, ...facts });

const hop = (
  who: string,
  sha256: Sha256Hex,
  locator: Locator,
  at: Instant | null,
  shown: string,
  binding: Hop["binding"],
): Hop => Object.freeze({ who, asserts: Object.freeze({ sha256, locator, at }), evidence: shown, binding });

// A response the system read over TLS is bound to the host that served it; over plain HTTP it is only stated.
const servedBinding = (address: string): Hop["binding"] => (/^https:\/\//i.test(address) ? "bound" : "stated");

// The host an address names, lower-cased, as the origin a second hop reaches; an address that names none is named
// whole.
function hostOf(address: string): string {
  const host = /^[a-z][a-z0-9+.-]*:\/\/(?:[^/?#@]*@)?(\[[^\]]*\]|[^/?#:]+)/i.exec(address)?.[1];
  return host === undefined ? address : host.toLowerCase();
}

// The locator an entry cut from a container is read at: the container's own address with the inner path after `#`,
// so the entry is never taken for a version of its container; in hand, the container's custody; or, with no chain of
// the container to read, the container's digest.
function entryLocator(container: Sha256Hex, innerPath: string, chain: ContainerChain): Locator {
  const outer = chain?.hops[0]?.asserts.locator;
  if (outer?.locator === "in_hand") return outer;
  const base = outer?.locator === "address" ? outer.address : `sha256:${container}`;
  return Object.freeze({ locator: "address", address: `${base}#${innerPath}` });
}

const undetermined = (otherOrigins: readonly string[], by: Actor, at: Instant): ContentAuthority =>
  Object.freeze({ status: "undetermined", otherOrigins: Object.freeze([...new Set(otherOrigins)]), by, at });

/** Builds the receipt's chain, from the team back to the origin, and its content authority, from the observation:
 *  the instant of receipt, the actor whose act the capture is, the system's name, and the container's chain for an
 *  unpacked capture. The authority is the host only for a direct capture the host alone supplied; every other is
 *  undetermined, naming each origin besides the host that supplied it. */
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
export function buildChain(
  capture: Sha256Hex,
  observed: Observation,
  at: Instant,
  caller: Actor,
  system: Actor,
  container: ContainerChain,
): Built {
  switch (observed.route) {
    // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
    // canon:mfgg9y — Authority follows the data, not the code that rendered it
    case "direct": {
      const { address } = observed.locator;
      const alone = observed.hostAlone && observed.otherOrigins.length === 0;
      return {
        fetched: true,
        hops: [
          hop(observed.servedBy, capture, observed.locator, at, evidence("served_response"), servedBinding(address)),
        ],
        authority: alone
          ? Object.freeze({ status: "determined", issuer: observed.servedBy, by: system, at })
          : undetermined(observed.otherOrigins, system, at),
        address,
        depth: 0,
      };
    }
    // canon:fc2wc8 — Trust through an intermediary is accepted when disclosed, with the grade adjusted
    // canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
    // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
    case "archive": {
      const { address } = observed.locator;
      return {
        fetched: true,
        hops: [
          hop(observed.archive, capture, observed.locator, at, evidence("archive_response"), "bound"),
          hop(
            hostOf(address),
            capture,
            observed.locator,
            observed.archivedAt,
            evidence("archive_claim", { archive: observed.archive }),
            "stated",
          ),
        ],
        authority: undetermined([observed.archive], system, at),
        address,
        depth: 0,
      };
    }
    // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
    case "upload":
    case "doorbell":
      return {
        fetched: false,
        hops: [hop(caller, capture, observed.locator, null, evidence(observed.route), "stated")],
        authority: undetermined([], system, at),
        address: observed.locator.locator === "address" ? observed.locator.address : null,
        depth: 0,
      };
    // canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
    case "unpacked": {
      const locator = entryLocator(observed.container, observed.innerPath, container);
      const entry = hop(
        system,
        capture,
        locator,
        at,
        evidence("container_entry", { container: observed.container, inner_path: observed.innerPath }),
        "bound",
      );
      return {
        fetched: container?.fetched ?? false,
        hops: [entry, ...(container?.hops ?? [])],
        authority: undetermined([], system, at),
        address: locator.locator === "address" ? locator.address : null,
        depth: (container?.depth ?? 0) + 1,
      };
    }
    // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
    case "in_person":
      return {
        fetched: false,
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
      };
    // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
    case "imported":
      return {
        fetched: true,
        hops: [
          hop(
            observed.publisher,
            capture,
            observed.locator,
            null,
            evidence("published_edition", { edition: observed.edition }),
            "stated",
          ),
        ],
        authority: undetermined([], system, at),
        address: observed.locator.address,
        depth: 0,
      };
  }
}
