// A member's own file for a lawyer, as its page shows it to that member alone. It needs no browser.
//
// The answers are made up as the contract of `slice/held-copies` has `OwnFile`, with `may` as its rule of a member's own file
// has it for each state; what an act would send is held against its parser (`src/declare.ts`), and nothing is sent.
import assert from "node:assert/strict";
import test from "node:test";
import { litigationHold } from "../src/hold.ts";
import { drawn, yes } from "./drawn.ts";
import { pressed } from "./letter.ts";

const AT = "2026-10-09T17:00:00.000Z";
const FILE = {
  ...{ file: "LTAKE-2", hold: null, told: AT, made: null, stands: "offered", until: AT, downloads: [] },
  may: { make: true, stop: false, download: false },
};
const onFile = (one: object, memory: object = {}) =>
  drawn(litigationHold, {
    subject: "LTAKE-2",
    readings: { underWay: yes({ takings: [] }), ownFiles: yes({ files: [{ ...FILE, ...one }] }) },
    memory,
  });
const ACTS = ["make_my_lawyers_file", "stop_my_lawyers_file"];
const offered = ({ acts }: { readonly acts: readonly string[] }) => ACTS.filter((one) => acts.includes(one));

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("a member makes a file of their own with a passphrase that no act is given, and downloads it once it is ready", () => {
  const first = onFile({});
  assert.ok(first.says("screen.hold.take-own-says") && first.says("screen.hold.take-hidden"));
  assert.deepEqual(offered(first), []);
  const passphrase = "00000-11111-22222-33333-4444z";
  const page = onFile({}, { passphrase: { of: "LTAKE-2", words: passphrase } });
  assert.deepEqual(offered(page), ["make_my_lawyers_file"]);
  const { sends } = pressed(page.view, "make_my_lawyers_file");
  assert.deepEqual(sends({}), { missing: "screen.hold.take-pass-last-needed" });
  assert.deepEqual(sends({ "take-last-LTAKE-2": "4444z" }), { file: "LTAKE-2", lock: "" });

  const ready = onFile({ made: AT, stands: "ready", may: { make: false, stop: true, download: true } });
  assert.deepEqual(offered(ready), ["stop_my_lawyers_file"]);
  assert.ok(ready.text.includes("my_lawyers_file") && ready.says("screen.hold.take-own-hand"));
});

test("whoever has none is told of none, and that nothing stands at an address only once all were read", () => {
  const at = (readings: object) => drawn(litigationHold, { subject: "LTAKE-2", readings: readings as never });
  const none = { underWay: yes({ takings: [] }), ownFiles: yes({ files: [] }), toldFiles: yes({ files: [] }) };
  assert.ok(at(none).says("screen.hold.take-gone"));
  assert.ok(!at({ underWay: none.underWay }).says("screen.hold.take-gone"));
  const all = drawn(litigationHold, { readings: none as never });
  assert.ok(!["own", "wanted", "team"].some((one) => all.says(`screen.hold.take-${one}`)));
});
