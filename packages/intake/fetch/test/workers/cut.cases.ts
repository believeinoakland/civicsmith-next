// What fetch keeps of an address: dropped for everyone once it is cut back, and its attempts numbered on after a copy is
// put back.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { parseStoreName, purge, read, registerHoldCheck, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  archiveFolder,
  archiveRows,
  attemptsAfter,
  cutFetchedAddress,
  FETCH_PACKAGE,
  fetchAddress,
  keepIndexRows,
  type PublicAddress,
  reachabilityOf,
} from "../../contract.ts";
import { at, bounds, HOUR, id, MINUTE, named, PAGE, START, value, type World, web, world } from "./support.ts";

/** Every row fetch keeps, as text. */
const kept = (w: World): string =>
  JSON.stringify(FETCH_PACKAGE.tables.map((declared) => value(read(w.start.store, sql`SELECT * FROM ${declared}`))));

const cut = (w: World, address: PublicAddress, shorter: PublicAddress): void =>
  w.inTx((tx) => cutFetchedAddress(w.fetching, tx, address, shorter));

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is kept nowhere here as it was": async (state) => {
    const w = await world(state);
    const ann = await w.as("ann");
    const paid = "https://paid.example.org/results?name=jane+doe&b=1";
    const respelled = "https://paid.example.org/results?b=1&name=jane+doe";
    w.net.on(paid, { body: "x" });
    const listed = [
      "http://www.paid.example.org:80/results?b=1&name=jane%20doe",
      paid,
      "https://paid.example.org/other",
    ];
    w.net.on(/cdx/, {
      body: JSON.stringify([
        ["timestamp", "original", "mimetype", "statuscode", "digest"],
        ...listed.map((original, n) => [`2020010100000${n}`, original, "text/html", "200", `D${n}`]),
      ]),
    });
    const folder = async (who: "ann" | "bo") =>
      value(await archiveFolder(w.fetching, await w.as(who), named("https://paid.example.org/x"), at(START))).rows.map(
        ({ original }) => original,
      );
    assert.deepEqual(new Set(await folder("ann")), new Set(listed));
    value(await archiveRows(w.fetching, ann, named(paid), at(START)));
    // Another address leads there, a document is held from it, and an archive's copy was asked for, in capitals.
    w.net.on(PAGE, { status: 302, headers: { location: paid } });
    value(await fetchAddress(w.fetching, ann, named(), bounds()));
    const copy = `https://web.archive.org/web/20260101000000/${paid.replace("paid.example.org", "PAID.example.org")}`;
    w.net.on(/PAID/, { headers: { "memento-datetime": "Thu, 01 Jan 2026 00:00:00 GMT" }, body: "x" });
    value(await fetchAddress(w.fetching, ann, named(copy), bounds()));
    w.inTx((tx) => keepIndexRows(w.fetching, tx, id("DOC-2026-0001"), paid));
    const near = "https://paid.example.org/results?b=1&name=jane+doe2";
    w.net.on(near, { body: "x" });
    w.clock.advance(MINUTE);
    value(await fetchAddress(w.fetching, ann, named(near), bounds()));
    value(await fetchAddress(w.fetching, ann, named(paid), bounds()));
    cut(w, web(respelled), web("https://paid.example.org/results"));
    const rows = kept(w);
    // What only begins as it does is another address, and stays.
    assert.ok(rows.includes(near));
    assert.ok(!rows.replaceAll(near, "").includes("jane"), rows);
    assert.deepEqual(
      attemptsAfter(w.fetching, null, 9).attempts.map(({ address, movedTo }) => [address, movedTo]),
      [
        [PAGE, null],
        ["https://paid.example.org/results", null],
        [near, null],
        ["https://paid.example.org/results", null],
      ],
    );
    assert.deepEqual(await folder("bo"), ["https://paid.example.org/other"]);
    assert.equal(reachabilityOf(w.fetching, web(paid)), null);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is dropped in whichever scheme it was kept": async (state) => {
    const w = await world(state);
    const ann = await w.as("ann");
    const shorter = "http://paid.example.com/s";
    const open = `${shorter}?q=jane+doe`;
    for (const given of [open, open.replace("http:", "https:")]) {
      w.net.on(open, { body: "x" });
      value(await fetchAddress(w.fetching, ann, named(open), bounds()));
      cut(w, web(given), web(shorter));
      assert.ok(!kept(w).includes("jane"));
      assert.equal(reachabilityOf(w.fetching, web(open)), null);
      w.clock.advance(HOUR);
    }
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is kept by no visit of a page that it led to": async (state) => {
    const w = await world(state);
    const [first, shorter, last] = ["http://a.example.com/", "http://paid.example.com/s", "http://b.example.com/"];
    const paid = `${shorter}?q=jane+doe`;
    w.net.on(first, { status: 302, headers: { location: paid } });
    w.net.on(paid, { status: 302, headers: { location: last } });
    w.net.on(last, { body: "x" });
    value(await fetchAddress(w.fetching, await w.as("ann"), named(first), bounds()));
    assert.ok(kept(w).includes("jane"));
    cut(w, web(paid), web(shorter));
    assert.ok(!kept(w).includes("jane"));
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back gives no number of an attempt again, though all were purged, and a place kept goes on": async (
    state,
  ) => {
    const old = await world(state);
    old.net.on(PAGE, { body: "x" });
    value(await fetchAddress(old.fetching, await old.as("ann"), named(), bounds()));
    const { next: place } = attemptsAfter(old.fetching, null, 100);
    value(registerHoldCheck(old.store, async () => false));
    value(await purge(old.store, value(parseStoreName("oakland-team")), { form: "whole" }));
    const copy = takeCopy(kernelStore, state, old.store, FETCH_PACKAGE.name);
    await state.storage.deleteAll();
    const w = await world(state);
    putBack(kernelStore, w.store, FETCH_PACKAGE.name, copy);
    w.net.on(PAGE, { body: "x" });
    value(await fetchAddress(w.fetching, await w.as("ann"), named(), bounds()));
    assert.ok(attemptsAfter(w.fetching, place, 100).attempts.some(({ address }) => address === PAGE));
  },
});
