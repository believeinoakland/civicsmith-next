// A member's word that anybody can get a document of the team's own: where, and what stands in it of anyone's home all the
// same; and what an owner reads of both before they sign.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { HomeDetailsPrinted, PublicBySaid } from "@civicsmith/slice-docket-documents";
import type { EntryPrepared } from "@civicsmith/slice-docket-signing";
import { keysIn, together } from "@civicsmith/ui-shell";
import { type Chosen, NOTHING } from "../src/docket-seen.ts";
import { toldOf } from "../src/docket-sign.ts";
import { type Preset, printedField, printedIn, printedSaid } from "../src/docket-stating.ts";

const CASE = "CASE-2026-2k7m2p9qa3xtn6bw";
const preset: Preset = { at: "new", case: CASE, picks: false };
const having = (chosen: Chosen) => ({ memory: { ...NOTHING, stating: { new: chosen } }, remember: () => {} });
const HOME = "screen.docket.printed-home";
const homes = (["none", "covered", "to_cover"] as const).map(
  (one) => codeWord("docket.home-details-public", one) as string,
);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("whoever says that anybody can get a document is asked where, and what of a home stands in it, and neither is presumed", () => {
  const asks = (chosen: Chosen) => keysIn(printedField(having(chosen), preset)) as readonly string[];
  const shown = asks({ printed: "public" });
  for (const key of ["screen.case.home-public-at", "screen.case.home-public-office", HOME, ...homes])
    assert.ok(shown.includes(key), key);
  for (const chosen of [{}, { printed: "covered" }]) assert.equal(asks(chosen).includes(HOME), false);
  assert.match(JSON.stringify(printedField(having({ printed: "public" }), preset)), /printedHome[^]*"stands":""/);

  const given = (chosen: Chosen, typed: Readonly<Record<string, string>> = {}) =>
    printedIn(having(chosen), preset, { typed: (name) => typed[name.replace(/^.*-/, "")] ?? "" });
  const office = "The clerk's counter";
  assert.deepEqual(given({ printed: "public", printedHome: "none" }), {
    missing: "screen.docket.printed-where-needed",
  });
  assert.deepEqual(given({ printed: "public" }, { office }), { missing: "screen.docket.printed-home-needed" });
  assert.deepEqual(given({ printed: "public", printedHome: "" }, { office }), {
    missing: "screen.docket.printed-home-needed",
  });
  assert.deepEqual(given({ printed: "public", printedHome: "to_cover" }, { office }), {
    is: "public",
    where: { office },
    home: "to_cover",
  });
  assert.equal(given({}), null);
});

test("an owner reads who said that anybody can get it, and what was said of homes in it, or that nobody said that yet", () => {
  const where = { office: "The clerk's counter" };
  const publicBy: PublicBySaid = { member: "ann" as PublicBySaid["member"], where };
  const reads = (printed: HomeDetailsPrinted, by: PublicBySaid | null) => {
    const told: EntryPrepared["told"] = {
      ...{ stamps: [], final: true, lacksTarget: false, otherLimited: false, senderUntold: false },
      ...{
        withdrawnOnce: false,
        messages: [],
        mayBeListedAs: [],
        notAllNamed: false,
        before: null,
        persons: [],
        truncated: false,
      },
      ...{ contacts: { found: [], readsStreets: true }, pointsToOriginal: false, otherForms: [] },
      copy: { signedIn: false, supplied: false, cleaned: null, holds: null, publicBy: by, printed, unread: null },
    };
    const readings = { filing: { is: "waiting" } } as const;
    const view = toldOf({ address: { subject: CASE, within: null, secret: null }, readings }, { told });
    return keysIn(together(...view)) as readonly string[];
  };
  const said = reads({ is: "public", where, home: "covered" }, publicBy);
  assert.ok(said.includes("screen.docket.told-public"));
  assert.ok(said.includes(codeWord("docket.home-details-public", "covered")));
  const plain = reads({ is: "none" }, null);
  assert.equal(plain.includes("screen.docket.told-public"), false);
  assert.ok(plain.includes(codeWord("docket.home-details-printed", "none")));
  assert.deepEqual(keysIn(printedSaid({ is: "public", where, home: null })), ["screen.docket.printed-home-unsaid"]);
});
