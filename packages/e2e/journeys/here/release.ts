// The release that is walked: made from this checkout by the bundler itself, unsigned, into a folder. The images it
// names were never published, so their digests are made up; nothing here starts one.
//   node --no-warnings here/release.ts [folder]
import { rm } from "node:fs/promises";
import { assembleRelease, imagesToPublish, writeFiles } from "../../../dist/bundler/contract.ts";
import { RELEASE } from "./places.ts";

const VERSION = "0.0.1";
const folder = process.argv[2] ?? RELEASE;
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
