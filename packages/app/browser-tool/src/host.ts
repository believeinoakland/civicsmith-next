// The browser, bound to what the tool asks of it (`ToolHost`): the one place where the tool's page reaches anything
// outside itself.
import { readPublicAddress } from "@civicsmith/intake-addresses";
import { parseToolVersion, type ToolHost } from "@civicsmith/tool-browser-capture";
import { functions } from "./browser.ts";

/** Under what the teams kept stand in the device's storage. */
const TEAMS = "teams";
/** How long the address of a file being written is kept, in milliseconds. */
const WRITING = 60_000;

type Bound = Pick<ToolHost, "browser" | "show"> & {
  /** The tab the tool was pressed on; `null` where the page was opened by no press. */
  readonly tab: number | null;
};

export async function hostOf({ browser, tab, show }: Bound): Promise<ToolHost> {
  const version = parseToolVersion(functions.runtime.getManifest().version);
  if (!version.ok) throw new Error("the manifest states no version");
  const pressed = tab === null ? null : await functions.tabs.get(tab).catch(() => null);
  /** The document first read, where the browser names it. Nothing runs in another that comes in its place; elsewhere the
   *  mark that the first look left tells the two apart. */
  let first: string | null = null;
  let opened: Window | null = null;

  return {
    browser,
    version: version.value,
    privateWindow: pressed?.incognito ?? false,
    // canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
    async inPage(run, given) {
      if (tab === null) return { ok: false, code: "page_gone" };
      const target = { tabId: tab, ...(first !== null && { documentIds: [first] }) };
      try {
        const [answered] = await functions.scripting.executeScript({ target, func: run, args: given });
        first ??= answered?.documentId ?? null;
        return { ok: true, value: answered?.result as never };
      } catch {
        // The browser says why in words of its own, which differ. A tab that is still there was not to be read.
        const isThere = first === null && (await functions.tabs.get(tab).catch(() => null)) !== null;
        return { ok: false, code: isThere ? "closed_to_tools" : "page_gone" };
      }
    },
    readAddress: readPublicAddress,
    open(address) {
      const team = window.open(address);
      opened = team;
      return team && { say: (says, to) => team.postMessage(says, to), closed: () => team.closed };
    },
    onSaid: (listener) =>
      window.addEventListener("message", ({ data, origin, source }) => {
        if (source !== null && source === opened) listener(data, origin);
      }),
    onClosing: (listener) => window.addEventListener("pagehide", listener),
    kept: async () => (await functions.storage.local.get(TEAMS))[TEAMS] ?? null,
    keep: (teams) =>
      functions.storage.local.set({ [TEAMS]: teams }).then(
        () => true,
        () => false,
      ),
    // The browser's own download of a link. It doesn't tell a page that a member then refused it.
    async save(name, mediaType, pieces) {
      const address = URL.createObjectURL(new Blob(pieces as Uint8Array<ArrayBuffer>[], { type: mediaType }));
      const link = window.document.createElement("a");
      link.href = address;
      link.download = name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(address), WRITING);
      return true;
    },
    after(milliseconds, then) {
      const waiting = window.setTimeout(then, milliseconds);
      return () => window.clearTimeout(waiting);
    },
    show,
    clock: Date,
    randomness: { fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) },
  };
}
