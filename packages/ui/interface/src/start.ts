// The interface, started with what its address needs. Whatever a module here imports by name is in the file every page is
// sent, used or not, so the screens are brought in by `import()` alone, and `contract.ts` names none of their modules.

import { bringWords } from "@civicsmith/edge-words";
import { type Browser, type Interface, type InterfaceParts, startInterface } from "@civicsmith/ui-shell";

export async function interfaceParts(): Promise<InterfaceParts> {
  // Before the screens, since one may ask for a word as its module loads.
  await bringWords();
  return (await import("./parts.ts")).PARTS;
}

const outsideParts = async (): Promise<InterfaceParts> => ({
  ...(await import("./outside.ts")).OUTSIDE,
  rest: interfaceParts,
});

/** Where a member's screens are. Guessed wrong it costs a wait and nothing else: the shell brings in the rest for any
 *  address that the first screens don't open. */
const isOfMembers = (path: string): boolean => path.startsWith("/app/");

export async function startCivicsmith(browser: Browser): Promise<Interface> {
  const { pathname } = browser.window.location;
  // Without the whole, a page that has begun can say so, and ask for it again.
  const parts = isOfMembers(pathname) ? await interfaceParts().catch(outsideParts) : await outsideParts();
  return startInterface(browser, parts);
}
