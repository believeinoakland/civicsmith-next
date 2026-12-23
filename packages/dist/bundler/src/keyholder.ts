// The keyholder, built by its own package's build and in no other way: that build is what refuses a script which could
// reach into a container's files, and a script bundled here would be past it.
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { KeyholderRefused } from "../contract.ts";
import { packageFolder } from "./images.ts";
import { sha256Of } from "./read.ts";

const run = promisify(execFile);
const refused = (said: string) => ({ ok: false, code: "keyholder_refused" as KeyholderRefused, said }) as const;

const SCRIPT = "keyholder.js";
const LIST = "release.json";
const IMAGES = "images/";

/** The keyholder's script, and what its images are made from, each file held to the digest its build gave. */
// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
export async function builtKeyholder(from: string = packageFolder("fleet-keyholder")) {
  const folder = await mkdtemp(join(tmpdir(), "keyholder-"));
  try {
    const built = await run(process.execPath, ["--no-warnings", "build/release.mts", folder], {
      cwd: from,
    }).catch((failure: { readonly stderr?: string }) => ({ stdout: null, stderr: failure.stderr ?? "" }));
    if (built.stdout === null) return refused(built.stderr.trim());
    const list = new Uint8Array(await readFile(join(folder, LIST)));
    if ((await sha256Of(list)) !== built.stdout.trim()) return refused("its list is not the one it named");
    const files = new Map<string, Uint8Array>();
    for (const [place, digest] of Object.entries(
      JSON.parse(new TextDecoder().decode(list)) as Record<string, string>,
    )) {
      const bytes = new Uint8Array(await readFile(join(folder, place)));
      if ((await sha256Of(bytes)) !== digest) return refused(`${place} is not the file it named`);
      files.set(place, bytes);
    }
    const script = files.get(SCRIPT);
    if (script === undefined) return refused("it made no script");
    const sources = [...files].flatMap(([place, bytes]) =>
      place.startsWith(IMAGES) ? [[place.slice(IMAGES.length), bytes] as const] : [],
    );
    return { ok: true, script, sources: new Map(sources) } as const;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
