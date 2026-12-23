// Run by itself (beneath.ts): the values that modules of a checkout give, each as one digest. It takes on its input what
// to load, and answers on its output. A program of its own, since a module stays loaded as it first was.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** The modules to load, by their place from `root`, each with the exports asked for or null for all of them. Modules of
 *  others are taken from the checkout at `modules`, which has them installed. */
export type Asked = {
  readonly root: string;
  readonly modules: string;
  /** Each package's folder, by its name. */
  readonly packages: Readonly<Record<string, string>>;
  readonly files: Readonly<Record<string, readonly string[] | null>>;
};
/** Each module's digests by the name of its export: null for one that isn't data alone, and of no use to who asked for
 *  it by name. A module that doesn't load has the reason in their place. */
export type Told = Readonly<Record<string, Readonly<Record<string, string | null>> | string>>;

/** What every function has by itself, or a class for its methods. */
const OF_FUNCTIONS = new Set<string | symbol>(["length", "name", "prototype", "arguments", "caller"]);

/** Writes a value down, with every function as no more than that and what it holds: what it does is its package's own to
 *  prove. */
function written(value: unknown, holders: readonly object[], seen: { functions: boolean }): string {
  if (typeof value === "function") seen.functions = true;
  else if (typeof value !== "object" || value === null) {
    if (typeof value === "string") return JSON.stringify(value);
    return `${typeof value} ${Object.is(value, -0) ? "-0" : String(value)}`;
  }
  const above = holders.indexOf(value);
  if (above >= 0) return `itself, ${holders.length - above} up`;
  const inside = (each: unknown): string => written(each, [...holders, value], seen);
  if (value instanceof RegExp || value instanceof URL) return `${value.constructor.name} ${String(value)}`;
  if (value instanceof Date) return `Date ${value.getTime()}`;
  if (ArrayBuffer.isView(value))
    return `bytes ${createHash("sha256")
      .update(new Uint8Array(value.buffer, value.byteOffset, value.byteLength))
      .digest("hex")}`;
  if (value instanceof Map) return `Map(${[...value].map(([key, held]) => `${inside(key)}: ${inside(held)}`).join()})`;
  if (value instanceof Set) return `Set(${[...value].map(inside).join()})`;
  const isFunction = typeof value === "function";
  const held = Reflect.ownKeys(value).flatMap((key) => {
    if (isFunction && OF_FUNCTIONS.has(key)) return [];
    // What is worked out when it is asked for is code.
    const { get, value: each } = Object.getOwnPropertyDescriptor(value, key) ?? {};
    return [`${typeof key === "string" ? JSON.stringify(key) : String(key)}: ${inside(get ?? each)}`];
  });
  if (isFunction) return held.length === 0 ? "function" : `function{${held.join()}}`;
  const made = Object.getPrototypeOf(value)?.constructor?.name ?? "";
  return `${made}{${held.join()}}`;
}

async function main(): Promise<void> {
  const { root, modules, packages, files } = JSON.parse(readFileSync(0, "utf8")) as Asked;
  registerHooks({
    resolve(specifier, context, next) {
      // The platform's own modules exist only on the platform.
      if (specifier.startsWith("cloudflare:")) return { url: `platform:${specifier}`, shortCircuit: true };
      const folder = packages[specifier];
      if (folder !== undefined)
        return { url: pathToFileURL(join(root, folder, "contract.ts")).href, shortCircuit: true };
      const from = context.parentURL?.startsWith("file:") ? fileURLToPath(context.parentURL) : "";
      const isOthers = !/^(?:[./]|node:|file:)/.test(specifier) && from.startsWith(join(root, "/"));
      if (!isOthers || root === modules) return next(specifier, context);
      const here = join(modules, from.slice(root.length));
      return next(specifier, { ...context, parentURL: pathToFileURL(here).href });
    },
    load(url, context, next) {
      if (!url.startsWith("platform:")) return next(url, context);
      const source = "export class DurableObject {}; export class WorkerEntrypoint {}; export const env = {};";
      return { format: "module", source, shortCircuit: true };
    },
  });
  const told: Record<string, Record<string, string | null> | string> = {};
  for (const [file, names] of Object.entries(files)) {
    if (!existsSync(join(root, file))) continue;
    try {
      const given = (await import(pathToFileURL(join(root, file)).href)) as Record<string, unknown>;
      const its: Record<string, string | null> = {};
      for (const name of names ?? Object.keys(given)) {
        const seen = { functions: false };
        const text = written(given[name], [], seen);
        its[name] = names !== null && seen.functions ? null : createHash("sha256").update(text).digest("hex");
      }
      told[file] = its;
    } catch (error) {
      told[file] = error instanceof Error ? error.message : String(error);
    }
  }
  // A module may have left something open that would keep this program from ending.
  const answer = Buffer.from(JSON.stringify(told));
  for (let at = 0; at < answer.length; ) at += writeSync(1, answer, at);
  process.exit(0);
}

await main();
