// The statements this system signs, each spelled in one place so that whoever asks for a signature and whoever
// verifies it, in different processes and months apart, build the same bytes. A divergence would read exactly like a
// forgery. Every statement's leading token is its own, so no two kinds of statement are ever the same bytes.

import type {
  CopyField,
  CopyPermission,
  FleetRelease,
  MalformedField,
  MemberCompatUnstated,
  MemberFlagsUnstated,
  PartTypeUnstated,
  Sha256Hex,
  StatementBytes,
  StatementField,
  StatementText,
} from "../contract.ts";
import { utf8 } from "./bytes.ts";
import { dateExists } from "./calendar.ts";

export const NS_RELEASE = "bio-release";
export const NS_RATIFY = "bio-ratify";
export const NS_FLEET = "bio-release-fleet";
export const NS_NOTICE = "bio-working-on";
export const NS_DOCKET = "bio-docket";
export const NS_RELEASE_NOTICE = "bio-release-notice";
export const NS_TEAM = "civicsmith-team";
export const NS_AI_LIST = "civicsmith-ai-list";
export const NS_COPY = "civicsmith-copy";

const SHA256_HEX = /^[0-9a-f]{64}$/;

export function sha256Hex(text: string): Sha256Hex | null {
  return typeof text === "string" && SHA256_HEX.test(text) ? (text as Sha256Hex) : null;
}

export function ratifyStatement(bundleId: string, bundleSha: Sha256Hex): Uint8Array {
  return utf8(`bio-ratify ${bundleId} ${bundleSha}\n`);
}

// A case edition is identified by the pair of case and edition, so the edition is in the bytes; the leading token
// keeps a case ratification from ever being a bundle ratification's bytes, whatever the ids turn out to be.
export function caseRatifyStatement(caseId: string, edition: number, docSha: Sha256Hex): Uint8Array {
  return utf8(`bio-ratify-case ${caseId} ${edition} ${docSha}\n`);
}

const CAPTURE_ACCOUNT_TOKEN = "bio-capture-account";

// An account is prose, so nothing in it is refused: the digest sits on the first line behind the token, and the text
// follows exactly as given, newlines and all.
export function captureAccountStatement(captureSha: Sha256Hex, text: string): Uint8Array {
  return utf8(`${CAPTURE_ACCOUNT_TOKEN} ${captureSha}\n${text}`);
}

// One ASCII token of letters and digits joined by single hyphens: the record's ids are of this shape, and a token
// holds no space or newline, so the statement always has exactly its four fields.
const ID_TOKEN = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;

function fourFields(
  token: string,
  id: unknown,
  n: unknown,
  sha: unknown,
): StatementBytes | MalformedField<StatementField> {
  if (typeof id !== "string" || !ID_TOKEN.test(id)) return { ok: false, code: "malformed-field", field: "id" };
  if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 1) {
    return { ok: false, code: "malformed-field", field: "number" };
  }
  if (typeof sha !== "string" || !SHA256_HEX.test(sha)) {
    return { ok: false, code: "malformed-field", field: "digest" };
  }
  return { ok: true, bytes: utf8(`${token} ${id} ${n} ${sha}\n`) };
}

export function noticeStatement(
  noticeId: string,
  revision: number,
  sha: Sha256Hex,
): StatementBytes | MalformedField<StatementField> {
  return fourFields(NS_NOTICE, noticeId, revision, sha);
}

export function docketStatement(
  caseId: string,
  entry: number,
  sha: Sha256Hex,
): StatementBytes | MalformedField<StatementField> {
  return fourFields(NS_DOCKET, caseId, entry, sha);
}

// ---- the permission for a complete copy ----

const PRINTABLE_TOKEN = /^[\x21-\x7e]+$/;
const LONE_SURROGATE = /\p{Surrogate}/u;
/** What a reader is shown nothing of: a reason of these alone is as blank as an empty one. */
const UNSEEN = /[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu;

const isToken = (value: unknown): boolean => typeof value === "string" && PRINTABLE_TOKEN.test(value);

/** The first field that can't be stated exactly, or null. */
function copyFieldAtFault({ team, asking, signer, day, reason }: CopyPermission): CopyField | null {
  if (!isToken(team)) return "team";
  if (!Number.isSafeInteger(asking) || asking < 1) return "asking";
  if (!isToken(signer)) return "signer";
  if (typeof day !== "string" || !dateExists(day)) return "day";
  // Half a character would be written as U+FFFD, and so two reasons could make the same bytes.
  if (typeof reason !== "string" || reason.replace(UNSEEN, "") === "" || LONE_SURROGATE.test(reason)) return "reason";
  return null;
}

// Only the reason may hold a newline, and it comes last, so every line before it reads one way.
export function copyStatement(permission: CopyPermission): StatementText | MalformedField<CopyField> {
  const field = copyFieldAtFault(permission);
  if (field !== null) return { ok: false, code: "malformed-field", field };
  const { team, asking, signer, day, reason } = permission;
  return {
    ok: true,
    text: `${NS_COPY}/1\nkind complete\nteam ${team}\nasking ${asking}\nsigner ${signer}\npassphrases by ${day}\n\n${reason}`,
  };
}

// ---- the fleet statement ----

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export function fleetStatement(
  release: FleetRelease,
): StatementText | MemberCompatUnstated | MemberFlagsUnstated | PartTypeUnstated {
  const lines: string[] = [];
  for (const m of [...release.members].sort((a, b) => byText(a.member, b.member))) {
    const compat: unknown = m.compat;
    const date: unknown =
      typeof compat === "object" && compat !== null ? (compat as { date?: unknown }).date : undefined;
    if (typeof date !== "string" || date === "") return { ok: false, code: "member-compat-unstated", member: m.member };
    const flags: unknown = (compat as { flags?: unknown }).flags;
    if (!Array.isArray(flags)) return { ok: false, code: "member-flags-unstated", member: m.member };
    const parts: string[] = [];
    for (const p of m.parts ?? []) {
      const type: unknown = p.type;
      if (typeof type !== "string" || type === "") {
        return { ok: false, code: "part-type-unstated", member: m.member, path: p.path };
      }
      parts.push(`${p.path}:${type}:${p.sha256}:${p.bytes}`);
    }
    // An empty list is a stated fact and renders distinctly from nothing: absent and empty never look alike.
    const flagText = flags.length ? [...flags].map(String).sort().join(",") : "-";
    const services = [...(m.services ?? [])].map((s) => `${s.binding}:${s.service}`).sort();
    lines.push(
      `member ${m.member} ${m.sha256} ${m.bytes} ${m.asset} compat=${date}+${flagText}` +
        ` services=${services.join(",")} parts=${parts.sort().join(",")}`,
    );
  }
  const plane = release.plane;
  return {
    ok: true,
    text: `${NS_FLEET}/2\nversion ${release.version}\nplane ${plane.sha256} ${plane.bytes} ${plane.asset}\n${lines.join("\n")}\n`,
  };
}
