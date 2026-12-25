// The program that takes a team's copy, checks it and puts it back: `node team-copy.mjs take <folder> --from <address> …`.
// The hosting account's credential is read from the variable `CIVICSMITH_OPERATOR_TOKEN`, or from the file that
// `CIVICSMITH_OPERATOR_TOKEN_FILE` names, and never from what was typed.
import { mkdir, open, readFile, rename, rm, stat, truncate, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ownCivicsmith, PATHS } from "@civicsmith/app-plane";
import { TEAM_COPY_WORDS } from "@civicsmith/edge-words";
import { type Civicsmith, type CopyFolder, runProgram } from "@civicsmith/tool-team-copy";

/** The waits before a call is made again where a connection broke or the program there is starting, in milliseconds. */
const WAITS = [1_000, 4_000, 15_000, 30_000, 60_000];

async function credential(): Promise<string | null> {
  const { CIVICSMITH_OPERATOR_TOKEN: given, CIVICSMITH_OPERATOR_TOKEN_FILE: file } = process.env;
  if (given !== undefined && given !== "") return given.trim();
  if (file === undefined || file === "") return null;
  return (await readFile(file, "utf8").catch(() => "")).trim() || null;
}

/** An address the credential may be sent to: over TLS, or this same machine. */
function originOf(address: string): string | null {
  try {
    const url = new URL(address);
    const isHere = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    return url.protocol === "https:" || (url.protocol === "http:" && isHere) ? url.origin : null;
  } catch {
    return null;
  }
}

const isAnswer = (said: unknown): said is Awaited<ReturnType<Civicsmith>> =>
  typeof said === "object" &&
  said !== null &&
  (("ok" in said && said.ok === true && "value" in said) ||
    ("ok" in said && said.ok === false && "code" in said && typeof said.code === "string"));

/** The answers that a program which is starting, or lost its storage for a moment, gives of itself. */
const PASSING = new Set(["not_started", "failed"]);

async function connect(address: string): Promise<Civicsmith | null> {
  const [origin, token] = [originOf(address), await credential()];
  if (origin === null || token === null) return null;
  return async (op, args) => {
    for (const wait of [...WAITS, null]) {
      try {
        const answer = await fetch(`${origin}${PATHS.ask}`, {
          method: "POST",
          // An address that sends it on is not followed: the credential goes to the one place that was named.
          redirect: "error",
          headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
          body: JSON.stringify({ op, args }),
        });
        const said: unknown = await answer.json();
        if (isAnswer(said) && (said.ok || !PASSING.has(said.code) || wait === null)) return said;
      } catch {
        // Asked again below, for as long as there are waits left.
      }
      if (wait !== null) await new Promise((resolve) => setTimeout(resolve, wait));
    }
    return { ok: false, code: "unreachable" };
  };
}

const done = (work: Promise<unknown>): Promise<boolean> =>
  work.then(
    () => true,
    () => false,
  );
const isAbsent = (failure: unknown): boolean =>
  typeof failure === "object" && failure !== null && "code" in failure && failure.code === "ENOENT";

/** A folder of the machine's, as the program keeps a copy in one. */
export function folderAt(root: string): CopyFolder {
  const at = (name: string) => join(root, name);
  return {
    read: async (name, offset, length) => {
      try {
        const file = await open(at(name), "r");
        try {
          const { bytesRead, buffer } = await file.read(new Uint8Array(length), 0, length, offset);
          return { ok: true, value: buffer.subarray(0, bytesRead) };
        } finally {
          await file.close();
        }
      } catch (failure) {
        return { ok: false, code: isAbsent(failure) ? "copy_lacks" : "copy_unreadable" };
      }
    },
    size: async (name) =>
      stat(at(name)).then(
        (facts) => (facts.isFile() ? facts.size : null),
        () => null,
      ),
    write: (name, bytes) =>
      done(
        (async () => {
          await mkdir(dirname(at(name)), { recursive: true });
          // Written beside and then put in place, which the machine does whole or not at all.
          const beside = `${at(name)}.partial`;
          await writeFile(beside, bytes, { flush: true });
          await rename(beside, at(name));
        })(),
      ),
    append: (name, size, bytes) =>
      done(
        (async () => {
          await mkdir(dirname(at(name)), { recursive: true });
          await (await open(at(name), "a")).close();
          await truncate(at(name), size);
          await writeFile(at(name), bytes, { flag: "a", flush: true });
        })(),
      ),
    remove: (name) => done(rm(at(name), { recursive: true, force: true })),
  };
}

async function openFolder(path: string, make: boolean): Promise<CopyFolder | null> {
  if (make && !(await done(mkdir(path, { recursive: true })))) return null;
  const isFolder = await stat(path).then(
    (facts) => facts.isDirectory(),
    () => false,
  );
  return isFolder ? folderAt(path) : null;
}

process.exitCode = await runProgram(
  process.argv.slice(2),
  {
    connect,
    open: openFolder,
    print: (line) => void process.stdout.write(`${line}\n`),
    pause: (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000)),
  },
  ownCivicsmith(),
  TEAM_COPY_WORDS,
);
