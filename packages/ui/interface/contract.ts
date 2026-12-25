// The contract of `ui/interface`: the whole interface, as a member's browser runs it. It joins the screens of every
// package of screens, none of which may import another, with what the frame shows on every one of them, and starts
// `ui/shell` with that. It draws nothing itself, and no package but `dist/bundler`, which makes a release's files of it,
// has a use for it.

import type { Browser, Interface, InterfaceParts } from "@civicsmith/ui-shell";
import { interfaceParts as interfacePartsImpl, startCivicsmith as startCivicsmithImpl } from "./src/start.ts";

/** Brings in all that the interface is put together from, and returns it: the screens of every package that has any, and what the frame asks on
 *  each of them: the team's display name, its short name and its logo, and the time zone it stated. A part that no
 *  package offers is `null`, which the shell draws as not there. */
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
export const interfaceParts: () => Promise<InterfaceParts> = interfacePartsImpl;

/** Takes the browser, starts the interface in the page that `ui/shell`'s `pageHtml` wrote, and returns it as running:
 *  what goes to an address, and what ends it. It is to be called once, by the page's one script, and works in a browser
 *  alone. What it promises is `startInterface`'s.
 *
 *  It starts with the frame alone, and brings in what the address needs. A member's address is sent the whole interface;
 *  a published case, its docket or a review copy, the published screens; any other, the screens around the team's page.
 *  With either of these come the words that somebody not signed in can meet, and the rest once `startInterface` asks for
 *  it: where whoever builds the program writes what is brought in by `import()` as files of their own, nobody who isn't
 *  signed in is sent the members' interface at an address of a page open to them. */
export const startCivicsmith: (browser: Browser) => Promise<Interface> = startCivicsmithImpl;
