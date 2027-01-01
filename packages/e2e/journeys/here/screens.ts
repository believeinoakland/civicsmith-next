// Every screen of the interface with its address, one a line, from the interface's own lists: what a walk can open.
//   node --no-warnings here/screens.ts
import { SCREENS as ALL } from "../../../ui/interface/src/screens.ts";

type Held = { readonly id: string; readonly at: readonly string[]; readonly opens?: readonly string[] };

export const SCREENS = ALL as unknown as readonly Held[];

if (import.meta.filename === process.argv[1])
  for (const { id, at, opens = [] } of SCREENS) console.log([id, `/${at.join("/")}`, ...opens].join("  "));
