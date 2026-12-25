// What the tests in a browser share: the program they run over, a Chromium, and how a page is read and pressed. Every
// test begins with the same member, signed in to the same small team.

import assert from "node:assert/strict";
import { after, beforeEach } from "node:test";
import { findWord } from "@civicsmith/edge-words";
import { ownFacts } from "@civicsmith/kernel-authority";
import { signIn, signOut } from "@civicsmith/kernel-credentials";
import { chromium, type Tab } from "./chromium.ts";
import { type Asked, described, no, program, type Told, yes } from "./program.ts";

export const here = await program();
export const browser = await chromium();
after(async () => {
  await browser.close();
  here.close();
});

export const NAMES = { own: ownFacts.description.name, in: signIn.description.name, out: signOut.description.name };
export const ANA = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
export const receipt = (written: unknown): Told => yes({ written, by: "ana", at: "2026-12-23T18:05:00.000Z" });
/** Whether somebody is signed in, as the program has it. */
export const session = { stands: true };

beforeEach(() => {
  session.stands = true;
  here.asked.length = 0;
  here.answers.clear();
  here.needs = () => yes([]);
  here.isRestGone = false;
  here.pages.clear();
  here.offered = [described("sign_in", "authored", { rung: null, ground: "own_settings" })];
  let likes: object = { language: null, pace: "promptly", theme: "device", sounds: false };
  const always: Readonly<Record<string, (asked: Asked) => Told>> = {
    [NAMES.own]: () => (session.stands ? yes(ANA) : no("class_refused")),
    [NAMES.out]: () => {
      session.stands = false;
      return receipt({ ended: 1 });
    },
    [NAMES.in]: () => {
      session.stands = true;
      return receipt({ member: "ana" });
    },
    own_settings: () => yes(likes),
    set_own_settings: ({ args }) => {
      likes = { ...likes, ...args };
      return receipt(likes);
    },
    team: () => yes({ name: "Harbor <b>Watch</b>", shortName: "harbor", logo: null }),
    zone: () => yes("America/Los_Angeles"),
    open_items: () => yes({ count: 3, whole: true }),
    is_test: () => yes(false),
    serves: () => yes(false),
    roster: () => yes([ANA, ANA]),
    read_thing: () => yes({ title: "The <i>thing</i>", says: "<img src=x onerror=alert(1)> said" }),
    rows: () =>
      yes([
        { id: "r1", name: "Beta", amount: 10, unsure: true },
        { id: "r2", name: "Alpha", amount: 9, unsure: false },
        { id: "r3", name: "Gamma", amount: 100, unsure: false },
      ]),
  };
  for (const [op, answer] of Object.entries(always)) here.answers.set(op, answer);
});

/** Offers ops that act on a thing, and says that nothing about it stands in their way but what is given. */
export function offer(ops: readonly object[], refused: Readonly<Record<string, readonly object[]>> = {}): void {
  here.offered.push(...ops);
  here.needs = ({ kind }) =>
    yes(
      (ops as readonly { readonly name: string; readonly target: string | null }[])
        .filter(({ target }) => target === kind)
        .map((op) => ({ op, refusals: refused[op.name] ?? [] })),
    );
}
export const onThing = (name: string, weight: object, more: object = {}): object =>
  described(name, "authored", weight, { target: "thing", ...more });

export async function opened(path: string, before = ""): Promise<Tab> {
  const tab = await browser.tab();
  if (before !== "") {
    await tab.go(`${here.address}/assets/look.css`);
    await tab.run(before);
  }
  await tab.go(here.address + path);
  await tab.until("document.querySelector('main [data-screen], main[data-screen]')");
  return tab;
}
/** Ends a test: nothing was thrown in the page that nobody caught. */
export async function done(tab: Tab): Promise<void> {
  assert.deepEqual(tab.threw, []);
  await tab.close();
}

/** A word's text as the page has it. Tests name the key; the English is the list's. */
export const word = (key: string): string => findWord(key)?.en ?? assert.fail(`no word ${key}`);
export const q = (selector: string): string => `document.querySelector(${JSON.stringify(selector)})`;
export const shows = (text: string, within = "main"): string =>
  `${q(within)}?.innerText.includes(${JSON.stringify(text)})`;
export const press = (selector: string): string => `${q(selector)}.click()`;
export const type = (selector: string, text: string): string =>
  `(() => { const at = ${q(selector)}; at.focus(); at.value = ${JSON.stringify(text)}; at.dispatchEvent(new Event("input", { bubbles: true })); })()`;
export const button = (op: string): string => `button[data-act="${op}"]`;
export const confirms = (op: string): string => `button[data-confirms="${op}"]`;
export const sent = (op: string) => here.asked.filter((one) => one.op === op && one.dryRun !== true);

export const MADE = { name: "made" };
const LOOK = "document.dispatchEvent(new Event('visibilitychange'))";
/** Lets that many minutes pass on the page's clock. */
export const later = (minutes: number): string => `window.ahead += ${minutes * 60_000}; ${LOOK}`;
export const TIP = "!document.querySelector('.cs-tip').hidden";
export const pointer = async (tab: Tab, selector: string): Promise<void> => {
  // A page still being laid out would move what is pointed at from under the pointer, which then rests on something else.
  await tab.run("document.fonts.ready.then(() => true)");
  let [x, y] = await middle(tab, selector);
  for (let still = 0; still < 5; ) {
    await pause(20);
    const now = await middle(tab, selector);
    still = now[0] === x && now[1] === y ? still + 1 : 0;
    [x, y] = now;
  }
  await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
};
export const middle = (tab: Tab, selector: string): Promise<[number, number]> =>
  tab.run(
    `(() => { const at = ${q(selector)}.getBoundingClientRect(); return [at.left + at.width / 2, at.top + at.height / 2]; })()`,
  );
export const key = async (tab: Tab, name: string, code = 0): Promise<void> => {
  await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key: name, code: name, windowsVirtualKeyCode: code });
};
export const phone = (tab: Tab): Promise<unknown> =>
  tab.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 800, deviceScaleFactor: 2, mobile: true });
/** Waits a while, for what must not happen in it. */
export const pause = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));
