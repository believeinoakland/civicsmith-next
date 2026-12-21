// The keys that sign a release, and the release notice: what an instance fetches from the network to learn that a
// newer release is out.

import type {
  AcceptedNotice,
  BadSignature,
  CryptoUnavailable,
  MalformedField,
  NoticeField,
  NotNewer,
  ReleaseNotice,
  StatementBytes,
  UnknownKey,
  WrongNamespace,
} from "../contract.ts";
import { utf8 } from "./bytes.ts";
import { verifySshsig } from "./sshsig.ts";
import { NS_RELEASE_NOTICE } from "./statements.ts";

// Frozen, so no caller can add to what it is told to trust.
export const RELEASE_KEYS: readonly string[] = Object.freeze([
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICiA6JRm52rE3agZAKqb/4ATA34c8jEp3Yef0KZyCe18 bio-release",
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMdvnsYToN22fqksnV1gLYWEJJmQA6vMyXnThPJMm7yJ bio-release-recovery",
]);

export const RELEASE_NOTES_MAX = 8000;

const VERSION = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const NOTES_KEYS = "administrators,members,must_do";

/** Whether a YYYY-MM-DD names a day that exists, judged by the calendar alone. */
function dateExists(s: string): boolean {
  const m = DATE.exec(s);
  if (m === null) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  return days !== undefined && d >= 1 && d <= days;
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

function codePoints(s: string): number {
  let n = 0;
  for (const _ of s) n++;
  return n;
}

// Each field is read once into the copy that is judged and signed, so a getter cannot show the judge one value and
// the statement another. The first field refused is named, in the statement's order.
function readNotice(notice: unknown): ReleaseNotice | NoticeField {
  if (!isPlainObject(notice)) return "notice";
  const { version, date, manifest, security, notes } = notice;
  if (typeof version !== "string" || !VERSION.test(version)) return "version";
  if (typeof date !== "string" || !dateExists(date)) return "date";
  if (typeof manifest !== "string" || !SHA256_HEX.test(manifest)) return "manifest";
  if (typeof security !== "boolean") return "security";
  if (!isPlainObject(notes) || Object.keys(notes).sort().join(",") !== NOTES_KEYS) return "notes";
  const { members, administrators, must_do } = notes;
  const checks: readonly [NoticeField, unknown, boolean][] = [
    ["notes.members", members, false],
    ["notes.administrators", administrators, false],
    ["notes.must_do", must_do, true],
  ];
  for (const [field, text, mayBeEmpty] of checks) {
    if (typeof text !== "string" || (!mayBeEmpty && text === "") || codePoints(text) > RELEASE_NOTES_MAX) return field;
  }
  return {
    version,
    date,
    manifest,
    security,
    notes: { members: members as string, administrators: administrators as string, must_do: must_do as string },
  };
}

function safeRead(notice: unknown): ReleaseNotice | NoticeField {
  try {
    return readNotice(notice);
  } catch {
    return "notice";
  }
}

// The notes are spelled as the record's canonical JSON spells this shape: keys sorted, each string as JSON writes it.
// The spelling is this statement's own and fixed by its version line, since signatures over it outlive any change.
function render(n: ReleaseNotice): Uint8Array {
  const notes =
    `{"administrators":${JSON.stringify(n.notes.administrators)},` +
    `"members":${JSON.stringify(n.notes.members)},"must_do":${JSON.stringify(n.notes.must_do)}}`;
  return utf8(
    `${NS_RELEASE_NOTICE}/1\nversion ${n.version}\ndate ${n.date}\nmanifest ${n.manifest}\n` +
      `security ${n.security ? "yes" : "no"}\nnotes ${notes}\n`,
  );
}

export function releaseNoticeStatement(notice: unknown): StatementBytes | MalformedField<NoticeField> {
  const r = safeRead(notice);
  return typeof r === "string" ? { ok: false, code: "malformed-field", field: r } : { ok: true, bytes: render(r) };
}

/** Whether version `a` is higher than `b`, part by part as numbers of any size: with no leading zeros, the longer
 * part is the larger, and parts of one length compare by their digits. */
function versionHigher(a: string, b: string): boolean {
  const pa = a.split(".");
  const pb = b.split(".");
  for (let i = 0; i < 3; i++) {
    const x = pa[i] ?? "";
    const y = pb[i] ?? "";
    if (x.length !== y.length) return x.length > y.length;
    if (x !== y) return x > y;
  }
  return false;
}

export async function verifyReleaseNotice(
  notice: unknown,
  armored: string,
  running: string,
  allowedKeys: readonly string[] = RELEASE_KEYS,
): Promise<
  | AcceptedNotice
  | MalformedField<NoticeField>
  | WrongNamespace
  | UnknownKey
  | BadSignature
  | CryptoUnavailable
  | NotNewer
> {
  try {
    const r = safeRead(notice);
    if (typeof r === "string") return { ok: false, code: "malformed-field", field: r };
    if (typeof running !== "string" || !VERSION.test(running)) {
      return { ok: false, code: "malformed-field", field: "running" };
    }
    // The signature is judged before the version, so "not newer" is only ever said of a notice the publisher signed.
    const v = await verifySshsig(armored, render(r), NS_RELEASE_NOTICE, allowedKeys);
    if (!v.ok) return v.code === "malformed" ? { ok: false, code: "malformed-field", field: "signature" } : v;
    if (!versionHigher(r.version, running)) return { ok: false, code: "not-newer", version: r.version, running };
    return { ok: true, notice: Object.freeze({ ...r, notes: Object.freeze({ ...r.notes }) }) };
  } catch {
    return { ok: false, code: "malformed-field", field: "notice" };
  }
}
