// `node src/command.ts <command> …`. It ends with 0 where it did what was asked; prints a refusal's code with its detail
// and ends with 1 where it did not; and ends with 2 for what is no command.
import { RELEASE_KEYS } from "@civicsmith/found-signatures";
import { carryOut, USAGE } from "./commands.ts";
import { readImages } from "./registry.ts";
import { sourceOf } from "./source.ts";

const [command, ...args] = process.argv.slice(2);
const said = await carryOut(
  { sourceOf, readImages: (images) => readImages(images, fetch), keys: RELEASE_KEYS },
  command,
  args,
);
if (said === null) {
  process.stderr.write(USAGE);
  process.exitCode = 2;
} else {
  process.stdout.write(`${JSON.stringify(said.ok ? said.value : said, null, 2)}\n`);
  process.exitCode = said.ok ? 0 : 1;
}
