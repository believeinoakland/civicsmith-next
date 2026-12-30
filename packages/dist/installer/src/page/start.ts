// The installer's page, started in a browser: the interface of every Civicsmith, with this one screen in it.
import { bringWords } from "@civicsmith/edge-words";
import { parseTeamSlug } from "@civicsmith/kernel-grammar";
import { type Browser, dataAt, defineScreen, type Interface, startInterface } from "@civicsmith/ui-shell";
import type { PermissionMissed } from "../../contract.ts";
import { INSTALLER_PATHS } from "../paths.ts";
import { asksBy } from "./asks.ts";
import { Flow } from "./flow.ts";
import type { UpdateNamed } from "./kept.ts";
import { installing } from "./screen.ts";

/** What the frame asks of a team's own program, which isn't here: nobody is signed in, and there is no team yet. */
const NOBODY: Readonly<Record<string, unknown>> = {
  "/api/ask": { ok: false, code: "class_refused" },
  "/api/offered": { ok: true, value: [] },
  "/team": { ok: true, value: { name: null, shortName: null, logo: null } },
};

/** What the page's address says, taken out of it: why Cloudflare's way back brought no permission (`PermissionMissed`),
 *  and the release and the copy that an update is of; each `null` for nothing. */
function saidIn({ location, history }: Browser["window"]) {
  const asked = new URLSearchParams(location.search);
  if (location.search !== "") history.replaceState(null, "", location.pathname);
  const [permission, version, name] = [asked.get("permission"), asked.get("version"), asked.get("name")];
  const missed: PermissionMissed | null =
    permission === null ? null : permission === "declined" ? "declined" : "failed";
  // What is no version, or no short name, is nobody's choice.
  const named: UpdateNamed | null =
    version === null && name === null
      ? null
      : {
          version: version !== null && /^\d+\.\d+\.\d+$/.test(version) ? version : null,
          name: name !== null && parseTeamSlug(name).ok ? name : null,
        };
  return { missed, named };
}

export async function startInstaller(browser: Browser): Promise<Interface> {
  const { window } = browser;
  const { missed, named } = saidIn(window);
  const does = window.location.pathname === INSTALLER_PATHS.update ? "update" : "install";
  const fetching: typeof fetch = window.fetch.bind(window);
  window.fetch = (asked, how) => {
    const path = new URL(asked instanceof Request ? asked.url : asked, window.location.origin).pathname;
    return Object.hasOwn(NOBODY, path) ? Promise.resolve(Response.json(NOBODY[path])) : fetching(asked, how);
  };
  const flow = new Flow({
    ...{ does, named },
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
  // A page that a browser kept whole as the founder went on, and shows again as they go back, would show the one-time
  // password a second time: it is read anew.
  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) window.location.reload();
  });
  // Every sentence here is among those that a page is brought once it asks.
  await bringWords();
  return startInterface(browser, {
    screens: [defineScreen(installing(flow, does, missed))],
    ...{ assistant: null, guide: null, openItems: null, test: null, language: null },
    team: dataAt<{ readonly name: null; readonly shortName: null; readonly logo: null }>("/team"),
    zone: dataAt<null>("/team"),
  });
}

void startInstaller({ window, now: () => Date.now() });
