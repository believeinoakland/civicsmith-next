// What the compiler says of the other packages' ops: the codes each may refuse with, which the ops themselves don't carry
// as they run.

import { fileURLToPath } from "node:url";
import { API } from "typescript/sync";
import type { Pkg } from "./contracts.ts";

const HERE = fileURLToPath(new URL("./tsconfig.json", import.meta.url));

/** The codes each op of the packages may refuse with, by the package's place and the op's item: `slice/steps deleteStep`.
 *  An op is told by its type's name, as `kernel/ops` declares it: its arguments, its answer, its codes, its nature. One
 *  that a package passes on stands under its owner alone. */
export function refusedByOps(packages: readonly Pkg[]): ReadonlyMap<string, readonly string[]> {
  const found = new Map<string, readonly string[]>();
  const api = new API();
  try {
    const snapshot = api.createSnapshot({ openProjects: [HERE] });
    const project = snapshot.getConfiguredProject(HERE);
    if (project === undefined) throw new Error("the compiler did not open the tests' project");
    const { checker, program } = project;
    for (const { at, contract } of packages) {
      const file = program.getSourceFile(fileURLToPath(new URL(`../../../${at}/contract.ts`, import.meta.url)));
      const module = file === undefined ? undefined : checker.getSymbolAtLocation(file);
      if (module === undefined) continue;
      for (const item of checker.getExportsOfModule(module)) {
        if (!new RegExp(`^export (?:declare )?const ${item.name}\\b`, "m").test(contract)) continue;
        const type = checker.getTypeOfSymbol(item);
        if (type?.getAliasSymbol()?.name !== "Op") continue;
        const codes = type.getAliasTypeArguments()[2];
        if (codes === undefined) continue;
        const each = codes.isUnionType() ? codes.getTypes() : [codes];
        found.set(
          `${at} ${item.name}`,
          each.flatMap((one) => (one.isStringLiteralType() ? [one.value] : [])),
        );
      }
    }
  } finally {
    api.close();
  }
  return found;
}
