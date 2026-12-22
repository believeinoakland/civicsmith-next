// What the code that runs before a page's own leaves the page, run over stand-ins for what a browser gives one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { HOLD_BACK, socketAddress } from "../src/held-back.ts";

const GLOBALS = `
  globalThis.asked = [];
  globalThis.WebSocket = class WebSocket {
    static OPEN = 1;
    constructor(url) { asked.push(url); }
  };
  for (const name of ["RTCPeerConnection", "webkitRTCPeerConnection", "WebTransport", "WebSocketStream", "SharedWorker", "fetchLater"])
    globalThis[name] = class {};
  globalThis.Navigator = class { get serviceWorker() { return {}; } };
  globalThis.observed = [];
  globalThis.MutationObserver = class {
    constructor(tell) { this.tell = tell; }
    observe(root) { observed.push([root, this.tell]); }
  };
  globalThis.Element = class { attachShadow(given) { return { given }; } };
  globalThis.document = { baseURI: "https://records.example.gov/minutes/" };
`;

function inPage(code: string): unknown {
  const context = { URL, console };
  return runInNewContext(`${GLOBALS}\n${HOLD_BACK}\n${HOLD_BACK}\n${code}`, context);
}

// canon:f79d4s — Fetches are of public hosts over https only
test("a page finds none of the ways to reach a host that the browser holds nothing of", () => {
  const left = inPage(
    `["RTCPeerConnection", "webkitRTCPeerConnection", "WebTransport", "WebSocketStream", "SharedWorker", "fetchLater"].filter((name) => name in globalThis).join() + ("serviceWorker" in new Navigator() ? "serviceWorker" : "")`,
  );
  assert.equal(left, "");
});

test("a page's socket goes nowhere, by whatever way its code comes to make one, and its own address is still told", () => {
  const asked = inPage(`
    const first = new WebSocket("wss://live.example.org/x?room=1&a=%20b");
    new first.constructor("/feed");
    class Own extends WebSocket {}
    const own = new Own("wss://10.0.0.1/");
    if (!(own instanceof Own) || !(own instanceof WebSocket) || WebSocket.OPEN !== 1) throw new Error("no socket");
    JSON.stringify(asked);
  `);
  const addresses = JSON.parse(String(asked)) as string[];
  assert.ok(addresses.every((address) => new URL(address).hostname === "held.invalid"));
  assert.deepEqual(addresses.map(socketAddress), [
    "wss://live.example.org/x?room=1&a=%20b",
    "https://records.example.gov/feed",
    "wss://10.0.0.1/",
  ]);
  assert.equal(socketAddress("wss://live.example.org/x"), "wss://live.example.org/x");
});

test("a list of pages to fetch ahead is taken out as it is put in, in a shadow tree too", () => {
  const removed = inPage(`
    const out = [];
    const list = (name) => ({ matches: () => true, remove: () => out.push(name) });
    new Element().attachShadow({ mode: "closed" });
    for (const [root, tell] of observed) {
      const where = root === document ? "document" : root.given.mode;
      tell([{ addedNodes: [list(where), { nodeType: 3 }, { matches: () => false, querySelectorAll: () => [list(where + " within")] }] }]);
    }
    out.join();
  `);
  assert.equal(removed, "document,document within,closed,closed within");
});
