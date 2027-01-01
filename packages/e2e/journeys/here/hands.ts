// A browser's hands on a running copy: open as somebody, press, fill, give a file, keep a picture, and see what can be
// pressed, what the page threw and what the program logged. A script of a walker's own imports it.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { ADDRESS, copyAt, KEYHOLDER, PASSWORD, SHOTS } from "./places.ts";

// Playwright is the machine's, and no package's here, so of its types the few that are used are stated.
type Locator = {
  first(): Locator;
  click(how?: object): Promise<void>;
  fill(words: string): Promise<void>;
  setInputFiles(files: string | readonly string[]): Promise<void>;
  waitFor(how?: object): Promise<void>;
  count(): Promise<number>;
};
export type Page = {
  goto(address: string, how?: object): Promise<unknown>;
  url(): string;
  screenshot(how: object): Promise<unknown>;
  evaluate<T>(what: string): Promise<T>;
  getByRole(role: string, how?: object): Locator;
  getByLabel(label: string | RegExp, how?: object): Locator;
  getByText(text: string | RegExp, how?: object): Locator;
  locator(css: string): Locator;
  setViewportSize(size: object): Promise<void>;
  waitForTimeout(ms: number): Promise<void>;
  waitForURL(address: RegExp, how?: object): Promise<void>;
  close(): Promise<void>;
  on(what: string, told: (said: never) => void): void;
};
const { chromium } = createRequire(import.meta.url)("playwright");

type Answer = { status(): number; url(): string; request(): { postData(): string | null } };

export type Hand = {
  readonly page: Page;
  /** Goes to an address of the copy, and waits until the page is quiet. */
  readonly go: (path: string) => Promise<void>;
  /** Presses a button or a link by its words. */
  readonly press: (words: string | RegExp) => Promise<void>;
  /** Fills a field by its label. */
  readonly fill: (label: string | RegExp, words: string) => Promise<void>;
  readonly give: (path: string | readonly string[]) => Promise<void>;
  /** Keeps a picture, the whole page unless `part` is asked; answers where. */
  readonly shot: (name: string, part?: boolean) => Promise<string>;
  /** Waits until nothing on the page is busy. */
  readonly quiet: () => Promise<void>;
  readonly words: () => Promise<string>;
  /** Every button, link and field there is to see, one a line. */
  readonly pressable: () => Promise<string>;
  /** What the page threw, wrote as an error or was refused, since this was last asked. */
  readonly troubles: () => readonly string[];
};

/** Opens a browser on the copy of that name, which must be running. It can reach that copy and nothing else. */
export async function hands(name: string) {
  const folder = copyAt(name);
  const port = readFileSync(join(folder, "port.txt"), "utf8");
  const to = [ADDRESS, KEYHOLDER].map((address) => `MAP ${new URL(address).host} 127.0.0.1:${port}`);
  const browser = await chromium.launch({
    // The copy is on this machine, so the way out that the machine's settings name isn't taken.
    env: { ...process.env, no_proxy: "*", NO_PROXY: "*" },
    args: ["--no-proxy-server", `--host-resolver-rules=${[...to, "MAP * ~NOTFOUND"].join(",")}`],
  });
  // Each copy's pictures lie apart, so that two walkers who name theirs alike keep both.
  const shots = join(SHOTS, name);
  mkdirSync(shots, { recursive: true });
  let told = 0;
  /** Keeps what each member's browser holds, so that the next script goes on in it and signs in no more. */
  const leaves: (() => Promise<unknown>)[] = [];
  const browsers = join(folder, "browsers");
  mkdirSync(browsers, { recursive: true });

  /** A browser of somebody's own, on a wide screen or on a phone. */
  async function somebody(on: "wide" | "phone" = "wide", kept: string | null = null): Promise<Hand> {
    const [width, height] = on === "wide" ? [1280, 900] : [390, 844];
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      ...(kept !== null && existsSync(kept) && { storageState: kept }),
      hasTouch: on === "phone",
      isMobile: on === "phone",
      locale: "en-US",
      timezoneId: "America/Halifax",
      permissions: ["clipboard-read", "clipboard-write"],
      ignoreHTTPSErrors: true,
      reducedMotion: "reduce",
    });
    let troubles: string[] = [];
    // Of every page of theirs, one that a link opens beside the first too.
    context.on("page", (one: Page) => {
      one.on("pageerror", (error: Error) => void troubles.push(`threw: ${error.message}\n${error.stack ?? ""}`));
      one.on("console", (line: { type(): string; text(): string }) => {
        if (line.type() === "error" || line.type() === "warning") troubles.push(`${line.type()}: ${line.text()}`);
      });
      one.on("dialog", (dialog: { type(): string; message(): string; dismiss(): Promise<void> }) => {
        troubles.push(`asked by the browser, and dismissed: ${dialog.type()}: ${dialog.message()}`);
        void dialog.dismiss();
      });
      // An op that failed is named, since the browser says only that some request did.
      one.on("response", (answer: Answer) => {
        if (answer.status() < 500) return;
        troubles.push(`${answer.status()} to ${answer.request().postData()?.slice(0, 200) ?? answer.url()}`);
      });
    });
    const page: Page = await context.newPage();
    const quiet = async () => {
      // Quiet: nothing asked for a while, and no part of the page says that it is busy.
      let last = "";
      let same = 0;
      for (let turns = 0; same < 3 && turns < 100; turns++) {
        await page.waitForTimeout(150);
        const now = await page.evaluate<string>(
          `document.querySelectorAll('[aria-busy="true"]').length + " " + document.body.innerText`,
        );
        same = now === last && now.startsWith("0 ") && !now.includes("Still loading") ? same + 1 : 0;
        last = now;
      }
      if (same < 3) troubles.push(`still busy after 15 seconds, at ${page.url()}`);
    };
    const named = (words: string | RegExp) => ({ name: words, exact: typeof words === "string" });
    if (kept !== null)
      leaves.push(() =>
        context.storageState({ path: kept, indexedDB: true }).catch(() => context.storageState({ path: kept })),
      );
    return {
      page,
      quiet,
      go: async (path) => {
        await page.goto(`${ADDRESS}${path}`);
        await quiet();
      },
      press: async (words) => {
        const button = page.getByRole("button", named(words));
        const found = (await button.count()) > 0 ? button : page.getByRole("link", named(words));
        await found.first().click({ timeout: 5000 });
        await quiet();
      },
      fill: (label, words) => page.getByLabel(label).first().fill(words),
      give: async (path) => {
        await page.locator('input[type="file"]').first().setInputFiles(path);
        await quiet();
      },
      shot: async (shot, part = false) => {
        const path = join(shots, `${shot}.png`);
        // A member's page scrolls within its frame, so the window is made as high as what it holds.
        const high = await page.evaluate<number>(
          `Math.max(...[...document.querySelectorAll('main, body')].map((one) => one.scrollHeight)) + 120`,
        );
        if (!part) await page.setViewportSize({ width, height: Math.max(height, Math.min(high, 12_000)) });
        await page.screenshot({ path });
        await page.setViewportSize({ width, height });
        return path;
      },
      words: () => page.evaluate<string>("document.body.innerText"),
      pressable: () =>
        page.evaluate<string>(`[...document.querySelectorAll('a[href],button,input,select,textarea,summary,[role]')]
          .filter((one) => one.checkVisibility() && (one.matches('a,button,input,select,textarea,summary')
            || ['button','link','tab','option','menuitem','switch','checkbox','radio','combobox'].includes(one.role)))
          .map((one) => [one.role || one.tagName.toLowerCase(), one.type || '', one.disabled ? 'off' : '',
            (one.getAttribute('aria-label') || one.labels?.[0]?.innerText || one.innerText || one.value || '')
              .trim().replace(/\\s+/g, ' ').slice(0, 90), one.getAttribute('href') || ''].filter(Boolean).join(' | '))
          .join('\\n')`),
      troubles: () => {
        const told = troubles;
        troubles = [];
        return told;
      },
    };
  }

  return {
    somebody,
    /** A member signed in, at their home. It is the browser they had in the script before, wide and phone apart, unless
     *  they signed out in it. */
    async as(handle: string, on: "wide" | "phone" = "wide"): Promise<Hand> {
      const hand = await somebody(on, join(browsers, `${handle}-${on}.json`));
      await hand.go("/app/home");
      if ((await hand.page.getByLabel("Your handle").count()) === 0) return hand;
      await hand.go("/");
      hand.troubles();
      await hand.fill("Your handle", handle);
      await hand.fill("Password", PASSWORD);
      await hand.page
        .getByLabel(/^My own/)
        .first()
        .click();
      await hand.press("Sign in");
      await hand.page.waitForURL(/\/app\//, { timeout: 10_000 });
      await hand.quiet();
      return hand;
    },
    /** What the copy's programs logged as gone wrong since this was last asked. A line that is no program's own is one of
     *  those: the runtime writes so when it ends. */
    logged: (): readonly string[] => {
      const lines = existsSync(join(folder, "log.txt"))
        ? readFileSync(join(folder, "log.txt"), "utf8").split("\n")
        : [];
      const since = lines.slice(told);
      told = lines.length - 1;
      return since.filter(
        (line) =>
          !line.includes("CertificateUnknown") &&
          // A copy that was stopped takes up its clock late: the runtime says so, and does it.
          !line.includes("SQLite alarm overdue") &&
          (/^(error|warn)/.test(line) ||
            /^log (?!\{)/.test(line) ||
            /"threw":\[[^\]]|"held":\[[^\]]|"admission":"/.test(line)),
      );
    },
    close: async (): Promise<void> => {
      for (const leave of leaves) await leave();
      await browser.close();
    },
  };
}
