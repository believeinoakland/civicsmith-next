// `node src/build/command.ts <release> <version> <client> <address> <folder>`. It ends with 0 where the installer was
// built; prints a refusal's code with its detail and ends with 1 where it wasn't; and ends with 2 for what is no command.
// It deploys nothing and reads no key.
import { resolve } from "node:path";
import { filesIn, placesIn, writeFiles } from "@civicsmith/dist-bundler";
import { builtInstaller } from "./built.ts";

const USAGE = `usage: <release> <version> <client> <address> <folder>
  <release>  the folder of a completed release of that <version>
  <client>   the id that Cloudflare gave Civicsmith for asking a person's permission
  <address>  where the installer will be served: https:// and a host
  <folder>   where it is written, which holds nothing
`;

const [release = "", version = "", client = "", address = "", folder = "", ...more] = process.argv.slice(2);

async function carriedOut() {
  // What an earlier build left there would be uploaded with this one.
  if ((await placesIn(folder).catch(() => [])).length > 0) return { ok: false, code: "folder_not_empty" } as const;
  const built = await builtInstaller({ read: filesIn(resolve(release)), version, client, address });
  if (!built.ok) return built;
  const { files, statement, bytes } = built.value;
  await writeFiles(resolve(folder), files);
  return { ok: true, value: { version, statement, files: files.size, bytes } } as const;
}

if (folder === "" || more.length > 0) {
  process.stderr.write(USAGE);
  process.exitCode = 2;
} else {
  const said = await carriedOut();
  process.stdout.write(`${JSON.stringify(said.ok ? said.value : said, null, 2)}\n`);
  process.exitCode = said.ok ? 0 : 1;
}
