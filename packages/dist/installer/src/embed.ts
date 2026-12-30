// Whether a release is one that the installer may carry.
import { openRelease, type ReadFile } from "@civicsmith/dist-bundler";
import { handedBy } from "./check/there.ts";

/** What a refusal of a release's says: its code, and the file or the signature that it is about. */
type Refusal = { readonly code: string; readonly file?: string; readonly of?: string; readonly why?: string };
const refused = ({ code, file, of, why }: Refusal) =>
  ({
    ok: false,
    code: "release_refused",
    why: [code, file, of, why].filter((one) => one !== undefined).join(" "),
  }) as const;

// canon:ga2tfk — The installer refuses a release that no key on its list signed
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export async function releaseToEmbed(read: ReadFile, version: string, keys?: readonly string[]) {
  const opened = await openRelease(read, keys);
  if (!opened.ok) return refused(opened);
  const release = opened.value;
  if (release.version !== version) return { ok: false, code: "version_other", holds: release.version } as const;
  const whole = await release.readAll();
  if (!whole.ok) return refused(whole);
  return handedBy(release) === null
    ? refused({ code: "credentials_unnamed" })
    : ({ ok: true, value: release } as const);
}
