// The interface, started with what its address needs. Whatever a module here imports by name is in the file every page is
// sent, used or not, so the screens are brought in by `import()` alone, and `contract.ts` names none of their modules.

import { bringWords } from "@civicsmith/edge-words";
import { type Browser, HANDED, type Interface, type InterfaceParts, startInterface } from "@civicsmith/ui-shell";
import { FRAME } from "./frame.ts";

export async function interfaceParts(): Promise<InterfaceParts> {
  // Before the screens, since one may ask for a word as its module loads.
  await bringWords();
  return (await import("./parts.ts")).PARTS;
}

/** Brings in the screens an address needs first. Guessed wrong it costs a wait and nothing else: the shell brings in the
 *  rest for any address that the first screens don't open. */
async function firstParts(path: string): Promise<InterfaceParts> {
  const [head] = path.split("/").slice(1);
  if (head === "app") return interfaceParts();
  const screens =
    head === "public" || head === HANDED.review_copy[0]
      ? (await import("./published.ts")).PUBLISHED_SCREENS
      : (await import("./entry.ts")).ENTRY_SCREENS;
  return { ...FRAME, screens, rest: interfaceParts };
}

export function startCivicsmith(browser: Browser): Promise<Interface> {
  const bring = (): Promise<InterfaceParts> => firstParts(browser.window.location.pathname);
  // Asked for at once, beside who is here. The shell learns of a failure as it takes them, says so and asks again.
  let begun: Promise<InterfaceParts> | null = bring();
  begun.catch(() => {});
  return startInterface(browser, {
    ...FRAME,
    screens: [],
    rest() {
      const coming = begun ?? bring();
      begun = null;
      return coming;
    },
  });
}
