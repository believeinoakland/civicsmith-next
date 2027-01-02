// A published case read by its words, a few parts at a time, as an AI reads it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { CaseWordsPage } from "../../contract.ts";
import {
  ask,
  caseOf,
  id,
  newCase,
  ORIGIN,
  own,
  page,
  place,
  publish,
  revised,
  settle,
  value,
  withdrawal,
  world,
} from "./support.ts";

const NEVER = id<"CASE">("CASE-2026-0000000000000000");

export const Cases = casesObject({
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "an edition is read by its page's words a few parts at a time, and says which it is and how it stands": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    // Six lines of some 2,750 characters, so that no answer holds them all.
    const scope = ["pier", "quay", "shed", "road", "gate", "yard"].map((last) =>
      own(`${"The lease covers the berth ".repeat(100)}and the ${last}.`),
    );
    await publish(w, caseOf(of, { statements: { ...caseOf(of).statements, scope } }));
    w.clock.advance(60_000);
    await publish(w, revised(w, of, { title: "The harbor lease, corrected" }));
    await place(w, of, withdrawal("We misread the minutes."));
    await settle(w);
    const read = async (edition: number | null, from: string | null = null): Promise<CaseWordsPage> =>
      value((await ask(w, "read_case_words", { case: of, edition, from })) as never) as CaseWordsPage;
    const whole = async (edition: number): Promise<readonly CaseWordsPage[]> => {
      const pages = [await read(edition)];
      for (let next = pages[0]?.next ?? null; next !== null; next = pages.at(-1)?.next ?? null)
        pages.push(await read(edition, next));
      return pages;
    };
    for (const edition of [1, 2]) {
      const pages = await whole(edition);
      const { text } = (await page(w, { at: "case", case: of, edition })).edition.document;
      const lines = text.split("\n").slice(1, -2);
      const isHeading = (line: string) => /^##? /.test(line);
      const parts = pages.flatMap((one) => one.parts);
      assert.deepEqual(
        parts.flatMap(({ words }) => words.split("\n")).filter((line) => line !== ""),
        lines.filter((line) => line !== "" && !isHeading(line)),
      );
      // The last heading is that of the facts, which are given to nobody here.
      assert.deepEqual(
        [...new Set(parts.map(({ heading }) => heading))],
        lines
          .filter(isHeading)
          .slice(0, -1)
          .map((line) => line.replace(/^##? /, "")),
      );
      for (const one of pages) {
        assert.equal(one.id, `${of}/editions/${edition}`);
        assert.ok(one.parts.reduce((sum, { words }) => sum + words.length, 0) <= 12_000);
        assert.ok(one.parts.every(({ words }) => words.length <= 3_000));
      }
    }
    assert.ok((await whole(1)).length > 1);
    const first = await read(1);
    assert.deepEqual([first.standing.newest, first.standing.withdrawn], [2, true]);
    const newest = await read(null);
    assert.deepEqual(newest, await read(2));
    assert.deepEqual([newest.standing.newest, newest.standing.withdrawn], [null, false]);
    assert.equal(newest.title, "The harbor lease, corrected");
    assert.equal(newest.address, `${ORIGIN}/public/cases/${of}/editions/2`);

    const code = async (args: object) => {
      const answer = await ask(w, "read_case_words", { case: of, edition: null, from: null, ...args });
      return answer.ok ? "ok" : answer.code;
    };
    // A position of the edition before is none of the newest, nor is one that no answer gave.
    for (const from of [first.next, "2.0", "2.999", "1"]) assert.equal(await code({ from }), "position_unknown");
    assert.equal(await code({ case: NEVER }), "case_unknown");
    assert.equal(await code({ edition: 9 }), "edition_unknown");
    for (const args of [{ from: 4 }, { edition: 0 }, { case: "INQ-2026-0001" }])
      assert.equal(await code(args), "arguments_malformed");
  },
});
