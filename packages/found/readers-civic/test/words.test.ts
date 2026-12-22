// Every word a reader reads by is the jurisdiction's: its clerks', staff's and systems' words are its profiles'
// document-word keys, and the words of its language the shared list for the view's language with what its profiles
// add. A jurisdiction writing other words is read by them, a word a profile adds is read, and a jurisdiction lacking a
// reader's words gives the reader's stated code.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, type ProfileId } from "@civicsmith/found-jurisdictions";
import {
  detectRegister,
  detectStaffRoster,
  type Jurisdiction,
  type RegisterPage,
  type RegisterReading,
  readRegister,
  sealingOf,
} from "../contract.ts";
import { docOf, NONE, ROSTER_DOCS, FIRST as ROSTER_FIRST } from "./roster-views.ts";
import { fixtureText, heldJurisdiction } from "./support.ts";

const FIRST = heldJurisdiction("oakland-alameda");
const CARD_AT = "https://apps.cpuc.ca.gov/apex/f?p=401:56:0::NO:RP,57,RIR:P5_PROCEEDING_SELECT:A2106021";
const ROA_AT = "https://eportal.alameda.courts.ca.gov/?q=node/410&case=24CV000123";
const SIGN_IN_AT = "https://www.courtlistener.com/docket/4214664/x/?page=1";

/** The first profile changed by `change`, validated and combined under another id. */
function firstChanged(change: (p: any) => void): Jurisdiction {
  const p: any = get("oakland-alameda" as ProfileId);
  p.id = "oakland-alameda-other";
  change(p);
  const c = combine([p]);
  assert.ok(c.ok, JSON.stringify(c));
  return { view: c.view, conflicts: c.conflicts };
}
const read = (kind: Parameters<typeof readRegister>[0], page: RegisterPage, j: Jurisdiction): RegisterReading => {
  const r = readRegister(kind, page, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as RegisterReading;
};

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a jurisdiction whose system prints other field labels is read by them, and the first labels do not read its page", () => {
  const card = fixtureText("court/cpuc-A2106021-card.html")
    .replace("<b>Filed By:</b>", "<b>Submitted By:</b>")
    .replace("<b>Current Status:</b>", "<b>State:</b>");
  const other = firstChanged((p) => {
    for (const e of p.vocabulary.register_words) {
      if (e.system !== "cpuc_proceeding") continue;
      if (e.use === "field_filed_by") e.pattern = { re: "^Submitted By$" };
      if (e.use === "field_status") e.pattern = { re: "^State$" };
    }
  });
  const r = read("cpuc_proceeding", { text: card, locator: CARD_AT }, other);
  assert.deepEqual(
    r.parties.filter((x) => x.roleAsWritten === "Submitted By").map((x) => x.name),
    ["Pacific Gas and Electric Company"],
  );
  assert.equal(r.proceeding.statusAsWritten, "CLOSED");
  const first = read("cpuc_proceeding", { text: card, locator: CARD_AT }, FIRST);
  assert.deepEqual(
    first.parties.filter((x) => x.roleAsWritten === "Submitted By" || x.roleAsWritten === "Filed By"),
    [],
  );
  assert.equal(first.proceeding.statusAsWritten, null);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a word a profile adds to its language is read: a currency sign the shared list does not hold prices a link", () => {
  const roa = fixtureText("court/ecourt-roa-FICTIONAL.html").replaceAll(
    "Purchase ($1.00 per page)",
    "Copy (€1.00 per page)",
  );
  const page: RegisterPage = { text: roa, locator: ROA_AT, memberCapture: true };
  const fees = (j: Jurisdiction) => read("ecourt_roa", page, j).rows.flatMap((x) => x.links.filter((l) => l.fee));
  assert.deepEqual(fees(FIRST), []);
  const euro = firstChanged((p) => {
    p.language_words = { currency_signs: [{ pattern: { re: "€" }, basis: "NOT_YET_REREAD" }] };
  });
  assert.deepEqual(
    fees(euro).map((l) => l.label),
    ["Copy (€1.00 per page)", "Copy (€1.00 per page)", "Copy (€1.00 per page)", "Copy (€1.00 per page)"],
  );
});

test("a jurisdiction lacking a reader's words gives its stated code, never a word of this package's", () => {
  const signIn = { text: fixtureText("court/courtlistener-sign-in.html"), locator: SIGN_IN_AT };
  const noRegisterWords = firstChanged((p) => {
    delete p.vocabulary.register_words;
  });
  assert.deepEqual(detectRegister("courtlistener_docket", signIn, FIRST), { match: false, code: "sign_in_page" });
  assert.deepEqual(detectRegister("courtlistener_docket", signIn, noRegisterWords), {
    match: false,
    code: "no_register_words",
  });
  assert.equal(sealingOf("SEALED DOCUMENT", FIRST), "sealed");
  assert.equal(sealingOf("SEALED DOCUMENT", noRegisterWords), null);
  const roster = docOf(ROSTER_DOCS.documents.roster_committee as never);
  assert.equal(detectStaffRoster(roster, ROSTER_FIRST).match, true);
  assert.deepEqual(detectStaffRoster(roster, NONE), { match: false, code: "no_language", lines: 0 });
});
