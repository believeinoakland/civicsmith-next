// The notice that a release is out: the one form it is written in, and one read back and held to its signature. Nothing
// here is Node's.
import { releaseNoticeStatement, type SshPublicKey } from "@civicsmith/found-signatures";
import type { OpenRelease, ReadFile, ReleaseNotesGiven } from "../contract.ts";
import { NOTICE } from "./names.ts";
import { jsonOf, sameBytes, signedBy, textOf } from "./read.ts";

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

/** A notice as its file has it: the fields that its signature covers, and no other. */
export function noticeFile({ version, date, security, notes }: ReleaseNotesGiven, manifest: string): Uint8Array {
  const { members, administrators, must_do } = notes;
  const notice = { version, date, security, notes: { members, administrators, must_do }, manifest };
  return utf8(`${JSON.stringify(notice, null, 2)}\n`);
}

/** Reads a release's notice, and answers the bytes its signature is over once the key given signed them and they are of
 *  this release. */
// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
export async function signedNotice(
  read: ReadFile,
  release: Pick<OpenRelease, "version" | "statement"> & { readonly key: SshPublicKey },
  keys: readonly string[],
) {
  const bytes = await read(NOTICE);
  if (bytes === null) return { ok: false, code: "file_absent", file: NOTICE } as const;
  const notice = jsonOf(textOf(bytes));
  const stated = releaseNoticeStatement(notice);
  const its = notice as ReleaseNotesGiven & { readonly manifest: string };
  if (
    !stated.ok ||
    its.version !== release.version ||
    its.manifest !== release.statement ||
    !sameBytes(bytes, noticeFile(its, its.manifest))
  )
    return { ok: false, code: "release_malformed", file: NOTICE } as const;
  const signed = await signedBy(read, "notice", stated.bytes, keys);
  if (!signed.ok) return signed;
  if (signed.key !== release.key) return { ok: false, code: "signers_differ" } as const;
  return { ok: true, message: stated.bytes } as const;
}
