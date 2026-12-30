// The contract of `app/browser-tool`: Civicsmith's browser tool as each browser runs it. It makes the folder that one
// browser loads: the manifest, the script run at a press, the tool's own page with its words, and the icons. What the
// tool reads, takes and hands over is `tool/browser-capture`'s, and nothing here widens it.
//
// It gives a folder and nothing more. No store lists the tool until Civicsmith's owner has confirmed that it is ready
// for general release, so nothing here signs, packs or sends one.
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material

import type { ToolBrowser, ToolVersion } from "@civicsmith/tool-browser-capture";
import { buildTool as buildToolImpl } from "./src/build.ts";

/** The files of the tool for one browser, each by its path in the folder that the browser loads. */
export type ToolFiles = ReadonlyMap<string, Uint8Array>;

/** Takes a browser and a release of the tool, and makes the tool's files for it from this checkout. The same checkout
 *  makes the same files. The manifest is `toolManifest`'s with the icons added, and asks for nothing more. The build for
 *  Edge names no other browser. The one for Firefox names no id: Mozilla asks for one before it signs a tool, it can
 *  never change after, and it waits for the publisher's name; until then Firefox loads the folder for a trial only.
 *  Safari runs a tool within an app, which Apple's own converter makes from the folder.
 *
 *  The scripts are not minified, so that a store's reviewer or a member can read them. Throws where the source does not
 *  bundle. */
// canon:5xtc28 — `app/browser-tool`: the browser tool as each browser runs it
export const buildTool: (browser: ToolBrowser, version: ToolVersion) => Promise<ToolFiles> = buildToolImpl;
