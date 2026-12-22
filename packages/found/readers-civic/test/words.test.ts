// Every word a reader reads by is the jurisdiction's: its clerks', staff's and systems' words are its profiles'
// document-word keys, and the words of its language the shared list for the view's language with what its profiles
// add. A jurisdiction writing other words is read by them, a word a profile adds is read, and a jurisdiction lacking a
// reader's words gives the reader's stated code.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, type ProfileId } from "@civicsmith/found-jurisdictions";
import {
  detectFinancialDocument,
  detectOrgChart,
  detectRegister,
  detectStaffRoster,
  directoryPersonRefs,
  type FinancialReading,
  type Jurisdiction,
  type RegisterKind,
  type RegisterPage,
  type RegisterReading,
  readFinancialTables,
  readOrgChart,
  readRegister,
  readRosterTable,
  readStaffRoster,
  sealingOf,
} from "../contract.ts";
import { docFor, pdfFixture } from "./budget-support.ts";
import { docOf, NONE, ROSTER_DOCS, FIRST as ROSTER_FIRST } from "./roster-views.ts";
import { fixtureText, heldJurisdiction, jurisdictionOf } from "./support.ts";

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

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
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
  assert.deepEqual(sealingOf("SEALED DOCUMENT", noRegisterWords), { ok: false, code: "no_register_words" });
  const roster = docOf(ROSTER_DOCS.documents.roster_committee as never);
  assert.equal(detectStaffRoster(roster, ROSTER_FIRST).match, true);
  assert.deepEqual(detectStaffRoster(roster, NONE), { match: false, code: "no_language", lines: 0 });
});

const LACKING = (code: string) => ({ ok: false, code });
const CL_P2 = {
  text: fixtureText("court/courtlistener-4214664-p2.html"),
  locator: "https://www.courtlistener.com/docket/4214664/x/?page=2",
};
const PAGES: Record<RegisterKind, RegisterPage> = {
  ecourt_roa: { text: fixtureText("court/ecourt-roa-FICTIONAL.html"), locator: ROA_AT, memberCapture: true },
  cpuc_proceeding: { text: fixtureText("court/cpuc-A2106021-card.html"), locator: CARD_AT },
  courtlistener_docket: CL_P2,
};
/** The first profile without the register words of one use (for one system, or every one). */
const withoutUse = (use: string, system?: string) =>
  firstChanged((p) => {
    p.vocabulary.register_words = p.vocabulary.register_words.filter(
      (e: any) => !(e.use === use && (system === undefined || e.system === system)),
    );
  });
const withoutLanguage = firstChanged((p) => {
  delete p.language;
  delete p.language_words;
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a register reader lacking one use of its words, or its language, reads nothing and says why, at detection and reading", () => {
  // Each system's page is read under the first profile.
  for (const [kind, p] of Object.entries(PAGES) as [RegisterKind, RegisterPage][]) {
    assert.equal(detectRegister(kind, p, FIRST).match, true, kind);
    read(kind, p, FIRST);
  }
  // One use the system's reader reads, lacking: the heading of the register, a card's staff label, a page's own word.
  const lacks: [RegisterKind, string][] = [
    ["ecourt_roa", "register_heading"],
    ["ecourt_roa", "page_of"],
    ["cpuc_proceeding", "field_staff"],
    ["cpuc_proceeding", "field_status"],
    ["courtlistener_docket", "page"],
    ["courtlistener_docket", "field_filed"],
  ];
  for (const [kind, use] of lacks) {
    const j = withoutUse(use, kind);
    assert.deepEqual(detectRegister(kind, PAGES[kind], j), { match: false, code: "no_register_words" }, use);
    assert.deepEqual(readRegister(kind, PAGES[kind], j), LACKING("no_register_words"), use);
  }
  // A sealing use lacking: every system reads a row's sealing, and sealingOf refuses.
  for (const use of ["sealed", "under_seal", "unsealed", "seal_request", "granted"]) {
    const j = withoutUse(use);
    for (const kind of Object.keys(PAGES) as RegisterKind[])
      assert.deepEqual(readRegister(kind, PAGES[kind], j), LACKING("no_register_words"), `${kind} ${use}`);
    assert.deepEqual(sealingOf("SEALED DOCUMENT", j), LACKING("no_register_words"), use);
  }
  // A system whose reader reads a price's currency sign needs the language; one that reads none does not.
  for (const kind of ["ecourt_roa", "courtlistener_docket"] as const) {
    assert.deepEqual(detectRegister(kind, PAGES[kind], withoutLanguage), { match: false, code: "no_language" }, kind);
    assert.deepEqual(readRegister(kind, PAGES[kind], withoutLanguage), LACKING("no_language"), kind);
  }
  assert.equal(read("cpuc_proceeding", PAGES.cpuc_proceeding, withoutLanguage).proceeding.statusAsWritten, "CLOSED");
});

/** The first roster view naming a language whose shared list is not held, and naming none. */
const UNHELD = jurisdictionOf({ ...(ROSTER_FIRST.view as object), language: { value: "fr", basis: "TEST" } });
const UNNAMED = jurisdictionOf({ ...(ROSTER_FIRST.view as object), language: undefined });

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a roster, chart, roster table or directory without its language's words, none named or one not held, reads nothing", () => {
  const roster = docOf(ROSTER_DOCS.documents.roster_committee as never);
  const chart = docOf(ROSTER_DOCS.documents.chart_opd as never);
  assert.equal(detectOrgChart(chart, ROSTER_FIRST).match, true);
  assert.ok(!("ok" in readStaffRoster(roster, ROSTER_FIRST)));
  assert.ok(!("ok" in readOrgChart(chart, ROSTER_FIRST)));
  const table = { header: ["Name", "Title"], rows: [["Jane Doe", "Director"]] };
  const entries = [{ key: "jdoe@example.org", line: "Jane Doe, Director, 510-555-0100" }];
  assert.equal((readRosterTable(table, ROSTER_FIRST) as { ok: boolean }).ok, true);
  assert.ok(Array.isArray(directoryPersonRefs(entries, ROSTER_FIRST)));
  for (const j of [NONE, UNNAMED, UNHELD]) {
    assert.deepEqual(detectStaffRoster(roster, j), { match: false, code: "no_language", lines: 0 });
    assert.deepEqual(detectOrgChart(chart, j), { match: false, code: "no_language", lines: 0 });
    assert.deepEqual(readStaffRoster(roster, j), LACKING("no_language"));
    assert.deepEqual(readOrgChart(chart, j), LACKING("no_language"));
    assert.deepEqual(directoryPersonRefs(entries, j), LACKING("no_language"));
  }
  // A roster table is read only once its header names a roster column, by the jurisdiction's own header words.
  for (const j of [UNNAMED, UNHELD]) assert.deepEqual(readRosterTable(table, j), LACKING("no_language"));
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a financial document without its language's words or its financial words reads nothing and says why", () => {
  const doc = docFor(pdfFixture("a24").supplied);
  const tables = (j: Jurisdiction): FinancialReading => {
    const r = readFinancialTables("financial_report", doc, j);
    assert.ok(!("ok" in r), JSON.stringify(r));
    return r as FinancialReading;
  };
  assert.equal(detectFinancialDocument("financial_report", doc, FIRST).match, true);
  const first = tables(FIRST);
  assert.ok(first.tables.some((t) => t.scale !== null));
  const unheld = firstChanged((p) => {
    p.language = { value: "fr", basis: "NOT_YET_REREAD" };
    delete p.language_words;
  });
  for (const j of [withoutLanguage, unheld]) {
    assert.deepEqual(detectFinancialDocument("financial_report", doc, j), { match: false, code: "no_language" });
    assert.deepEqual(readFinancialTables("financial_report", doc, j), LACKING("no_language"));
  }
  const noCaption = firstChanged((p) => {
    delete p.vocabulary.financial_words;
  });
  assert.deepEqual(detectFinancialDocument("financial_report", doc, noCaption), {
    match: false,
    code: "no_financial_words",
  });
  assert.deepEqual(readFinancialTables("financial_report", doc, noCaption), LACKING("no_financial_words"));
  // The reader follows the jurisdiction's caption words: other words, which the document does not print, title fewer
  // tables.
  const otherCaption = firstChanged((p) => {
    p.vocabulary.financial_words = [
      { use: "caption", pattern: { re: "annex\\s+[A-Z0-9][\\w.-]*", flags: "i" }, basis: "NOT_YET_REREAD" },
    ];
  });
  const titled = (r: FinancialReading) => r.tables.filter((t) => t.title !== null).length;
  assert.ok(titled(tables(otherCaption)) < titled(first));
});
