// What `stand-in.ts` gives the tests' runtime in the place of its bundler: the same one, with the stand-ins put in.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

type Build = (options: Readonly<Record<string, unknown>>) => Promise<unknown>;
const { build: bundle } = createRequire(import.meta.resolve("@civicsmith/workers-test"))("esbuild") as {
  readonly build: Build;
};
const standIn = (name: string): string => fileURLToPath(new URL(`./workers/stand-in/${name}.ts`, import.meta.url));

export const build: Build = (options) =>
  bundle({
    ...options,
    alias: {
      "@civicsmith/slice-case-preparation": standIn("case-preparation"),
      "@civicsmith/slice-projects": standIn("projects"),
    },
  });
