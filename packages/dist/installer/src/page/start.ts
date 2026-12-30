// The installer's page, started in a browser: the interface of every Civicsmith, with this one screen in it.
import { bringWords } from "@civicsmith/edge-words";
import { type Browser, dataAt, defineScreen, type Interface, startInterface } from "@civicsmith/ui-shell";
import type { PermissionMissed } from "../../contract.ts";
import { asksBy } from "./asks.ts";
import { Flow } from "./flow.ts";
import { installing } from "./screen.ts";

/** What the frame asks of a team's own program, which isn't here: nobody is signed in, and there is no team yet. */
const NOBODY: Readonly<Record<string, unknown>> = {
  "/api/ask": { ok: false, code: "class_refused" },
  "/api/offered": { ok: true, value: [] },
  "/team": { ok: true, value: { name: null, shortName: null, logo: null } },
};

/** What Cloudflare's way back says in the page's address (`PermissionMissed`), taken out of it, `null` for nothing. */
function missedIn({ location, history }: Browser["window"]): PermissionMissed | null {
  const said = new URLSearchParams(location.search).get("permission");
  if (said === null) return null;
  history.replaceState(null, "", location.pathname);
  return said === "declined" ? "declined" : "failed";
}

export async function startInstaller(browser: Browser): Promise<Interface> {
  const { window } = browser;
  const fetching: typeof fetch = window.fetch.bind(window);
  window.fetch = (asked, how) => {
    const path = new URL(asked instanceof Request ? asked.url : asked, window.location.origin).pathname;
    return Object.hasOwn(NOBODY, path) ? Promise.resolve(Response.json(NOBODY[path])) : fetching(asked, how);
  };
  const flow = new Flow({
    asks: asksBy(fetching),
    store: window.localStorage,
    locks: window.navigator.locks ?? null,
    wait: (ms) => new Promise((resolve) => window.setTimeout(resolve, ms)),
    leaves: (address) => window.location.assign(address),
    toHead: () => {
      const main = window.document.querySelector("main");
      main?.scrollTo(0, 0);
      main?.focus({ preventScroll: true });
    },
  });
  const missed = missedIn(window);
  // A page that a browser kept whole as the founder went on, and shows again as they go back, would show the one-time
  // password a second time: it is read anew.
  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) window.location.reload();
  });
  // Every sentence here is among those that a page is brought once it asks.
  await bringWords();
  return startInterface(browser, {
    screens: [defineScreen(installing(flow, missed))],
    ...{ assistant: null, guide: null, openItems: null, test: null, language: null },
    team: dataAt<{ readonly name: null; readonly shortName: null; readonly logo: null }>("/team"),
    zone: dataAt<null>("/team"),
  });
}

void startInstaller({ window, now: () => Date.now() });
