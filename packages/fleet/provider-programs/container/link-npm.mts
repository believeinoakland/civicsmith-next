// Run once while an image is built: puts the installed package's commands in the folder programs run from. The commands
// of some packages are the provider's own file, which their install scripts, not run here, would put in place. Two run
// on a newer Node than the program host's, which is put beside them, where they look first.

import { createReadStream, createWriteStream, existsSync, readdirSync, symlinkSync } from "node:fs";
import { chmod, copyFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { createBrotliDecompress } from "node:zlib";

const app = "/opt/program/app";
const bin = "/opt/program/bin";
const link = (from: string, name: string): void => symlinkSync(from, `${bin}/${name}`);

const grok = `${app}/node_modules/@xai-official/grok-linux-x64/bin/grok.br`;
const files = {
  claude: `${app}/node_modules/@anthropic-ai/claude-code-linux-x64/claude`,
  amp: `${app}/node_modules/@ampcode/cli-linux-x64/amp`,
  droid: `${app}/node_modules/@factory/cli-linux-x64/bin/droid`,
  opencode: `${app}/node_modules/@opencode/cli-linux-x64/bin/opencode`,
};
/** Commands that ask for a newer Node, and where the build has it. */
const newer = ["dsh", "kimi"];
const node = "/mnt/node";

if (existsSync(grok)) {
  await pipeline(createReadStream(grok), createBrotliDecompress(), createWriteStream(`${bin}/grok`));
  await chmod(`${bin}/grok`, 0o755);
} else {
  const file = Object.entries(files).find(([, path]) => existsSync(path));
  if (file !== undefined) link(file[1], file[0]);
  else {
    const names = readdirSync(`${app}/node_modules/.bin`);
    for (const name of names) link(`${app}/node_modules/.bin/${name}`, name);
    if (names.some((name) => newer.includes(name))) await copyFile(node, `${bin}/node`);
  }
}
