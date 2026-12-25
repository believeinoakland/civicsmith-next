// Asking a service that attests: what each kind of answer is told as, and what is no answer at all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type AttestorAnswer, askAttestor } from "../../contract.ts";
import type { Page } from "./internet.ts";
import { at, MINUTE, PAGE, START, web, world } from "./support.ts";

const AUTHORITY = "http://timestamp.digicert.com";
const SAVE = `https://web.archive.org/save/${PAGE}`;
const MIB = 1024 * 1024;

export const Cases = casesObject({
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "an authority's answer is told whole or as none, and one lost with the browser or not asked for is held": async (
    state,
  ) => {
    const w = await world(state);
    const asked = { of: "authority", authority: AUTHORITY, request: new Uint8Array([1, 2]) } as const;
    const ask = async (page: Page | "unreachable"): Promise<AttestorAnswer> => {
      w.clock.advance(MINUTE);
      w.net.on(AUTHORITY, page);
      return askAttestor(w.fetching, asked);
    };
    const answered = async (page: Page) => {
      const got = await ask(page);
      return got.answer === "answered" ? [got.status, got.bytes, got.copy] : got.answer;
    };
    assert.deepEqual(await answered({ body: new Uint8Array([3, 4]) }), [200, new Uint8Array([3, 4]), null]);
    const [sent] = w.net.sent;
    assert.deepEqual([sent?.method, sent?.body], ["POST", asked.request]);
    assert.ok(!sent?.headers.some(({ name }) => name === "user-agent"));
    assert.deepEqual(await answered({ status: 500, body: new Uint8Array(MIB) }), [500, new Uint8Array(MIB), null]);
    w.clock.advance(MINUTE);
    assert.deepEqual(await answered({ body: new Uint8Array(MIB + 1) }), [200, null, null]);
    assert.deepEqual(await answered({ body: ["x"], breaks: "broke-off" }), [200, null, null]);
    assert.equal(await answered({ body: ["x"], breaks: "browser-stopped" }), "held");
    assert.equal((await ask("unreachable")).answer, "not_reached");
    assert.deepEqual(await answered({ status: 503 }), [503, new Uint8Array(), null]);
    const before = w.net.sent.length;
    const held = await askAttestor(w.fetching, asked);
    assert.ok(held.answer === "held" && Date.parse(held.until) > w.clock.now());
    assert.equal(w.net.sent.length, before, "it was not asked");
    await assert.rejects(askAttestor(w.fetching, { ...asked, authority: "http://tsa.example.org" }), TypeError);
  },

  // canon:yevgcz — Co-attestation
  "an archive's copy is told only where it is of the address asked and was made within an hour": async (state) => {
    const w = await world(state);
    const stamp = (ms: number) => at(ms).slice(0, 19).replace(/[-:T]/g, "");
    for (const [location, named] of [
      [`/web/${stamp(START)}/${PAGE}`, true],
      [`/web/${stamp(START - 50 * MINUTE)}/http://records.example.gov:80/minutes/2026-03`, true],
      [`/web/${stamp(START - 70 * MINUTE)}/${PAGE}`, false],
      [`/web/${stamp(START)}/https://other.example.com/`, false],
      [`/web/2026/${PAGE}`, false],
    ] as const) {
      w.net.on(SAVE, { status: 302, headers: { location } });
      const got = await askAttestor(w.fetching, { of: "archive", address: web(PAGE) });
      assert.ok(got.answer === "answered" && got.status === 302 && got.bytes === null);
      assert.equal(got.copy, named ? `https://web.archive.org${location}` : null);
    }
  },
});
