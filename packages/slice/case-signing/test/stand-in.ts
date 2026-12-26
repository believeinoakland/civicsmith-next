// Runs cases with a stand-in in the place of the two packages beneath that have a contract and no code yet,
// `slice/case-preparation` and `slice/projects`: what the bundle imports of them is `workers/stand-in/`. It goes, with
// that folder and `bundling.ts`, when they have their code, and a cases file is then run by `workersSuite` as any is.
import { registerHooks } from "node:module";

/** Runs the cases of a module as `workersSuite` does. */
export async function standInSuite(cases: URL): Promise<void> {
  registerHooks({
    resolve: (specifier, context, next) =>
      // By `import` alone: `bundling.ts` asks for the bundler itself by `require`.
      specifier === "esbuild" &&
      context.conditions.includes("import") &&
      context.parentURL?.endsWith("/workers-test/suite.ts") === true
        ? { url: new URL("./bundling.ts", import.meta.url).href, shortCircuit: true }
        : next(specifier, context),
  });
  const { workersSuite } = await import("@civicsmith/workers-test");
  workersSuite(cases);
}
