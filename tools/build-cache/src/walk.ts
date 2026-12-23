// Whether the walk of the whole program is due.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { packagesOf } from "./packages.ts";

/** Asks the canon's own command, and answers what it prints as JSON. */
export type AskCanon = (...args: string[]) => unknown;
/** The group of the canon that holds every package. */
const PACKAGES = "nzy8gr";

export const askCanon =
  (root: string): AskCanon =>
  (...args) => {
    const env = { CANON_TOKEN: "proxy", ...process.env, NODE_USE_ENV_PROXY: "1" };
    const command = [join(root, "tools/canon/cli/canon.mjs"), ...args, "--json"];
    return JSON.parse(
      execFileSync(process.execPath, command, { cwd: root, env, stdio: ["ignore", "pipe", "ignore"] }).toString(),
    );
  };

/** The packages the canon has, by the name each title begins with. */
function packagesInCanon(ask: AskCanon, group: string): string[] {
  const entries = ask("ls", group) as { key: string; kind: string; title: string }[];
  return entries.flatMap(({ key, kind, title }) =>
    kind === "group" ? packagesInCanon(ask, key) : kind === "package" ? [title.match(/^`([^`]+)`/)?.[1] ?? title] : [],
  );
}

const some = (names: readonly string[]): string => `${names.length}: ${names.join(", ")}`;

/** What of the rule doesn't hold yet for the checkout at `root`, one line each: none where the walk is due. What can't
 *  be told counts as not holding. */
// canon:axb1ex — `e2e/journeys`: the end-to-end walks
// canon:z0v3vz — Each package is tested alone; one end-to-end package proves only the wiring
export function notYet(root: string, ask: AskCanon): string[] {
  const lines: string[] = [];
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  // What a contract declares and binds to nothing has no code yet.
  const waiting = packagesOf(root).flatMap(({ folder, hasContract }) =>
    hasContract && /^export declare (const|function) /m.test(readFileSync(join(root, folder, "contract.ts"), "utf8"))
      ? [folder.replace("packages/", "")]
      : [],
  );
  if (waiting.length > 0)
    lines.push(`not built, a contract with no code behind it or behind part of it, ${some(waiting)}`);
  try {
    const absent = packagesInCanon(ask, PACKAGES).filter((name) => !existsSync(join(root, "packages", name)));
    if (absent.length > 0) lines.push(`not begun, in the canon alone, ${some(absent)}`);
  } catch {
    lines.push("the canon can't be asked which packages there are");
  }
  try {
    git("fetch", "--quiet", "origin", "main");
    if (
      git("status", "--porcelain") !== "" ||
      git("rev-parse", "HEAD^{tree}") !== git("rev-parse", "origin/main^{tree}")
    )
      lines.push("not merged: this checkout isn't main as it stands");
  } catch {
    lines.push("main can't be fetched, so whether all here is merged can't be told");
  }
  try {
    const open = ask("notices") as { title: string; notices: number }[];
    const all = open.reduce((sum, { notices }) => sum + notices, 0);
    if (all > 0) lines.push(`not settled: ${all} open notices on ${open.length} packages`);
  } catch {
    lines.push("the canon can't be asked for its open notices");
  }
  return lines;
}
