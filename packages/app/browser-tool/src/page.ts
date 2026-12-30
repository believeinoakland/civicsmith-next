// The tool's own page: the tool at work on the one tab it was pressed on, and what it shows.
import { startTool, type ToolBrowser, type ToolView, type ToolWords } from "@civicsmith/tool-browser-capture";
import { TAB } from "./browser.ts";
import { hostOf } from "./host.ts";
import { type Acts, drawn, type Failed, toldOf } from "./view.ts";

/** Which tab the tool was pressed on, taken out of the page's address as it is read. A press is good for one loading: a
 *  page loaded again, gone back to or opened twice names no tab, and has nothing to look at. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
function pressedOn(): number | null {
  const named = new URLSearchParams(location.search).get(TAB) ?? "";
  history.replaceState(null, "", location.pathname);
  return /^\d+$/.test(named) ? Number(named) : null;
}

const nothing = (): void => {};
/** What can be done on a page that was opened by no press. */
const NO_ACTS: Acts = { give: nothing, stop: nothing, keep: nothing, forget: nothing, save: nothing };

const byId = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`the page has no ${id}`);
  return found;
};

/** Begins the tool on its page, with the browser it was built for and its words. */
export async function openPage(browser: ToolBrowser, words: ToolWords): Promise<void> {
  const [main, told] = [byId("tool"), byId("told")];
  let view: ToolView = { at: "looking" };
  let failed: Failed | null = null;

  /** Draws the page anew. Whoever was at a button stays at it, or is taken to the title where it is gone. */
  const draw = (): void => {
    const at = document.activeElement;
    const was = at instanceof HTMLElement && main.contains(at) ? (at.dataset.act ?? "") : null;
    main.replaceChildren(...drawn(words, view, failed, acts));
    if (was !== null) {
      const again = [...main.querySelectorAll<HTMLElement>("[data-act]")].find(({ dataset }) => dataset.act === was);
      (again ?? main.querySelector("h1"))?.focus();
    }
    const says = toldOf(words, view);
    if (told.textContent !== says) told.textContent = says;
  };
  const show = (next: ToolView): void => {
    view = next;
    failed = null;
    draw();
  };
  /** Waits for what the member asked, and says why where it failed. */
  const saysIfFailed = async (asked: ReturnType<typeof tool.keepTeam | typeof tool.saveCopy>): Promise<void> => {
    const answer = await asked;
    if (answer.ok) return;
    failed = `failed.${answer.code}`;
    draw();
  };

  const tab = pressedOn();
  // Nothing is said of a giving: the page may have been given before this one was loaded again.
  if (tab === null) {
    view = { at: "cannot", why: "not_pressed", found: null };
    main.replaceChildren(...drawn(words, view, null, NO_ACTS));
    told.textContent = toldOf(words, view);
    return;
  }
  const tool = startTool(await hostOf({ browser, tab, show }));
  const acts: Acts = {
    give: tool.give,
    stop: tool.stop,
    keep: () => void saysIfFailed(tool.keepTeam()),
    forget: (team) => void saysIfFailed(tool.forgetTeam(team)),
    save: () => void saysIfFailed(tool.saveCopy()),
  };
  await tool.look();
}
