// Run as the image is built: fetches the engine that `packages.json` names, and leaves it only if it is the very one.

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const { archive } = JSON.parse(await readFile(new URL("packages.json", import.meta.url), "utf8")) as {
  readonly archive: { readonly url: string; readonly sha256: string };
};
const answer = await fetch(archive.url);
const bytes = new Uint8Array(await answer.arrayBuffer());
if (createHash("sha256").update(bytes).digest("hex") !== archive.sha256)
  throw new Error("the engine is not the one named");
await writeFile(process.argv[2] ?? "", bytes);
