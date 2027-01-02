// How a hold's locked copies are taken out for a lawyer, as its page shows it to each who has part in it. It needs no
// browser.
//
// The answers are made up as the contract of `slice/held-copies` has `Taking`, with `may` as its rule of who sees a taking
// has it for that reader; what an act would send is held against its parser (`src/declare.ts`), and nothing is sent.
import assert from "node:assert/strict";
import test from "node:test";
import { litigationHold } from "../src/hold.ts";
import { drawPassphrase, isItsEnd } from "../src/passphrase.ts";
import { drawn, OWN, words, yes } from "./drawn.ts";
import { pressed } from "./letter.ts";

const AT = "2026-10-09T17:00:00.000Z";
const TAKING = {
  ...{ taking: "LTAKE-1", hold: "LHOLD-1", asked: { by: "mai", at: AT, reason: "Our lawyer wants them." } },
  ...{ agreed: null, stands: "asked", until: AT, downloads: [], stopped: null },
  may: { agree: false, stop: false, download: false },
};
const HOLD = {
  ...{ hold: "LHOLD-1", on: { project: OWN.project }, why: words("A lawyer wrote."), by: "mai", at: AT, from: null },
  ...{ noticesSent: [], released: null, withheld: false },
};
const COMMON = { own: yes([OWN]), court: yes({ tell: false, told: [] }), cases: yes({ cases: [], next: null }) };
/** The page of the hold alone, as `ana` reads it. */
const onHold = (...takings: readonly object[]) =>
  drawn(litigationHold, {
    subject: "LHOLD-1",
    readings: {
      ...COMMON,
      holds: yes({ given: { items: [HOLD], next: null, unseen: [] }, more: {} }),
      releasing: yes({ given: { hold: HOLD, frees: [] }, more: {} }),
      takings: yes({ takings }),
    },
  });
/** The page of the taking, as an administrator reads it who doesn't see its hold. */
const onTaking = (one: object, memory: object = {}) =>
  drawn(litigationHold, {
    subject: "LTAKE-1",
    readings: { ...COMMON, underWay: yes({ takings: [{ ...TAKING, hold: null, ...one }] }) },
    memory,
  });
const ACTS = ["ask_for_locked_copies", "agree_to_locked_copies", "stop_locked_copies"];
const offered = ({ acts }: { readonly acts: readonly string[] }) => ACTS.filter((one) => acts.includes(one));

// canon:7vkb7r — Litigation hold
test("they are asked for where none is under way, and what may be missing from the file is said without saying that it is", () => {
  const none = onHold();
  assert.deepEqual(offered(none), ["ask_for_locked_copies"]);
  for (const key of ["take-none", "take-may-leave", "take-giver", "take-wait"])
    assert.ok(none.says(`screen.hold.${key}`), key);
  assert.deepEqual(offered(onHold(TAKING)), []);
  // Nothing goes on with one that is suspended, so another may be asked for.
  const suspended = { ...TAKING, stands: "suspended", until: null, may: { ...TAKING.may, stop: true } };
  assert.deepEqual(offered(onHold(suspended)), ["ask_for_locked_copies", "stop_locked_copies"]);
});

// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("an administrator agrees once they have written down the passphrase, which no act is given", () => {
  const passphrase = drawPassphrase();
  assert.match(passphrase, /^(?:[0-9a-hjkmnp-tv-z]{5}-){4}[0-9a-hjkmnp-tv-z]{5}$/);
  assert.notEqual(passphrase, drawPassphrase());
  const may = { agree: true, stop: true, download: false };
  const first = onTaking({ may });
  assert.ok(first.says("screen.hold.take-hidden") && first.says("screen.hold.take-pass-draw"));
  assert.deepEqual(offered(first), ["stop_locked_copies"]);

  const page = onTaking({ may }, { passphrase: { taking: "LTAKE-1", words: passphrase } });
  assert.deepEqual(offered(page), ["agree_to_locked_copies", "stop_locked_copies"]);
  const { sends } = pressed(page.view, "agree_to_locked_copies");
  const last = "take-last-LTAKE-1";
  assert.deepEqual(sends({}), { missing: "screen.hold.take-pass-last-needed" });
  // The lock is put in by `first`, in the browser, for the taking's id and the handle `lawyer`.
  assert.deepEqual(sends({ [last]: passphrase.slice(-5) }), { taking: "LTAKE-1", lock: "" });
  assert.ok(isItsEnd(passphrase, ` ${passphrase.slice(-5).toUpperCase()} `) && !isItsEnd(passphrase, ""));
});

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
test("whoever asked downloads part by part, and reads each finished download's fingerprint in the order that is safe", () => {
  const given = { by: "ana", at: AT };
  const open = {
    ...{ ...TAKING, asked: { ...given, reason: null }, agreed: { by: "mai", at: AT }, stands: "open" },
    may: { agree: false, stop: true, download: true },
  };
  const fingerprint = "3f9a".repeat(16);
  const before = onHold(open);
  assert.ok(before.text.includes("lawyers_file") && before.says("screen.hold.take-reason-gone"));
  const after = onHold({
    ...open,
    downloads: [
      { ...given, part: 1, fingerprint },
      { ...given, part: 2, fingerprint: null },
    ],
  });
  assert.ok(after.text.includes(["3", "f", "9", "a"].join("\u00a0")) && after.says("screen.hold.take-unfinished"));
  const order = ["take-hand", "take-fingerprint", "take-phone", "take-windows", "take-letters", "take-tell-passphrase"];
  const places = order.map((key) => after.keys.indexOf(`screen.hold.${key}` as never));
  assert.deepEqual(
    places,
    [...places].sort((one, other) => one - other),
  );
  assert.ok(!places.includes(-1));
  // Who has no part in it reads what was done, and isn't led through handing it over.
  const other = onHold({
    ...open,
    asked: { ...TAKING.asked },
    may: TAKING.may,
    downloads: [{ ...given, part: 1, fingerprint }],
  });
  assert.ok(other.says("screen.hold.take-fingerprint") && !other.says("screen.hold.take-hand"));
});
