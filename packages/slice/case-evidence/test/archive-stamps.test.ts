// Which of the timestamps held over an archive a case may show of a file cut from it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Stamp, stampOfArchive } from "../src/standing.ts";

const stamp = (token: string, asked: string, more: Partial<Stamp> = {}): Stamp => ({
  ...{ token, authority: "tsa", at: asked, asked, as: "at_capture", dayEnded: false, forGiven: false },
  ...more,
});
const archives = stamp("archive's", "2026-03-02T10:15:00.000Z");
const again = stamp("archive's again", "2026-03-06T12:00:00.000Z", { as: "later" });
const own = (asked: string) => stamp("own", asked, { as: "later" });

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
test("of an archive the first timestamp counts for a file in it, unless one of the file's own was asked for before", () => {
  const shown = (...given: Parameters<typeof stampOfArchive>) => stampOfArchive(...given)?.token ?? null;
  const all = [again, archives];
  assert.equal(shown(all, "any", null), "archive's");
  assert.equal(shown(all, "any", own("2026-03-04T00:00:00.000Z")), "archive's");
  assert.equal(shown(all, "any", own("2026-03-01T00:00:00.000Z")), null);
  // Asked for at one moment, the file's own says as much and can be checked by itself.
  assert.equal(shown(all, "any", own(archives.asked)), null);
  assert.equal(shown([], "any", null), null);
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("one that would tell that somebody gave the archive or the file never does", () => {
  assert.equal(stampOfArchive([{ ...archives, forGiven: true }], "any", null), null);
  assert.equal(stampOfArchive([{ ...archives, as: "day_end", dayEnded: true }], "any", null), null);
  assert.equal(stampOfArchive([archives, { ...again, dayEnded: true }], "day_end", null), null);
  const since = { since: "2026-03-05T00:00:00.000Z" };
  assert.equal(stampOfArchive([archives, again], since, null)?.token, "archive's again");
  assert.equal(stampOfArchive([archives], since, null), null);
});
