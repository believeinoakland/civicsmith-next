// A team's copy taken into a folder and put back from it by the program that does so, each word of its own printed as
// its key.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CopyFolder, type OwnCivicsmith, runProgram, type TeamCopyWords } from "@civicsmith/tool-team-copy";
import { ADDRESS, type Person } from "./copy.ts";

/** A folder in memory. */
export function folder(): CopyFolder {
  const files = new Map<string, Uint8Array>();
  return {
    read: async (name, offset, length) => {
      const held = files.get(name);
      return held === undefined
        ? { ok: false, code: "copy_lacks" }
        : { ok: true, value: held.subarray(offset, offset + length) };
    },
    size: async (name) => files.get(name)?.length ?? null,
    write: async (name, bytes) => files.set(name, bytes.slice()).has(name),
    append: async (name, size, bytes) => {
      const held = files.get(name)?.subarray(0, size) ?? new Uint8Array();
      return files.set(name, Uint8Array.from([...held, ...bytes])).has(name);
    },
    remove: async (name) => {
      for (const one of [...files.keys()]) if (one === name || one.startsWith(`${name}/`)) files.delete(one);
      return true;
    },
  };
}

const WORDS = new Proxy({} as Record<string, string>, {
  get: (_, key) => `${String(key)} {what}|{password}|{fingerprint}|{code}|{count}`,
}) as TeamCopyWords;

/** Runs the program as whoever holds the hosting account, and answers its status and what it printed. */
export async function run(
  args: readonly string[],
  as: Person,
  over: CopyFolder,
  own: OwnCivicsmith,
): Promise<{ readonly status: number; readonly lines: readonly string[] }> {
  const lines: string[] = [];
  const reach = async (op: string, given: JsonValue): Promise<Outcome<JsonValue, string>> => {
    const said = await as.asks({ op, args: given });
    return said.ok ? { ok: true, value: said.value } : { ok: false, code: said.code };
  };
  const host = {
    connect: async (address: string) => (address === ADDRESS ? reach : null),
    open: async () => over,
    print: (line: string) => void lines.push(line),
    pause: async () => {},
  };
  const status = await runProgram(args, host, own, WORDS);
  return { status, lines };
}
