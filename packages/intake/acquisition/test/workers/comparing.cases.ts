// Two captures of one address compared, by layers.
import assert from "node:assert/strict";
import { combine } from "@civicsmith/found-jurisdictions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { compareCaptures, readAgain, rereadCost } from "../../contract.ts";
import { pdf } from "./made.ts";
import { DUES, fakeOcr, from, type World, world } from "./support.ts";

const HERE = "https://records.port-ellery.example/list";
const two = async (w: World, a: Uint8Array | string, b: Uint8Array | string, more: object = {}) => ({
  before: await w.read(a, { ...from(HERE), ...more }),
  after: await w.read(b, { ...from(HERE), ...more }),
});
const directory = (...names: readonly string[]): string =>
  [
    "City Clerk",
    "Staff Directory",
    ...names.map(
      (name) =>
        `${name}, Clerk, ${name.toLowerCase().replace(" ", ".")}@portellery.example, (555) 010-00${10 + name.length * 2}`,
    ),
  ].join("\n\n");
const FIVE = ["Ada Marsh", "Ben Ortiz", "Cora Lindqvist", "Dev Patel", "Eve Romano"];

export const Cases = casesObject({
  // canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
  // canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
  // canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
  "a list that lost an entry says which, what stayed, and where the reasoning stopped": async (state, env) => {
    const w = await world(state, env);
    const both = await two(w, directory(...FIVE), directory(...FIVE.slice(1), "Finn Osei"));
    const change = await w.done("ann", compareCaptures, both);
    assert.deepEqual(
      [change.type, change.why, change.verdict === "changed" || change.verdict === "routine"],
      ["staff_directory", "type_assessed", true],
    );
    assert.ok(change.changes.length > 0);
    assert.equal(change.confirmed?.kind, "type_confirmed");
    assert.deepEqual(change.trail.map(({ layer }) => layer).slice(0, 3), ["stack", "bytes", "noteworthy"]);
    assert.deepEqual([change.pages, change.readersDiffer], [null, false]);
    assert.equal((await w.ask("scheduler", compareCaptures, both)).ok, true);
  },

  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  // canon:gan5m1 — An unrecognized document gets the conservative handler, which reports any difference
  // canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
  "the same bytes are a confirmation, the same text is unchanged, and a kind nobody reads is told by its bytes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const words = "Some words of no kind.\n";
    const same = await two(w, words, words);
    const at = await w.done("ann", compareCaptures, { before: same.before, after: same.before });
    assert.deepEqual(
      [at.verdict, at.confirmed?.kind, at.stoppedAt, at.pages],
      ["identical", "identical_bytes", "bytes", []],
    );
    const files = await two(w, pdf([{ text: ["The same words"] }], "one"), pdf([{ text: ["The same words"] }], "two"));
    const text = await w.done("ann", compareCaptures, files);
    assert.deepEqual(
      [text.verdict, text.meaningful, text.confirmed?.kind, text.pages],
      ["unchanged", false, "same_substance", []],
    );
    const other = await two(
      w,
      pdf([{ text: ["First"] }, { text: ["Second"] }]),
      pdf([{ text: ["First"] }, { text: ["Third"] }]),
    );
    const pages = await w.done("ann", compareCaptures, other);
    assert.deepEqual([pages.verdict, pages.pages], ["changed", [1]]);
    const drawings = await two(w, "{\\rtf1 One.}", "{\\rtf1 Two.}", { mediaType: "application/rtf" });
    const unread = await w.done("ann", compareCaptures, drawings);
    assert.deepEqual(
      [unread.verdict, unread.meaningful, unread.why, unread.trail[0]?.note],
      ["changed", null, "reader_missing", "bytes_differ"],
    );
  },

  // canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  "two captures are never told as the same where a page of either was not read, or their text differs far on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const scan = { pictures: [[0, 0, 600, 800]] } as const;
    for (const both of [
      await two(w, pdf([scan]), pdf([scan, scan])),
      await two(w, pdf([{ text: ["Same"] }, scan], "one"), pdf([{ text: ["Same"] }, scan], "two")),
    ]) {
      const change = await w.done("ann", compareCaptures, both);
      assert.deepEqual(
        [change.verdict, change.meaningful, change.confirmed, change.why],
        ["changed", null, null, "reader_failed"],
      );
    }
    // A photograph beside text that was read is no text of the document's own.
    const report = { text: ["The report"], pictures: [[60, 100, 460, 400]] } as const;
    const shown = await w.done("ann", compareCaptures, await two(w, pdf([report], "one"), pdf([report], "two")));
    assert.deepEqual([shown.verdict, shown.confirmed?.kind], ["unchanged", "same_substance"]);
    const long = (fee: number) => `${`${"word ".repeat(2000)}\n\n`.repeat(450)}The fee is ${fee}.\n`;
    const far = await w.done("ann", compareCaptures, await two(w, long(40), long(90)));
    assert.deepEqual([far.verdict, far.meaningful, far.confirmed, far.why], ["changed", null, null, "not_compared"]);
  },

  // canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  "a register that came by a member's own act says which row left it, and one that was not is not read as one": async (
    state,
    env,
  ) => {
    const made = combine(["oakland-alameda" as never]);
    if (!made.ok) assert.fail("the profile does not combine");
    const w = await world(state, env, { view: made.view });
    const rows = [
      ["03/04/2024", "Petition for Writ of Mandate filed by Harbour Residents Association."],
      ["04/11/2024", "Answer filed by Port Ellery Harbour Commission."],
      ["09/02/2024", "Exhibit B unsealed by order of the court."],
    ];
    const register = (of: typeof rows): string =>
      `<!DOCTYPE html><html><head><title>Case Summary | eCourt Public Portal</title></head><body><h2>Case Summary</h2><dl><dt>Case Number:</dt><dd>24CV000123</dd><dt>Case Title:</dt><dd>Harbour Residents Association vs. Port Ellery Harbour Commission</dd></dl><h3>Parties</h3><table class="parties"><thead><tr><th>Party</th><th>Party Type</th></tr></thead><tbody><tr><td>Harbour Residents Association</td><td>Petitioner</td></tr></tbody></table><h3>Register of Actions</h3><table class="register-of-actions"><thead><tr><th>Date</th><th>Description</th><th>Document</th></tr></thead><tbody>${of.map(([date, words]) => `<tr><td>${date}</td><td>${words}</td><td></td></tr>`).join("")}</tbody></table></body></html>`;
    const portal = {
      ...from("https://eportal.alameda.courts.ca.gov/?q=node/410&case=24CV000123"),
      mediaType: "text/html",
    };
    const before = await w.read(register(rows), portal);
    const after = await w.read(register(rows.slice(0, 2)), portal);
    const plain = await w.done("ann", compareCaptures, { before, after });
    assert.notEqual(plain.type, "ecourt_roa");
    // As a fetch signed in for them records it, and the hand-over from their own browser.
    const arrivals = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
      .one();
    for (const arrived of ["came = 'fetched', signed_in = 1", "came = 'own_browser', signed_in = 0"]) {
      w.state.storage.sql.exec(`UPDATE "${String(arrivals.name)}" SET ${arrived}`);
      const change = await w.done("ann", compareCaptures, { before, after });
      assert.deepEqual([change.type, change.why], ["ecourt_roa", "type_assessed"]);
      assert.deepEqual(
        change.changes.map(({ type }) => type),
        ["possibly_delisted"],
      );
      assert.equal(change.confirmed?.kind, "type_confirmed");
    }
  },

  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  "a list read in part is compared by its substance, and no entry of it is told as gone": async (state, env) => {
    const w = await world(state, env);
    const scan = { pictures: [[0, 0, 600, 800]] } as const;
    const lines = directory(...FIVE).split("\n\n");
    const both = await two(w, pdf([{ text: lines }, scan]), pdf([{ text: lines.slice(0, 6) }, scan]));
    const change = await w.done("ann", compareCaptures, both);
    assert.deepEqual(
      [change.verdict, change.meaningful, change.why, change.changes],
      ["changed", null, "reader_failed", []],
    );
  },

  "captures of two addresses, unseen, or not read to their end are refused by why": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const a = await w.read("One.\n", from(HERE));
    const b = await w.read("Two.\n", from(`${HERE}/other`));
    const hidden = await w.read("Three.\n", { limitedTo: [DUES] }, "cy");
    assert.equal(await w.refused("ann", compareCaptures, { before: a, after: b }), "addresses_differ");
    assert.equal(await w.refused("bo", compareCaptures, { before: a, after: hidden }), "document_unknown");
    const unread = await w.bring("ann", "Four.\n", from(HERE));
    assert.equal(await w.refused("ann", compareCaptures, { before: a, after: unread }), "document_not_in_use");
    ocr.state.down = true;
    const going = await w.read(pdf([{ text: ["Words"] }, { pictures: [[0, 0, 600, 800]] }]), from(HERE));
    assert.equal((await w.stands(going)).text, "reading");
    assert.equal(await w.refused("ann", compareCaptures, { before: a, after: going }), "reading_under_way");
    // One being read again is compared by the reading held.
    const c = await w.read("Five.\n", from(HERE));
    const documents = [{ document: c, what: { again: "whole" } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    await w.done("ann", readAgain, { documents, seen, reason: "to be sure" });
    assert.equal((await w.done("ann", compareCaptures, { before: a, after: c })).verdict, "changed");
  },
});
