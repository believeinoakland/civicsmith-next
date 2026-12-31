// One group of suites at a time on a machine, whichever worktree of the main checkout starts it: two at once run it out
// of memory, and suites then fail for no fault of the code. The turn is a lock that SQLite, which Node brings, holds on a
// file beside the passes. The system itself frees such a lock when its process ends, however it ends, and lets no two
// have it; so the file says nothing by being there. Another file tells whoever waits for whom.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { passesFolder } from "./once.ts";

const BUSY = 5;
type Holder = { readonly pid: number; readonly place: string; readonly runs: string };

/** This process's turn, held until it ends, or that a runner above it has. What isn't referred to would be freed. */
let turn: DatabaseSync | "above" | null = null;

/** Whether the process is one that started this one, at any depth. */
function isAbove(pid: number): boolean {
  for (let at = process.ppid; at > 1; ) {
    if (at === pid) return true;
    at = Number(spawnSync("ps", ["-o", "ppid=", "-p", `${at}`], { encoding: "utf8" }).stdout);
  }
  return false;
}

function holderIn(file: string): Holder | null {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Holder;
  } catch {
    return null;
  }
}

/** Waits until no other run on this machine has its turn, and keeps it until this process ends. Answers whether it had
 *  to wait: what was looked up before may be out of date then. */
export async function takeTurn(root: string, runs: string, everyMs = 1000): Promise<boolean> {
  if (turn !== null) return false;
  const folder = dirname(passesFolder(root));
  mkdirSync(folder, { recursive: true });
  const [lock, told] = [new DatabaseSync(join(folder, "turn.db")), join(folder, "turn.json")];
  for (let tries = 0; ; tries++) {
    try {
      lock.exec("BEGIN EXCLUSIVE");
      turn = lock;
      writeFileSync(told, JSON.stringify({ pid: process.pid, place: root, runs } satisfies Holder));
      return tries > 0;
    } catch (error) {
      if (((error as { errcode?: number }).errcode ?? 0) % 256 !== BUSY) throw error;
    }
    // Only at the second try, when whoever took it has surely written who it is.
    if (tries === 1) {
      const holder = holderIn(told);
      if (holder !== null && isAbove(holder.pid)) {
        lock.close();
        turn = "above";
        return false;
      }
      const whom =
        holder === null ? "another run" : `${holder.place}, which runs \`${holder.runs}\` (pid ${holder.pid})`;
      console.error(`Suites run one group at a time on this machine. This one waits for ${whom}.`);
    }
    await new Promise((done) => setTimeout(done, everyMs));
  }
}
