// Run once while an image is built: puts the installed package's commands in the folder programs run from. The commands
// of three packages are the provider's own file, which their install scripts, not run here, would put in place.

import { createReadStream, createWriteStream, existsSync, readdirSync, symlinkSync } from "node:fs";
import { chmod } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { createBrotliDecompress } from "node:zlib";

const app = "/opt/program/app";
const bin = "/opt/program/bin";
const link = (from: string, name: string): void => symlinkSync(from, `${bin}/${name}`);

const grok = `${app}/node_modules/@xai-official/grok-linux-x64/bin/grok.br`;
const files = {
  claude: `${app}/node_modules/@anthropic-ai/claude-code-linux-x64/claude`,
  amp: `${app}/node_modules/@ampcode/cli-linux-x64/amp`,
};

if (existsSync(grok)) {
  await pipeline(createReadStream(grok), createBrotliDecompress(), createWriteStream(`${bin}/grok`));
  await chmod(`${bin}/grok`, 0o755);
} else if (existsSync(`${app}/node_modules/@cursor/sdk`)) {
  await chmod(`${app}/cursor-agent.mts`, 0o755);
  link(`${app}/cursor-agent.mts`, "cursor-agent");
} else {
  const file = Object.entries(files).find(([, path]) => existsSync(path));
  if (file !== undefined) link(file[1], file[0]);
  else for (const name of readdirSync(`${app}/node_modules/.bin`)) link(`${app}/node_modules/.bin/${name}`, name);
}
