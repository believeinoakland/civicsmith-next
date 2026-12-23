// The commands by which a release is made, for whoever runs them and for the workflow that cuts one. Each ends with 0
// where it did what was asked, and prints a refusal's code with its detail and ends with 1 where it did not. None signs
// and none reads a key.
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { ReleaseGiven, Signed } from "../contract.ts";
import { assembleRelease } from "./assemble.ts";
import { completeRelease } from "./complete.ts";
import { filesIn, writeFiles } from "./folder.ts";
import { imagesToPublish, packageFolder } from "./images.ts";
import { openRelease } from "./open.ts";
import { sourceOf } from "./source.ts";
import { staleFiles } from "./stale.ts";

const USAGE = `usage:
  images <version>                       every image to publish first, as JSON, with the command that builds it
  assemble <given.json> <folder> [--trial]  make a release, and in <folder>.to-sign what is to be signed
  complete <folder> <main.sig> <statement.sig> <notice.sig>  put the signatures to a release
  check <given.json> <folder>            say which files are not what the source makes
  verify <folder>                        hold every file of a completed release to its signatures

<given.json> is a release's \`ReleaseGiven\`, but for its source, which Git tells. --trial makes one from a source the
main line does not have, which no signature completes.
`;

type Said = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };

const HERE = packageFolder("dist-bundler");

async function given(file: string, isTrial: boolean) {
  const { source: _, ...stated } = JSON.parse(await readFile(file, "utf8")) as ReleaseGiven;
  const source = isTrial ? null : await sourceOf(HERE);
  if (source !== null && !source.ok) return source;
  return { ok: true, value: { ...stated, source: source?.value ?? null } satisfies ReleaseGiven } as const;
}

async function assemble(file: string, isTrial: boolean) {
  const its = await given(file, isTrial);
  return its.ok ? assembleRelease(its.value) : its;
}

async function carryOut(command: string | undefined, args: readonly string[]): Promise<Said | null> {
  const [first = "", second = "", ...rest] = args;
  switch (command) {
    case "images":
      return args.length === 1 ? { ok: true, value: await imagesToPublish(first) } : null;
    case "assemble": {
      const isTrial = rest[0] === "--trial";
      if (second === "" || rest.length > (isTrial ? 1 : 0)) return null;
      const made = await assemble(first, isTrial);
      if (!made.ok) return made;
      const { files, toSign } = made.value;
      await writeFiles(resolve(second), files);
      await writeFiles(`${resolve(second)}.to-sign`, new Map(Object.entries(toSign)));
      return { ok: true, value: { files: files.size } };
    }
    case "complete": {
      if (rest.length !== 2) return null;
      const [main = "", statement = "", notice = ""] = await Promise.all(
        [second, ...rest].map((file) => readFile(file, "utf8")),
      );
      const signatures: Readonly<Record<Signed, string>> = { main, statement, notice };
      const completed = await completeRelease(filesIn(resolve(first)), signatures);
      if (!completed.ok) return completed;
      await writeFiles(resolve(first), completed.value);
      return { ok: true, value: [...completed.value.keys()] };
    }
    case "check": {
      if (args.length !== 2) return null;
      const again = await assemble(first, false);
      if (!again.ok) return again;
      const stale = await staleFiles(filesIn(resolve(second)), again.value);
      return stale.length === 0
        ? { ok: true, value: "the release is what its source makes" }
        : ({ ok: false, code: "release_stale", files: stale } as Said);
    }
    case "verify": {
      if (args.length !== 1) return null;
      const opened = await openRelease(filesIn(resolve(first)));
      if (!opened.ok) return opened;
      const { version, statement, key, making, readAll } = opened.value;
      const read = await readAll();
      return read.ok ? { ok: true, value: { version, statement, key, making } } : read;
    }
    default:
      return null;
  }
}

const said = await carryOut(process.argv[2], process.argv.slice(3));
if (said === null) {
  process.stderr.write(USAGE);
  process.exitCode = 2;
} else {
  process.stdout.write(`${JSON.stringify(said.ok ? said.value : said, null, 2)}\n`);
  process.exitCode = said.ok ? 0 : 1;
}
