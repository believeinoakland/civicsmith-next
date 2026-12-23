// The receiving side of the team's page.
import assert from "node:assert/strict";
import test from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { largestOf, PIECE_BYTES, TOOL_OLDEST, TOOL_PROTOCOLS, WAIT_LIMITS } from "../contract.ts";
import { Loading, OFFERED, SOURCE, settle, TOOL } from "./hosts.ts";

const HELLO = { civicsmith: "hello", protocols: [1], tool: "1.0" };
const offer = (change: object = {}) => ({ civicsmith: "offer", protocol: 1, offered: { ...OFFERED, ...change } });
const piece = (index: number, length: number, fill = 1) => ({
  civicsmith: "piece",
  index,
  bytes: new Uint8Array(length).fill(fill),
});
const words = (loading: Loading): readonly unknown[] => loading.said.map(({ says }) => says.civicsmith);

test("a page no window opened offers the ordinary upload, and says nothing", () => {
  const loading = new Loading({ opened: false });
  assert.deepEqual([loading.views, loading.said], [[{ at: "alone" }], []]);
  loading.receiving.signedInNow();
  loading.receiving.stop();
  assert.equal(loading.views.length, 1);
});

test("a website that opens the page is told that it is there, and never whether a member is signed in", async () => {
  for (const signedIn of [true, false]) {
    const loading = new Loading({ signedIn });
    for (const says of [HELLO, offer(), piece(0, 10), { civicsmith: "stopped" }])
      await loading.tool(says, "https://site.example");
    assert.deepEqual(loading.said, [{ says: { civicsmith: "here" }, to: "*" }]);
    await loading.hours.pass(WAIT_LIMITS.answer);
    assert.deepEqual(loading.view, { at: "alone" });
    await loading.tool(HELLO);
    assert.equal(loading.said.length, 1);
  }
});

// canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
test("a copy comes whole, piece by piece, as received material with what the tool states of it", async () => {
  const loading = new Loading();
  const bytes = PIECE_BYTES + 5;
  await loading.tool(HELLO);
  await loading.tool(offer({ bytes }));
  assert.deepEqual(loading.asked, [SOURCE]);
  await loading.tool(piece(0, PIECE_BYTES));
  assert.deepEqual(loading.view, { at: "receiving", offered: { ...OFFERED, bytes }, received: PIECE_BYTES });
  await loading.tool(piece(1, 5, 2));
  assert.deepEqual(words(loading), ["here", "ready", "next", "next", "have_it"]);
  assert.deepEqual(new Set(loading.said.slice(1).map(({ to }) => to)), new Set([TOOL]));
  assert.equal(loading.view.at, "received");
  if (loading.view.at !== "received") return;
  const { bytes: got, ...copy } = loading.view.copy;
  assert.equal(got.length, bytes);
  assert.deepEqual(copy, {
    offered: { ...OFFERED, bytes },
    address: { address: SOURCE, unprotected: false },
    sha256: sha256(new Uint8Array(bytes).fill(1).fill(2, PIECE_BYTES)),
    came: "own_browser",
    means: "browser_tool",
    stated: { copy: OFFERED.copy, takenAt: OFFERED.takenAt, left: OFFERED.left },
  });
  // It is the last word: nothing more is heard, and stopping drops it without a word to a tool that is done.
  await loading.tool({ civicsmith: "stopped" });
  assert.equal(loading.view.at, "received");
  loading.receiving.stop();
  assert.deepEqual(loading.view, { at: "ended", why: "you_stopped" });
  assert.equal(loading.said.length, 5);
  assert.equal(loading.hours.waiting, 0);
});

test("a copy of nothing at all is received without a piece", async () => {
  const loading = new Loading();
  await loading.tool(HELLO);
  await loading.tool(offer({ bytes: 0 }));
  assert.equal(loading.view.at, "received");
});

test("no offer is taken before a member is signed in, and one only for each loading", async () => {
  const loading = new Loading({ signedIn: false });
  await loading.tool(HELLO);
  assert.deepEqual(loading.view, { at: "sign_in" });
  await loading.tool(offer());
  await loading.hours.pass(WAIT_LIMITS.sign_in);
  assert.deepEqual([words(loading), loading.asked], [["here", "sign_in"], []]);
  loading.receiving.signedInNow();
  loading.receiving.signedInNow();
  await loading.tool(offer());
  await loading.tool(offer({ address: "https://other.example.org/" }));
  assert.deepEqual(words(loading), ["here", "sign_in", "ready", "next"]);
  assert.deepEqual(loading.asked, [SOURCE]);
});

test("an offer of another release than the one let in is not taken", async () => {
  const loading = new Loading();
  await loading.tool(HELLO);
  await loading.tool(offer({ tool: "0.1" }));
  assert.deepEqual([loading.view, words(loading).at(-1)], [{ at: "ended", why: "not_as_offered" }, "stopped"]);
  assert.deepEqual(loading.asked, []);
});

test("only the tool first heard is answered, and what was meant for the page before is passed over", async () => {
  const loading = new Loading();
  await loading.tool(offer());
  await loading.tool(HELLO);
  await loading.tool(HELLO);
  await loading.tool(offer(), "chrome-extension://another");
  await loading.tool({ civicsmith: "stopped" }, "chrome-extension://another");
  await loading.tool(piece(0, 10));
  await loading.tool({ civicsmith: "nonsense" });
  assert.deepEqual([words(loading), loading.asked], [["here", "ready"], []]);
  const bytes = 2 * PIECE_BYTES;
  await loading.tool(offer({ bytes }));
  await loading.tool(piece(0, PIECE_BYTES));
  await loading.tool(piece(0, PIECE_BYTES, 9));
  await loading.tool(piece(1, PIECE_BYTES));
  assert.equal(loading.view.at === "received" && loading.view.copy.bytes[0], 1);
});

test("a release that is too old, and one that shares no version, are refused before anything is told of the member", async () => {
  for (const [hello, why] of [
    [{ ...HELLO, tool: "0.0.9" }, "tool_too_old"],
    [{ ...HELLO, protocols: [Math.max(...TOOL_PROTOCOLS) + 1] }, "no_shared_protocol"],
  ] as const) {
    const loading = new Loading({ signedIn: false });
    await loading.tool(hello);
    assert.deepEqual(loading.said.at(-1), { says: { civicsmith: "refused", why }, to: TOOL });
    assert.deepEqual(loading.view, { at: "ended", why });
  }
  const loading = new Loading();
  await loading.tool({ ...HELLO, tool: TOOL_OLDEST });
  assert.deepEqual(loading.view, { at: "waiting" });
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("an address the team's Civicsmith would not take ends it before a piece is asked for", async () => {
  for (const [address, why] of [
    ["https://localhost/", "address_not_public"],
    ["ftp://records.example.org/", "address_not_https"],
    ["nonsense", "address_malformed"],
    ["https://team.example/", "own_host"],
  ] as const) {
    const loading = new Loading();
    if (why === "own_host") loading.takes = async () => ({ ok: false, code: "own_host" });
    await loading.tool(HELLO);
    await loading.tool(offer({ address }));
    assert.deepEqual(loading.said.at(-1)?.says, { civicsmith: "refused", why: "address_not_taken" });
    assert.deepEqual(loading.view, { at: "ended", why });
    assert.ok(!words(loading).includes("next"));
  }
});

test("an address that could not be asked about, or is not judged in time, ends it", async () => {
  const failing = [
    async () => Promise.reject(new Error("offline")),
    () => {
      throw new Error("no session");
    },
    () => new Promise<never>(() => {}),
  ];
  for (const takes of failing) {
    const loading = new Loading();
    loading.takes = takes;
    await loading.tool(HELLO);
    await loading.tool(offer());
    await loading.hours.pass(WAIT_LIMITS.answer);
    assert.deepEqual(loading.view, { at: "ended", why: "address_not_judged" });
    assert.deepEqual(loading.said.at(-1)?.says, { civicsmith: "stopped" });
  }
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a copy of the largest size is asked for, and one byte more is refused", async () => {
  for (const [mediaType, name, copy] of [
    ["text/html", "a.html", "as_shown"],
    ["image/png", "a.png", "as_sent"],
  ] as const) {
    for (const over of [0, 1]) {
      const loading = new Loading();
      await loading.tool(HELLO);
      await loading.tool(offer({ mediaType, name, copy, left: [], bytes: largestOf(mediaType) + over }));
      assert.equal(words(loading).at(-1), over === 0 ? "next" : "stopped");
      if (over === 1) assert.deepEqual(loading.view, { at: "ended", why: "copy_too_large" });
    }
  }
});

test("a piece that is missing, too long or too short ends it", async () => {
  for (const wrong of [piece(1, 10), piece(0, 11), piece(0, 9)]) {
    const loading = new Loading();
    await loading.tool(HELLO);
    await loading.tool(offer());
    await loading.tool(wrong);
    assert.deepEqual(loading.view, { at: "ended", why: "not_as_offered" });
    assert.deepEqual(loading.said.at(-1)?.says, { civicsmith: "stopped" });
  }
});

test("a tool that stops, or falls silent where it owes an offer or a piece, ends it", async () => {
  for (const silent of [true, false]) {
    for (const offered of [true, false]) {
      const loading = new Loading();
      await loading.tool(HELLO);
      if (offered) await loading.tool(offer());
      if (!silent) await loading.tool({ civicsmith: "stopped" });
      else {
        const most = offered ? WAIT_LIMITS.answer : WAIT_LIMITS.copy + WAIT_LIMITS.answer;
        await loading.hours.pass(most - 1);
        assert.notEqual(loading.view.at, "ended");
        await loading.hours.pass(1);
      }
      assert.deepEqual(loading.view, { at: "ended", why: silent ? "tool_silent" : "tool_stopped" });
      await settle();
      assert.equal(loading.hours.waiting, 0);
    }
  }
});

test("the member may stop it at any time, and the tool is told", async () => {
  const loading = new Loading();
  await loading.tool(HELLO);
  await loading.tool(offer());
  loading.receiving.stop();
  loading.receiving.stop();
  await loading.tool(piece(0, 10));
  assert.deepEqual(loading.view, { at: "ended", why: "you_stopped" });
  assert.deepEqual(words(loading), ["here", "ready", "next", "stopped"]);
});
