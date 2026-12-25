// The contract of `found/signatures`: verifying SSHSIG signatures over the statements this system signs, the keys that
// sign a release, and RFC 3161 timestamp requests and responses. Pure: no storage, no clock, no network.
// It verifies and never signs: a release is signed by stock `ssh-keygen -Y sign` in the locked signing environment, and
// what a device has signed in a browser is only written here in the form of an SSH signature.

import * as keys from "./src/keys.ts";
import * as release from "./src/release.ts";
import * as sshsig from "./src/sshsig.ts";
import * as statements from "./src/statements.ts";
import * as timestamps from "./src/timestamps.ts";
import * as together from "./src/together.ts";

// ---- kinds ----

declare const sshPublicKey: unique symbol;
/** A public key of either kind (`KeyKind`) as the bare base64 of its wire form: the `AAAA…` field of an authorized_keys
 * line. A device's holds the address it was made for too, and nothing else of the device. */
export type SshPublicKey = string & { readonly [sshPublicKey]: true };

/** The kinds of key a signature may be by. `personal`: an `ssh-ed25519` key, held in a file or by a browser. `device`:
 * one a device holds and uses only where its owner confirms it there, by a fingerprint, a face or a PIN, or by touching a
 * security key; it is OpenSSH's `sk-ecdsa-sha2-nistp256@openssh.com`, as a browser makes one by Web Authentication with
 * the algorithm ES256. A built-in device and a security key are one kind, though a signature may let a reader tell them
 * apart, by what `armorDeviceAnswer` says it holds. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export type KeyKind = "personal" | "device";

declare const sha256HexBrand: unique symbol;
// canon:z4kz1j — Product packages are written in strict TypeScript
/** A SHA-256 digest as 64 lowercase hexadecimal characters, so a digest cannot be passed where a statement wants an
 * id, or an id where it wants a digest. */
export type Sha256Hex = string & { readonly [sha256HexBrand]: true };

// canon:jfdt3y — Namespace, of a signature
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
/** What a signature is declared to be for; a signature made in one is never accepted in another. */
export type Namespace =
  | typeof NS_RELEASE
  | typeof NS_RATIFY
  | typeof NS_FLEET
  | typeof NS_NOTICE
  | typeof NS_DOCKET
  | typeof NS_RELEASE_NOTICE
  | typeof NS_TEAM
  | typeof NS_AI_LIST
  | typeof NS_COPY;

// ---- refusals ----

/** The input is not what it must be: not a version-1 SSHSIG by a key of either kind with a sha512 or sha256 inner
 * hash; by a device's key, one whose answer does not say that somebody was there, was made at another address than the
 * key's or inside another site's page, or carries more of the device than is needed to check it (an attestation, an
 * extension, or a field of the client data that a browser need not write), or a key that is no point of its curve; one
 * followed by a damaged account of what it was signed together with; no statement at all where some must be, or one
 * given alone that reads as the line of several signed together; a message that is not bytes, a timestamp response that
 * is not DER of a TimeStampResp, or a token that is not DER of signed data over a version-1 TSTInfo or, where its
 * instant is asked for, states no UTC instant that exists. */
export interface Malformed {
  readonly ok: false;
  readonly code: "malformed";
}

/** The signature was made in another namespace than the one asked for. */
export interface WrongNamespace {
  readonly ok: false;
  readonly code: "wrong-namespace";
  readonly expected: string;
  readonly got: string;
}

/** The key the signature carries is not on the list of keys allowed. */
export interface UnknownKey {
  readonly ok: false;
  readonly code: "unknown-key";
  readonly key: SshPublicKey;
}

/** The signature does not verify over the message with the key it carries. */
export interface BadSignature {
  readonly ok: false;
  readonly code: "bad-signature";
  readonly key: SshPublicKey;
}

/** The runtime refused the operation the key needs, which says nothing of the signature. */
export interface CryptoUnavailable {
  readonly ok: false;
  readonly code: "crypto-unavailable";
}

/** The named field cannot be stated exactly, so no bytes are built over it. */
export interface MalformedField<Field extends string> {
  readonly ok: false;
  readonly code: "malformed-field";
  readonly field: Field;
}

/** A field of a notice or docket statement: the id, the revision or entry number, or the digest. */
export type StatementField = "id" | "number" | "digest";

/** A field of the permission for a complete copy. */
export type CopyField = "team" | "asking" | "signer" | "day" | "reason";

/** A field of a release notice, `running` and `signature` among them when a notice is verified. */
export type NoticeField =
  | "notice"
  | "version"
  | "date"
  | "manifest"
  | "security"
  | "notes"
  | "notes.members"
  | "notes.administrators"
  | "notes.must_do"
  | "running"
  | "signature";

/** A fleet member carries no compatibility date. */
export interface MemberCompatUnstated {
  readonly ok: false;
  readonly code: "member-compat-unstated";
  readonly member: string;
}

/** A fleet member carries no list of compatibility flags; an empty list must arrive as one. */
export interface MemberFlagsUnstated {
  readonly ok: false;
  readonly code: "member-flags-unstated";
  readonly member: string;
}

/** A part of a fleet member carries no module type. */
export interface PartTypeUnstated {
  readonly ok: false;
  readonly code: "part-type-unstated";
  readonly member: string;
  readonly path: string;
}

/** A correctly signed release notice is not newer than the version that runs. */
export interface NotNewer {
  readonly ok: false;
  readonly code: "not-newer";
  readonly version: string;
  readonly running: string;
}

/** The digest given is not 64 hexadecimal characters. */
export interface MalformedDigest {
  readonly ok: false;
  readonly code: "malformed-digest";
}

/** The nonce given holds no bytes. */
export interface EmptyNonce {
  readonly ok: false;
  readonly code: "empty-nonce";
}

/** The token echoes another nonce than the one given, or none: it does not answer that request. */
export interface WrongNonce {
  readonly ok: false;
  readonly code: "wrong-nonce";
}

/** The token's imprint is not the SHA-256 digest given: another digest, or one of another algorithm. */
export interface WrongImprint {
  readonly ok: false;
  readonly code: "wrong-imprint";
}

/** The authority refused: a status other than granted (0) or granted with modifications (1). */
export interface Rejected {
  readonly ok: false;
  readonly code: "rejected";
  readonly status: number;
}

/** The authority granted the request but sent no token. */
export interface NoToken {
  readonly ok: false;
  readonly code: "no-token";
  readonly status: number;
}

/** The token's imprint is not the SHA-256 digest asked about, or the digest given is not 64 hexadecimal characters. */
export interface NotBound {
  readonly ok: false;
  readonly code: "not-bound";
  readonly status: number;
}

// ---- answers ----

/** A signature that verified: the key that made it, and its namespace. */
export interface Verified {
  readonly ok: true;
  readonly key: SshPublicKey;
  readonly namespace: Namespace;
}

/** The key a signature carries. */
export interface SignatureKey {
  readonly ok: true;
  readonly key: SshPublicKey;
}

/** What a browser answers when a device signs, as the bytes of `AuthenticatorAssertionResponse`'s three fields of these
 * names. */
export interface DeviceAnswer {
  readonly clientDataJSON: Uint8Array;
  readonly authenticatorData: Uint8Array;
  readonly signature: Uint8Array;
}

/** An armored SSHSIG. */
export interface Armored {
  readonly ok: true;
  readonly armored: string;
}

/** Several statements to be signed by one signature: `statement`, the one line it is over; and `after`, for each of them
 * in the order given, the text that makes that signature its own once it stands right after it. */
export interface Together {
  readonly ok: true;
  readonly statement: Uint8Array;
  readonly after: readonly string[];
}

/** The bytes of a statement, to be signed or verified. */
export interface StatementBytes {
  readonly ok: true;
  readonly bytes: Uint8Array;
}

/** The text of a statement, to be signed or verified as its UTF-8. */
export interface StatementText {
  readonly ok: true;
  readonly text: string;
}

/** What an administrator permits: the team by its slug; the number of the asking; their own handle; the day by which
 * passphrases are chosen, as `YYYY-MM-DD`; and their reason. */
export type CopyPermission = {
  readonly team: string;
  readonly asking: number;
  readonly signer: string;
  readonly day: string;
  readonly reason: string;
};

/** A release notice's fields. */
export interface ReleaseNotice {
  readonly version: string;
  readonly date: string;
  readonly manifest: string;
  readonly security: boolean;
  readonly notes: ReleaseNotes;
}

/** A release notice's three notes: for members, for administrators, and what an administrator must do. */
export interface ReleaseNotes {
  readonly members: string;
  readonly administrators: string;
  readonly must_do: string;
}

/** A release notice that verified, as a frozen copy of exactly its fields. */
export interface AcceptedNotice {
  readonly ok: true;
  readonly notice: ReleaseNotice;
}

/** What a fleet statement states: the version, the main program, and each fleet member. */
export interface FleetRelease {
  readonly version: string;
  readonly plane: { readonly sha256: string; readonly bytes: number; readonly asset: string };
  readonly members: readonly FleetMember[];
}

/** One fleet member as its manifest states it; `compat` and each part's `type` are refused when unstated. */
export interface FleetMember {
  readonly member: string;
  readonly sha256: string;
  readonly bytes: number;
  readonly asset: string;
  readonly compat?: { readonly date?: string; readonly flags?: readonly string[] } | null;
  readonly services?: readonly { readonly binding: string; readonly service: string }[] | null;
  readonly parts?: readonly FleetPart[] | null;
}

/** One upload part of a fleet member. */
export interface FleetPart {
  readonly path: string;
  readonly type?: string;
  readonly sha256: string;
  readonly bytes: number;
}

/** A timestamp request: its DER, and the nonce it carries. */
export interface TimestampQuery {
  readonly ok: true;
  readonly der: Uint8Array;
  readonly nonce: Uint8Array;
}

/** A granted timestamp response bound to the digest asked about: its status and the token's own DER. */
export interface TimestampToken {
  readonly ok: true;
  readonly status: number;
  readonly token: Uint8Array;
}

/** The instant a timestamp's token states: UTC, written `YYYY-MM-DDTHH:MM:SS.sssZ`. An authority may state a finer
 * fraction than a millisecond; what is finer is cut off, never rounded up to a later instant. A fraction ending in
 * zeros is read, though RFC 3161 forbids writing one. */
export interface TimestampInstant {
  readonly ok: true;
  readonly states: string;
}

/** The token echoes the nonce given, so it was made for that request. */
export interface NonceEchoed {
  readonly ok: true;
}

/** The token's imprint is the digest given, so what the token states, it states of the bytes of that digest. */
export interface ImprintMatched {
  readonly ok: true;
}

// ---- namespaces ----

/** The namespace of a release's main program bytes. */
export const NS_RELEASE: "bio-release" = statements.NS_RELEASE;
/** The namespace of a member's ratifications and of a capturing member's account of a capture. */
export const NS_RATIFY: "bio-ratify" = statements.NS_RATIFY;
// canon:9ezbd8 — The fleet statement is signed separately, in its own namespace
/** The namespace of a release's fleet statement. */
export const NS_FLEET: "bio-release-fleet" = statements.NS_FLEET;
/** The namespace of a "working on" notice. */
export const NS_NOTICE: "bio-working-on" = statements.NS_NOTICE;
/** The namespace of a public docket entry. */
export const NS_DOCKET: "bio-docket" = statements.NS_DOCKET;
/** The namespace of a release notice. */
export const NS_RELEASE_NOTICE: "bio-release-notice" = statements.NS_RELEASE_NOTICE;
/** What the team's copy states for itself, such as its receipt of an archive's copy, signed by the team's own key. */
export const NS_TEAM: "civicsmith-team" = statements.NS_TEAM;
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
/** The namespace of the list of AIs Civicsmith publishes, signed over the UTF-8 of the list's text exactly as sent. */
export const NS_AI_LIST: "civicsmith-ai-list" = statements.NS_AI_LIST;
/** The namespace of an administrator's permission for one complete copy of their team's record. */
export const NS_COPY: "civicsmith-copy" = statements.NS_COPY;

// ---- signatures ----

// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
// canon:azw8qf — A trust primitive with no verification path outside Civicsmith is not adopted
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
/**
 * Verifies an armored SSHSIG over the exact bytes of `message`, as `ssh-keygen -Y verify` would: in `namespace`
 * only, and only by a key in `allowedKeys` (each a bare base64 key, a full key line or an allowed_signers line), of
 * either kind. The namespace is judged first, then the key, then the signature. A signature made over several statements
 * together, as `stateTogether` joins them, is verified for the one it is given for, and `message` is that one's bytes.
 * That a device's owner was there is judged, and nothing else is told of how they confirmed it. Never throws: anything
 * unusable is a refusal.
 */
export const verifySshsig: (
  armored: string,
  message: Uint8Array,
  namespace: Namespace,
  allowedKeys: readonly string[],
) => Promise<Verified | Malformed | WrongNamespace | UnknownKey | BadSignature | CryptoUnavailable> =
  sshsig.verifySshsig;

/** The key an armored SSHSIG carries, nothing verified. */
export const keyOfSignature: (armored: string) => SignatureKey | Malformed = sshsig.keyOfSignature;

/** The key a bare base64 key, a full key line or an allowed_signers line names, or null when it names none of either
 * kind. */
export const normalizeKey: (entry: string) => SshPublicKey | null = keys.normalizeKey;

/** Which kind a key is. */
export const keyKind: (key: SshPublicKey) => KeyKind = keys.keyKind;

/** A key as a full key line without a comment: its type's name, a space and the key, as an authorized_keys line has it. */
export const keyLine: (key: SshPublicKey) => string = keys.keyLine;

// ---- a device's signature ----

/** The key of a device from what the browser gave when it was made: the DER that `getPublicKey()` answers, and the
 * address the key was made for (Web Authentication's `rp.id`, a host name). It is null for a key of another algorithm
 * than ES256, or an address that is no host name in lower case. */
export const deviceKeyOf: (spki: Uint8Array, address: string) => SshPublicKey | null = keys.deviceKeyOf;

/** The challenge to give the browser (`navigator.credentials.get`) so that a device's answer is a signature over
 * `message` in `namespace`. */
export const deviceChallenge: (message: Uint8Array, namespace: Namespace) => Promise<Uint8Array> =
  sshsig.deviceChallenge;

// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
/** A device's answer to `deviceChallenge` as the armored SSHSIG that `verifySshsig` takes, and `ssh-keygen -Y verify`
 * too. It verifies nothing: an answer by another key, or to another challenge, is found out by `verifySshsig`. Whoever
 * reads it learns the page the member signed at, the device's count of its signatures, whether the device knew its owner by
 * a finger, a face or a PIN or only felt a touch, and whether the key can be, and is, on other devices too. The signature
 * covers them all, so none can be left out. None names the device, its make or its number. */
export const armorDeviceAnswer: (key: SshPublicKey, namespace: Namespace, answer: DeviceAnswer) => Armored | Malformed =
  sshsig.armorDeviceAnswer;

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
/** Joins statements so that one signature covers them all, as where a device asks its owner at every signature, and each
 * can still be checked by itself. A key of either kind signs `statement`, once; each statement's own signature is that
 * armored signature with its text of `after` following it, and `verifySshsig` takes it for that statement and for no
 * other. It tells nothing of the others but digests. One statement given alone is `statement` itself, and nothing follows
 * its signature. */
export const stateTogether: (statements: readonly Uint8Array[]) => Promise<Together | Malformed> =
  together.stateTogether;

// ---- statements ----

/** The digest `text` spells when it is 64 lowercase hexadecimal characters, or null. */
export const sha256Hex: (text: string) => Sha256Hex | null = statements.sha256Hex;

/** The bytes a member signs to ratify a bundle: `bio-ratify <bundle id> <bundle sha>` and a newline. */
export const ratifyStatement: (bundleId: string, bundleSha: Sha256Hex) => Uint8Array = statements.ratifyStatement;

/** The bytes a member signs to ratify one edition of a case: `bio-ratify-case <case id> <edition> <document sha>`
 * and a newline. */
export const caseRatifyStatement: (caseId: string, edition: number, docSha: Sha256Hex) => Uint8Array =
  statements.caseRatifyStatement;

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
/** The bytes a capturing member signs, in `NS_RATIFY`, for their account of a capture: `bio-capture-account
 * <capture sha>`, a newline, and the text exactly as given. */
export const captureAccountStatement: (captureSha: Sha256Hex, text: string) => Uint8Array =
  statements.captureAccountStatement;

// canon:2cekjp — "Working on" notice
/** The bytes an owner signs for one revision of a "working on" notice: `bio-working-on <notice id> <revision>
 * <sha>` and a newline. The id must be one ASCII token of letters and digits joined by single hyphens, the revision a
 * whole number from 1, and the sha 64 lowercase hex characters. These forms keep the line from reading two ways; they
 * do not judge that the id is a real record id, which the caller checks against the record grammar before it asks
 * for a signature and when it takes in another team's notice. */
export const noticeStatement: (
  noticeId: string,
  revision: number,
  sha: Sha256Hex,
) => StatementBytes | MalformedField<StatementField> = statements.noticeStatement;

// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
/** The bytes a case's manager signs for one docket entry: `bio-docket <case id> <entry number> <sha>` and a newline,
 * each field held to the same forms as a notice's. As with a notice, whether the case id is a real record id is the
 * caller's to judge against the record grammar, before signing and when it takes in another team's docket entry. */
export const docketStatement: (
  caseId: string,
  entry: number,
  sha: Sha256Hex,
) => StatementBytes | MalformedField<StatementField> = statements.docketStatement;

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
/** The text an administrator signs, in `NS_COPY`, to permit one complete copy: `civicsmith-copy/1`; `kind complete`;
 * `team <slug>`; `asking <number>`; `signer <handle>`; `passphrases by <day>`; an empty line; and the reason exactly as
 * given, with nothing after it. Each line but the last ends in a newline. The slug and the handle must each be one
 * token of printable ASCII without a space, the number a whole number from 1, the day a real day of the calendar, and
 * the reason not blank and without half a character (a lone surrogate); so no two permissions make one text. */
export const copyStatement: (permission: CopyPermission) => StatementText | MalformedField<CopyField> =
  statements.copyStatement;

// canon:cezt8m — Fleet statement
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
/**
 * The fleet statement one signature covers in `NS_FLEET`: a header line `bio-release-fleet/2`, the version, the main
 * program's line, then one line per member sorted by name, stating its bytes, its compatibility date and sorted
 * flags (`-` for none), its sorted service bindings and its sorted parts; empty lists are stated, never omitted. A
 * fact the manifest leaves unstated refuses the whole statement.
 */
export const fleetStatement: (
  release: FleetRelease,
) => StatementText | MemberCompatUnstated | MemberFlagsUnstated | PartTypeUnstated = statements.fleetStatement;

// ---- release keys and the release notice ----

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
// canon:cye777 — There is one release key; a development build reaches a test copy by a direct deploy, never by a signature
// canon:ga2tfk — The installer refuses a release that no key on its list signed
/** The public lines of the keys that sign a release, the release key and then the recovery key; frozen. */
export const RELEASE_KEYS: readonly string[] = release.RELEASE_KEYS;

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
/** The public lines of the keys that sign the list of AIs, for `verifySshsig` in `NS_AI_LIST`; frozen. None of them is
 * a release key, so whoever holds one can sign a list and never a release. It is empty while no such key is held, and
 * then every list is refused as signed by an unknown key. */
export const AI_LIST_KEYS: readonly string[] = release.AI_LIST_KEYS;

/** The most characters (code points) each note of a release notice may hold. */
export const RELEASE_NOTES_MAX: number = release.RELEASE_NOTES_MAX;

/**
 * The bytes a release notice is signed over in `NS_RELEASE_NOTICE`: six lines, `bio-release-notice/1`, the version
 * (`<n>.<n>.<n>`), the date (a YYYY-MM-DD that exists), the manifest's sha (64 lowercase hex), the security mark
 * (`yes` or `no`) and the notes as one line of JSON with sorted keys. The notes are exactly members and
 * administrators (non-empty) and must_do, each at most `RELEASE_NOTES_MAX` characters. Each field is read once; the
 * first that cannot be stated exactly is named.
 */
export const releaseNoticeStatement: (notice: unknown) => StatementBytes | MalformedField<NoticeField> =
  release.releaseNoticeStatement;

// canon:feywyd — An instance checks once a day for a newer signed release, and installs nothing itself
/**
 * Judges a release notice fetched from the network: well formed, signed in `NS_RELEASE_NOTICE` over exactly its
 * fields by a key in `allowedKeys` (by default `RELEASE_KEYS`), and newer than `running`. The signature is judged
 * before the version, so a replayed or older notice is refused as not newer only when the publisher signed it.
 * Never throws.
 */
export const verifyReleaseNotice: (
  notice: unknown,
  armored: string,
  running: string,
  allowedKeys?: readonly string[],
) => Promise<
  | AcceptedNotice
  | MalformedField<NoticeField>
  | WrongNamespace
  | UnknownKey
  | BadSignature
  | CryptoUnavailable
  | NotNewer
> = release.verifyReleaseNotice;

// ---- timestamps and the public archive ----

// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
/** The DER of an RFC 3161 TimeStampReq over a SHA-256 digest (64 hex characters) with the nonce given, asking for
 * the authority's certificate; byte for byte what `openssl ts -query -sha256 -cert` writes. */
export const timestampRequest: (sha256Hex: string, nonce: Uint8Array) => TimestampQuery | MalformedDigest | EmptyNonce =
  timestamps.timestampRequest;

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
/** Reads an RFC 3161 TimeStampResp: granted, with a token whose imprint is the digest asked about, or the refusal.
 * Neither the token's signature nor the nonce it echoes is checked here: the nonce is `checkTimestampNonce`'s, and the
 * signature is checked by stock tools, as `openssl ts -verify`. Never throws. */
export const parseTimestampResponse: (
  bytes: Uint8Array,
  expectDigestHex: string,
) => TimestampToken | Malformed | Rejected | NoToken | NotBound = timestamps.parseTimestampResponse;

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
/** The instant a token states, from the token `parseTimestampResponse` returned or one held since. It is what the token
 * says: the authority's signature over it is not checked here. Never throws. */
export const timestampInstant: (token: Uint8Array) => TimestampInstant | Malformed = timestamps.timestampInstant;

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
/** Whether a token, held by itself and not in an authority's whole response, is over the SHA-256 digest given (64 hex
 * characters, in either case). The token's own imprint alone is compared, never a digest found elsewhere in it. The
 * authority's signature is not checked here. Never throws. */
export const checkTimestampImprint: (
  token: Uint8Array,
  sha256Hex: string,
) => ImprintMatched | Malformed | MalformedDigest | WrongImprint = timestamps.checkTimestampImprint;

/** Whether a token echoes the nonce its request carried, as `timestampRequest` returned it. A token echoing another, or
 * none, answers some other request, so an answer replayed on the way is refused. The two are compared as the whole
 * numbers they are sent as, so leading zero bytes count for nothing. Never throws. */
export const checkTimestampNonce: (
  token: Uint8Array,
  nonce: Uint8Array,
) => NonceEchoed | Malformed | EmptyNonce | WrongNonce = timestamps.checkTimestampNonce;

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
/** The timestamp authorities to ask, in order; frozen, and never a caller's. */
export const TSA_ENDPOINTS: readonly string[] = timestamps.TSA_ENDPOINTS;

/** The media type of a timestamp request. */
export const TSA_CONTENT_TYPE: "application/timestamp-query" = timestamps.TSA_CONTENT_TYPE;

/** The media type of a timestamp response. */
export const TSA_ACCEPT: "application/timestamp-reply" = timestamps.TSA_ACCEPT;

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
/** The public archive's save address, to which the locator to archive is appended; asked anonymously. */
export const ARCHIVE_SAVE_BASE: "https://web.archive.org/save/" = timestamps.ARCHIVE_SAVE_BASE;

/** The name of the archive service, as provenance records it. */
export const ARCHIVE_SERVICE: "web.archive.org/save (anonymous)" = timestamps.ARCHIVE_SERVICE;

/** What the public archive answered: its headers and the response's own url. */
export interface ArchiveAnswer {
  readonly headers: { get(name: string): string | null };
  readonly url: string;
}

/** The archived locator an archive's answer names: from the content-location header, then the location header,
 * then the response's url, the first that names one; null when none does. Never throws. */
export const archiveLocatorFrom: (answer: ArchiveAnswer) => string | null = timestamps.archiveLocatorFrom;
