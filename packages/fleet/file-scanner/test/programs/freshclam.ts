// Stands for `freshclam`: brings the folder it is given to what ClamAV's host holds, which is the folder in
// $PROGRAM_OFFICIAL, and notes its configuration and what it found there. With no such folder the host refuses it.

import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const given = (name: string): string =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) as string;
const folder = given("datadir");
const official = process.env.PROGRAM_OFFICIAL as string;
const note = { config: readFileSync(given("config-file"), "utf8"), found: readdirSync(folder).sort() };
writeFileSync(process.env.PROGRAM_LOG as string, JSON.stringify(note));
if (!existsSync(official)) {
  console.error("ERROR: Can't download daily.cvd from https://database.clamav.net/daily.cvd: 403 Forbidden");
  process.exit(58);
}
for (const name of readdirSync(official)) copyFileSync(join(official, name), join(folder, name));
