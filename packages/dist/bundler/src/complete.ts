// A release completed by the signatures made over it elsewhere, once each is accepted where it should be and refused
// where it should not.
import { type Namespace, RELEASE_KEYS, releaseNoticeStatement, verifySshsig } from "@civicsmith/found-signatures";
import type { ReadFile, Signed } from "../contract.ts";
import { NOTICE, STATEMENT, signatureOf } from "./names.ts";
import { NAMESPACES, openRelease, signedBy, textOf } from "./open.ts";
import { jsonOf } from "./statement.ts";

const SIGNED: readonly Signed[] = ["main", "statement", "notice"];

/** Whether a signature that is accepted over a message is refused over another, in every other namespace, and where no
 *  key is trusted. */
async function refusesElsewhere(armored: string, message: Uint8Array, of: Signed, keys: readonly string[]) {
  const other = message.slice();
  other[0] = (other[0] ?? 0) ^ 1;
  const elsewhere = Object.values(NAMESPACES).filter((namespace) => namespace !== NAMESPACES[of]);
  const controls: readonly (readonly [Uint8Array, Namespace, readonly string[]])[] = [
    [other, NAMESPACES[of], keys],
    [message, NAMESPACES[of], []],
    ...elsewhere.map((namespace) => [message, namespace, keys] as const),
  ];
  for (const [bytes, namespace, allowed] of controls)
    if ((await verifySshsig(armored, bytes, namespace, allowed)).ok) return false;
  return true;
}

export async function completeRelease(
  read: ReadFile,
  signatures: Readonly<Record<Signed, string>>,
  keys: readonly string[] = RELEASE_KEYS,
) {
  const added = new Map(SIGNED.map((of) => [signatureOf(of), new TextEncoder().encode(signatures[of])] as const));
  const whole: ReadFile = async (place) => added.get(place) ?? (await read(place));
  const opened = await openRelease(whole, keys);
  if (!opened.ok) return opened;
  const release = opened.value;
  if (release.making.commit === null) return { ok: false, code: "source_unconfirmed" } as const;
  const all = await release.readAll();
  if (!all.ok) return all;

  const bytes = await whole(NOTICE);
  if (bytes === null) return { ok: false, code: "file_absent", file: NOTICE } as const;
  const notice = jsonOf(textOf(bytes)) as { readonly version?: unknown; readonly manifest?: unknown } | null;
  const stated = releaseNoticeStatement(notice);
  if (!stated.ok || notice?.version !== release.version || notice.manifest !== release.statement)
    return { ok: false, code: "release_malformed", file: NOTICE } as const;

  const main = await release.read(release.programs.main.script);
  if (!main.ok) return main;
  const statement = await whole(STATEMENT);
  if (statement === null) return { ok: false, code: "file_absent", file: STATEMENT } as const;
  const messages: Readonly<Record<Signed, Uint8Array>> = { main: main.value, statement, notice: stated.bytes };
  for (const of of SIGNED) {
    const signed = await signedBy(whole, of, messages[of], keys);
    if (!signed.ok) return signed;
    if (signed.key !== release.key) return { ok: false, code: "signers_differ" } as const;
    if (!(await refusesElsewhere(signatures[of], messages[of], of, keys)))
      return { ok: false, code: "control_failed", of } as const;
  }
  return { ok: true, value: added } as const;
}
