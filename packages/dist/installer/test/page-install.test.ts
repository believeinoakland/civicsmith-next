// The founder's side of an install: the pages one after another, against the program itself and Cloudflare as these
// tests keep it. The pages are drawn by `ui/shell` in a browser, which isn't here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asksBy } from "../src/page/asks.ts";
import { Flow, type State } from "../src/page/flow.ts";
import { program } from "../src/program.ts";
import { ADDRESS, founder, MORE, makes } from "./putting.ts";
import { released } from "./release.ts";
import { BUILD, browser, there } from "./world.ts";

const images = {
  names: async () => ({ ok: true, value: [] }) as const,
  takeAway: async () => ({ ok: true, value: null }) as const,
};

/** A browser with the installer's page open, before an account that is ready. */
function opened() {
  const { cloud, account } = founder();
  const release = released("1.3.0", undefined, MORE);
  const parts = { release: async () => release, pages: async () => null, makeImage: makes, images };
  const { fetch: answers } = program(BUILD, cloud.reach, parts);
  const mine = browser();
  const kept = new Map<string, string>();
  const store = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, text: string) => void kept.set(key, text),
    removeItem: (key: string) => void kept.delete(key),
  };
  let isHeld = false;
  /** The lock as a browser has it, for whoever asks only where it is free. */
  const locks = {
    request: async (_: string, __: object, does: (lock: object | null) => Promise<unknown>) => {
      if (isHeld) return does(null);
      isHeld = true;
      return does({}).finally(() => {
        isHeld = false;
      });
    },
  } as unknown as ConstructorParameters<typeof Flow>[0]["locks"];
  const asks = asksBy(async (path, how) => {
    const headers = new Headers(how?.headers);
    headers.set("origin", BUILD.address);
    headers.set("cookie", mine.asks(BUILD.address).headers.get("cookie") ?? "");
    const said = { method: "POST", headers, body: String(how?.body) };
    const response = await answers(new Request(`${BUILD.address}${String(path)}`, said));
    mine.takes(response.headers.getSetCookie());
    return response;
  });
  const left: string[] = [];
  const tab = () =>
    new Flow({
      ...{ asks, store, locks, toHead: () => {} },
      wait: async (ms) => cloud.passes(ms),
      leaves: (address) => void left.push(address),
    });
  /** The founder allows all of it at Cloudflare, and the page is opened anew as they come back. */
  const allows = async (shows: (state: State) => void = () => {}): Promise<Flow> => {
    const back = await answers(mine.asks(cloud.allows(there(left.at(-1))), "elsewhere"));
    mine.takes(back.headers.getSetCookie());
    const flow = tab();
    await flow.begin(shows, null);
    return flow;
  };
  return { cloud, account, mine, kept, left, tab, allows };
}
const CHOSEN = { name: "harbor", profiles: [], aiPrograms: [], forCopy: false };

// canon:7n78m9 — Create your Civicsmith team
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("a founder installs, one tab alone working, and a permission that ends is asked for again", async () => {
  const { mine, kept, left, tab, allows } = opened();
  const first = tab();
  await first.begin(() => {}, null);
  assert.equal(first.state.kept.at, "ask");
  first.goes("choices");
  first.chooses(CHOSEN);
  assert.equal(first.state.kept.at, "sure");
  first.goes("allow");
  await first.asksPermission();

  // In the middle of the work a second tab is opened, and then the permission is gone.
  const second = tab();
  let barred: State["barred"] = null;
  const flow = await allows();
  assert.equal(flow.state.kept.at, "check", "the one account there is, which holds nothing");
  await flow.check();
  assert.equal(flow.state.checked?.ready, true);
  let isTried = false;
  await flow.begin(() => {
    if (isTried || flow.state.steps.length < 3) return;
    isTried = true;
    void second.begin(() => {
      if (second.state.barred === null) return;
      barred = second.state.barred;
      mine.cookies.delete("__Host-civicsmith-permission");
    }, null);
  }, null);
  await flow.check();
  await flow.install();
  assert.equal(barred, "elsewhere");
  assert.deepEqual([flow.state.kept.at, flow.state.askedFor, flow.state.finished], ["allow", "ended", null]);

  await flow.asksPermission();
  const last = await allows();
  const { kept: chosen, finished } = last.state;
  assert.deepEqual([chosen.at, finished?.whole, chosen.address], ["done", true, ADDRESS]);
  const once = there(finished?.once);
  assert.ok(![...kept.values(), ...left].join().includes(once.password), "the password is kept nowhere");

  // The tab that was barred still stands at the work, which has ended since.
  await second.work();
  assert.deepEqual([second.state.kept.at, second.state.finished], ["done", null], "and has no second password drawn");

  const later = tab();
  await later.begin(() => {}, null);
  assert.deepEqual([later.state.kept.at, later.state.finished], ["done", null], "and is not shown again");
});
