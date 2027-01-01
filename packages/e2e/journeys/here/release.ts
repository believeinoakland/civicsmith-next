// The release that is walked: made from this checkout by the bundler itself, unsigned, into a folder. The images it
// names were never published, so their digests are made up; nothing here starts one.
//   node --no-warnings here/release.ts
import { cp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { assembleRelease, imagesToPublish, writeFiles } from "../../../dist/bundler/contract.ts";
import { withList } from "./ai-list.ts";
import { RELEASE, RELEASE_AI } from "./places.ts";

const VERSION = "0.0.1";
const folder = RELEASE;
const images = (await imagesToPublish(VERSION)).map(({ name, builtFrom }) => ({
  name,
  builtFrom,
  digest: `sha256:${"0".repeat(64)}`,
}));
const made = await assembleRelease({
  notes: {
    version: VERSION,
    date: "2026-12-31",
    security: false,
    notes: { members: "A build to walk.", administrators: "A build to walk.", must_do: "" },
  },
  list: null,
  service: null,
  publishedAt: "https://releases.example.org/0.0.1",
  images,
  source: null,
});
if (!made.ok) throw new Error(JSON.stringify(made));
await rm(folder, { recursive: true, force: true });
await writeFiles(folder, made.value.files);
console.log(`${made.value.files.size} files in ${folder}`);
// The same once more for a copy with the stand-in, which alone has a list of AIs.
await rm(RELEASE_AI, { recursive: true, force: true });
await cp(folder, RELEASE_AI, { recursive: true });
const main = join(RELEASE_AI, "main/worker.js");
await writeFile(main, await withList(await readFile(main, "utf8")));
console.log(`with the stand-in in ${RELEASE_AI}`);
