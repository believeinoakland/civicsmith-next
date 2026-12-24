// The contract of `ui/interface`: the whole interface, as a member's browser runs it. It joins the screens of every
// package of screens, none of which may import another, with what the frame shows on every one of them, and starts
// `ui/shell` with that. It draws nothing itself, and no package but `dist/bundler`, which makes a release's files of it,
// has a use for it.

import type { Browser, Interface, InterfaceParts } from "@civicsmith/ui-shell";
import { interfaceParts as interfacePartsImpl } from "./src/parts.ts";
import { startCivicsmith as startCivicsmithImpl } from "./src/start.ts";

/** All that the interface is put together from: the screens of every package that has any, and what the frame asks on
 *  each of them: the team's public name and logo, and the time zone it stated. A part that no package offers is `null`,
 *  which the shell draws as not there. */
export const interfaceParts: InterfaceParts = interfacePartsImpl;

/** Takes the browser, and starts the whole interface in the page that `ui/shell`'s `pageHtml` wrote. It is to be called
 *  once, by the page's one script, and works in a browser alone. What it promises is `startInterface`'s. */
export const startCivicsmith: (browser: Browser) => Promise<Interface> = startCivicsmithImpl;
