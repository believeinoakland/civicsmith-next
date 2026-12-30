// What the tool uses of a browser's own functions for tools, written as far as it is used here. Firefox and Safari give
// them as `browser`, Chrome and Edge as `chrome`, and all answer with promises.

/** A tab, as far as a tool that asks for no site is told of one. */
export type BrowserTab = { readonly id?: number; readonly incognito: boolean };

/** What a script answered in one document. Only some browsers name the document. */
type Answered = { readonly result?: unknown; readonly documentId?: string };

type BrowserFunctions = {
  readonly action: { readonly onClicked: { readonly addListener: (listener: (tab: BrowserTab) => void) => void } };
  readonly runtime: {
    readonly getURL: (path: string) => string;
    readonly getManifest: () => { readonly version: string };
  };
  readonly scripting: {
    readonly executeScript: (order: {
      readonly target: { readonly tabId: number; readonly documentIds?: readonly string[] };
      readonly func: (...given: never[]) => unknown;
      readonly args: readonly unknown[];
    }) => Promise<readonly Answered[]>;
  };
  readonly storage: {
    readonly local: {
      readonly get: (key: string) => Promise<{ readonly [key: string]: unknown }>;
      readonly set: (items: { readonly [key: string]: unknown }) => Promise<void>;
    };
  };
  readonly tabs: {
    readonly create: (tab: { readonly url: string }) => Promise<unknown>;
    readonly get: (id: number) => Promise<BrowserTab>;
  };
};

const { browser, chrome } = globalThis as { readonly browser?: BrowserFunctions; readonly chrome?: BrowserFunctions };
/** The browser's functions. They are there on the tool's own pages and in its script, and nowhere else. */
export const functions = (browser ?? chrome) as BrowserFunctions;

/** The tool's own page, and the part of its address that names the tab the tool was pressed on. */
export const PAGE = "tool.html";
export const TAB = "tab";
