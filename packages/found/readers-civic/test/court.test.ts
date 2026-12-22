// The register readers through the contract, over the captured registers of ./fixtures/court (provenance in its
// README) and over edits of them a register really makes. Jurisdictions are the held profiles combined; a test may only
// remove facts from one, to show what a reader answers without them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { recognize } from "@civicsmith/found-id-spaces";
import {
  compareRegisters,
  detectRegister,
  type Jurisdiction,
  MAX_REGISTER_BYTES,
  type RegisterDetection,
  type RegisterKind,
  type RegisterPage,
  type RegisterReading,
  readRegister,
  sealingOf,
} from "../contract.ts";
import { fixtureText, heldJurisdiction, untouched } from "./support.ts";

const FIRST = heldJurisdiction("oakland-alameda");
const TEST = heldJurisdiction("test-port-ellery");
const KINDS: RegisterKind[] = ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"];
// A held profile's jurisdiction with its systems under the register kinds, or its proceeding space, removed.
function without(j: Jurisdiction, what: "systems" | "forms"): Jurisdiction {
  const v = structuredClone(j.view) as unknown as Record<string, unknown>;
  if (what === "systems")
    v.systems = (v.systems as { origin: string }[]).filter((s) => !KINDS.includes(s.origin as RegisterKind));
  else {
    v.spaces = { ...(v.spaces as object) };
    delete (v.spaces as Record<string, unknown>).proceeding;
  }
  return { view: v as unknown as Jurisdiction["view"], conflicts: j.conflicts };
}

const fx = (n: string) => fixtureText(`court/${n}`);
const P2 = fx("courtlistener-4214664-p2.html");
const P4 = fx("courtlistener-4214664-p4.html");
const CARD = fx("cpuc-A2106021-card.html");
const DOCS = fx("cpuc-A2106021-documents-p1.html");
const ROA = fx("ecourt-roa-FICTIONAL.html");

const L = {
  first: {
    courtlistener: (p: number) =>
      `https://www.courtlistener.com/docket/4214664/national-veterans-legal-services-program-v-united-states/?page=${p}`,
    card: "https://apps.cpuc.ca.gov/apex/f?p=401:56:0::NO:RP,57,RIR:P5_PROCEEDING_SELECT:A2106021",
    documents: "https://apps.cpuc.ca.gov/apex/f?p=401:57:0::NO:RP,57,RIR:P5_PROCEEDING_SELECT:A2106021",
    ecourt: "https://eportal.alameda.courts.ca.gov/?q=node/410&case=24CV000123",
  },
  test: {
    courtlistener: (p: number) => `https://dockets.registry.example/case/${p}`,
    card: "https://board.marlow-county.example/proceeding/UB-2021-06/card",
    documents: "https://board.marlow-county.example/proceeding/UB-2021-06/documents",
    ecourt: "https://court.marlow-county.example/case/MC-24-0123",
  },
};
const page = (text: string, o: Partial<RegisterPage> = {}): RegisterPage => ({ text, ...o });
const read = (kind: RegisterKind, p: RegisterPage, j = FIRST): RegisterReading => {
  const r = readRegister(kind, p, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as RegisterReading;
};
const cl = (html: string, o: Partial<RegisterPage> = {}) =>
  read("courtlistener_docket", page(html, { locator: L.first.courtlistener(4), ...o }));
const cp = (html: string, o: Partial<RegisterPage> = {}) =>
  read("cpuc_proceeding", page(html, { locator: L.first.documents, ...o }));
const ec = (html: string, o: Partial<RegisterPage> = {}) =>
  read("ecourt_roa", page(html, { locator: L.first.ecourt, memberCapture: true, ...o }));
const verdict = (d: RegisterDetection) => (d.match ? d.confidence : d.code);

// Every register row in the page's own markup, counted apart from the reader.
const clRowIds = (html: string) =>
  [...html.matchAll(/<div\b[^>]*\bid="((?:minute-)?entry-([0-9]+))"/g)].map((m) => m[1] ?? "");

// canon:xpkmpa — Register, of a proceeding
test("each kind matches its own captured page certain only at an address the jurisdiction names under the kind, in either profile", () => {
  for (const [j, l] of [
    [FIRST, L.first],
    [TEST, L.test],
  ] as const) {
    for (const [kind, text, locator, member] of [
      ["courtlistener_docket", P2, l.courtlistener(2)],
      ["courtlistener_docket", P4, l.courtlistener(4)],
      ["cpuc_proceeding", CARD, l.card],
      ["cpuc_proceeding", DOCS, l.documents],
      ["ecourt_roa", ROA, l.ecourt, true],
    ] as const) {
      const d = detectRegister(kind, page(text, { locator, memberCapture: member === true }), j);
      assert.equal(verdict(d), "certain", kind);
      assert.equal(d.match && d.confidence === "certain" && d.system, kind);
    }
  }
});

// canon:xpkmpa — Register, of a proceeding
test("the same page at an address no profile names under the kind is only likely, with why; the address is the jurisdiction's, never code's", () => {
  for (const [kind, text, locator, member] of [
    ["courtlistener_docket", P2, L.first.courtlistener(2)],
    ["cpuc_proceeding", DOCS, L.first.documents],
    ["ecourt_roa", ROA, L.first.ecourt, true],
  ] as const) {
    const d = detectRegister(kind, page(text, { locator, memberCapture: member === true }), TEST);
    assert.deepEqual(d, { match: true, confidence: "likely", why: "host_unknown" }, kind);
    const bare = detectRegister(
      kind,
      page(text, { locator, memberCapture: member === true }),
      without(FIRST, "systems"),
    );
    assert.equal(bare.match && bare.confidence, "likely");
    assert.deepEqual(detectRegister(kind, page(text, { memberCapture: member === true }), FIRST), {
      match: true,
      confidence: "likely",
      why: "no_address",
    });
  }
  assert.deepEqual(detectRegister("courtlistener_docket", page(P2, { locator: L.first.documents }), FIRST), {
    match: true,
    confidence: "likely",
    why: "address_other_system",
  });
});

// canon:xpkmpa — Register, of a proceeding
test("a page of the right address without the register's structure is not matched, with which kind of page it is", () => {
  const no = (kind: RegisterKind, file: string, code: string, o: Partial<RegisterPage> = {}) =>
    assert.equal(verdict(detectRegister(kind, page(fx(file), o), FIRST)), code, file);
  no("courtlistener_docket", "courtlistener-sign-in.html", "sign_in_page", { locator: L.first.courtlistener(1) });
  no("courtlistener_docket", "courtlistener-404.html", "error_page", { locator: L.first.courtlistener(1) });
  no("cpuc_proceeding", "cpuc-search.html", "search_page", { locator: L.first.card });
  no("ecourt_roa", "ecourt-login.html", "sign_in_page", { locator: L.first.ecourt, memberCapture: true });
  no("ecourt_roa", "ecourt-search.html", "search_page", { locator: L.first.ecourt, memberCapture: true });
  for (const [kind, text] of [
    ["courtlistener_docket", DOCS],
    ["courtlistener_docket", ROA],
    ["cpuc_proceeding", P2],
    ["cpuc_proceeding", ROA],
    ["ecourt_roa", P2],
    ["ecourt_roa", CARD],
  ] as const)
    assert.equal(
      detectRegister(kind, page(text, { locator: L.first.ecourt, memberCapture: true }), FIRST).match,
      false,
      kind,
    );
  for (const kind of KINDS)
    assert.equal(verdict(detectRegister(kind, page("", { memberCapture: true }), FIRST)), "not_register");
});

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
test("an eCourt register matches only a member's own capture; any other is refused, and nothing is read from it", () => {
  for (const memberCapture of [undefined, false]) {
    const o = memberCapture === undefined ? {} : { memberCapture };
    assert.equal(
      verdict(detectRegister("ecourt_roa", page(ROA, { locator: L.first.ecourt, ...o }), FIRST)),
      "not_member_capture",
    );
    const r = read("ecourt_roa", page(ROA, { locator: L.first.ecourt, ...o }));
    assert.deepEqual([r.rows, r.parties, r.failed], [[], [], "not_member_capture"]);
  }
  assert.equal(
    verdict(detectRegister("ecourt_roa", page(ROA, { locator: L.first.ecourt, memberCapture: true }), FIRST)),
    "certain",
  );
});

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
test("the proceeding as each page states it, its number recognized in the proceeding space or null with why", () => {
  const c = cl(P2, { locator: L.first.courtlistener(2) });
  const p = c.proceeding;
  assert.deepEqual(
    [p.numberAsWritten, p.caption, p.forumAsWritten, p.kindAsWritten, p.filed, p.statusAsWritten],
    [
      "1:16-cv-00745",
      "NATIONAL VETERANS LEGAL SERVICES PROGRAM v. United States",
      "District Court, District of Columbia",
      "Other Statutory Actions",
      "April 21, 2016",
      null,
    ],
  );
  const card = cp(CARD, { locator: L.first.card });
  assert.equal(card.proceeding.numberAsWritten, "A2106021");
  assert.match(
    card.proceeding.caption ?? "",
    /^Application of Pacific Gas and Electric Company for Authority, Among Other Things, to Increase Rates/,
  );
  assert.deepEqual(
    [
      card.proceeding.statusAsWritten,
      card.proceeding.kindAsWritten,
      card.proceeding.filed,
      card.proceeding.forumAsWritten,
    ],
    ["CLOSED", "Ratesetting", "June 30, 2021", null],
  );
  assert.equal(card.register, false);
  const docs = cp(DOCS);
  assert.deepEqual([docs.proceeding.numberAsWritten, docs.proceeding.caption], ["A2106021", null]);
  const e = ec(ROA);
  assert.deepEqual(
    [e.proceeding.numberAsWritten, e.proceeding.statusAsWritten, e.proceeding.caption],
    ["24CV000123", "Active", "Harbour Residents Association vs. Port Ellery Harbour Commission"],
  );
  for (const r of [c, card, docs, e]) {
    assert.deepEqual(r.proceeding.number, recognize(FIRST, "proceeding", r.proceeding.numberAsWritten ?? ""));
    assert.equal(r.proceeding.number?.space, "proceeding", r.kind);
    assert.equal(r.proceeding.numberWhy, null);
  }
  assert.equal(c.proceeding.number?.normal, "1:16-cv-00745");
  assert.equal(card.proceeding.number?.normal, "A2106021");
  for (const [kind, text, member] of [
    ["courtlistener_docket", P2],
    ["cpuc_proceeding", CARD],
    ["ecourt_roa", ROA, true],
  ] as const) {
    const r = read(kind, page(text, { locator: L.test.card, memberCapture: member === true }), TEST);
    assert.deepEqual([r.proceeding.number, r.proceeding.numberWhy], [null, "form_unknown"], kind);
  }
  const gone = read("courtlistener_docket", page(P2), without(FIRST, "forms"));
  assert.deepEqual([gone.proceeding.number, gone.proceeding.numberWhy], [null, "form_unknown"]);
  const mc = read(
    "ecourt_roa",
    page(ROA.replace("24CV000123", "MC-24-0123"), { locator: L.test.ecourt, memberCapture: true }),
    TEST,
  );
  assert.deepEqual(mc.proceeding.number, recognize(TEST, "proceeding", "MC-24-0123"));
  assert.ok(mc.proceeding.number);
  const unnumbered = ec(ROA.replace(/<dt>Case Number:<\/dt><dd>[^<]*<\/dd>/, ""));
  assert.deepEqual([unnumbered.proceeding.number, unnumbered.proceeding.numberWhy], [null, "not_stated"]);
});

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
test("parties are each name the page states, with its role only as written, never mapped", () => {
  assert.deepEqual(
    cl(P2).parties.map(({ name, roleAsWritten }) => ({ name, roleAsWritten })),
    [{ name: "Paul L. Friedman", roleAsWritten: "Assigned To" }],
  );
  const card = cp(CARD);
  assert.deepEqual(
    card.parties.map(({ name, roleAsWritten, assignedAsWritten }) => ({ name, roleAsWritten, assignedAsWritten })),
    [
      { name: "Pacific Gas and Electric Company", roleAsWritten: "Filed By", assignedAsWritten: undefined },
      { name: "John Larsen", roleAsWritten: "ALJ", assignedAsWritten: "Feb 15, 2022" },
      { name: "Justin Regnier", roleAsWritten: "ALJ", assignedAsWritten: "Jan 23, 2024" },
      { name: "John Reynolds", roleAsWritten: "COMMISSIONER", assignedAsWritten: "Feb 15, 2022" },
    ],
  );
  assert.deepEqual(
    ec(ROA).parties.map(({ name, roleAsWritten }) => [name, roleAsWritten]),
    [
      ["Harbour Residents Association", "Petitioner"],
      ["Port Ellery Harbour Commission", "Respondent"],
      ["Quay Example", "Judicial Officer"],
    ],
  );
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("every CourtListener row is read in page order with its date and text as written, each document link labelled, fee links marked, none followed", () => {
  for (const [html, n] of [
    [P2, 2],
    [P4, 4],
  ] as const) {
    const r = cl(html, { locator: L.first.courtlistener(n) });
    const ids = clRowIds(html);
    assert.equal(r.rows.length, ids.length, `page ${n}: every row`);
    assert.deepEqual(
      r.rows.filter((x) => x.entryId).map((x) => `entry-${x.entryId}`),
      ids.filter((x) => !x.startsWith("minute")),
    );
    for (const row of r.rows) {
      assert.match(row.date ?? "", /^[A-Z][a-z]{2} [0-9]{1,2}, [0-9]{4}$/);
      assert.ok(row.text || row.documents.length);
      assert.deepEqual([row.filer, row.kindAsWritten], [null, null]);
      for (const l of row.links) {
        assert.ok(l.label && l.href);
        const priced = [...l.label.matchAll(/\$([0-9.]+)/g)].some((m) => Number(m[1]) > 0);
        assert.equal(l.fee, /^Buy on PACER/.test(l.label) || priced, l.label);
      }
    }
  }
  const e73 = cl(P2).rows.find((x) => x.entryId === "73");
  assert.ok(e73);
  assert.equal(e73.date, "Nov 17, 2017");
  assert.equal(
    e73.text,
    "Cross MOTION for Summary Judgment by UNITED STATES OF AMERICA (Attachments: # 1 Memorandum in Support, # 2 Declaration Decl. of W. Skidgel, # 3 Statement of Facts, # 4 Text of Proposed Order)(Field, Brian) (Entered: 11/17/2017)",
  );
  assert.deepEqual(
    e73.links.filter((l) => l.document === "Main Document").map((l) => [l.label, l.fee]),
    [
      ["Main Document", false],
      ["Download PDF", false],
      ["From Internet Archive", false],
      ["Buy on PACER ($0.10)", true],
    ],
  );
  assert.equal(e73.links.find((l) => l.fee)?.href, "https://ecf.dcd.uscourts.gov/doc1/04506311432?caseid=178502");
  assert.deepEqual(
    [...new Set(e73.links.map((l) => l.document))],
    ["Main Document", "Attachment 1", "Attachment 2", "Attachment 3", "Attachment 4"],
  );
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("every CPUC report row is read with its date, type, filer and description as written and its document link", () => {
  const r = cp(DOCS);
  assert.equal(r.rows.length, (DOCS.match(/<td\b[^>]*headers="FILING_DATE"/g) ?? []).length);
  assert.equal(r.rows.length, 100);
  for (const row of r.rows) {
    assert.ok(row.date && row.kindAsWritten && row.filer && row.text, row.key);
    assert.equal(row.links.length, 1);
    assert.equal(row.links[0]?.label, row.kindAsWritten);
    assert.match(
      row.links[0]?.href ?? "",
      /^https:\/\/docs\.cpuc\.ca\.gov\/SearchRes\.aspx\?DocFormat=ALL&DocID=[0-9]+$/,
    );
    assert.equal(row.links[0]?.fee, false);
  }
  assert.deepEqual(
    r.rows.slice(0, 2).map(({ date, kindAsWritten, filer, text }) => ({ date, kindAsWritten, filer, text })),
    [
      {
        date: "July 27, 2026",
        kindAsWritten: "EXPARTE",
        filer: "CMMR/JOHN_REYNOLDS/CPUC",
        text: "DECISIONMAKER NOTICE OF EX PARTE COMMUNICATION.",
      },
      {
        date: "July 21, 2026",
        kindAsWritten: "COMMENTS",
        filer: "CAL ADVOCATES/CAPONE/CPUC",
        text: "COMMENTS ON PG&E COMPANY'S 2025 RISK SPENDING ACCOUNTABILITY REPORT.",
      },
    ],
  );
  const decision = r.rows.find((x) => x.date === "February 26, 2026");
  assert.equal(decision?.filer, "-", "the register's own dash, as written");
  assert.equal(decision?.text, "Decision D2602035 - Decision Closing Proceeding. Application 21-06-021 is closed.");
});

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
test("the fictional eCourt register, marked so, is read row by row, its paid document links marked", () => {
  assert.match(ROA, /FICTIONAL FIXTURE, marked as such/);
  const r = ec(ROA);
  assert.deepEqual(
    r.rows.map((x) => [x.key, x.date, x.text]),
    [
      ["03/04/2024#1", "03/04/2024", "Petition for Writ of Mandate filed by Harbour Residents Association."],
      ["03/04/2024#2", "03/04/2024", "Civil Case Cover Sheet filed by Harbour Residents Association."],
      ["03/04/2024#3", "03/04/2024", "Summons Issued."],
      ["04/11/2024#1", "04/11/2024", "Answer filed by Port Ellery Harbour Commission."],
      ["05/20/2024#1", "05/20/2024", "Motion to File Under Seal filed by Port Ellery Harbour Commission."],
      [
        "06/14/2024#1",
        "06/14/2024",
        "Order granting Motion to File Under Seal. Exhibit B lodged conditionally under seal.",
      ],
      ["06/14/2024#2", "06/14/2024", "Minute Order: Hearing on Motion held; matter taken under submission."],
      ["09/02/2024#1", "09/02/2024", "Exhibit B unsealed by order of the court."],
    ],
  );
  assert.deepEqual(
    r.rows[0]?.links.map((l) => [l.label, l.fee]),
    [
      ["Purchase ($1.00 per page)", true],
      ["Preview", false],
    ],
  );
  for (const row of r.rows) assert.equal(row.entryId, null);
});

test("keys per register, and the key basis saying how; an entry id only where CourtListener assigns an entry number", () => {
  const c = cl(P2);
  assert.equal(c.keyBasis, "entry_number");
  const numbered = c.rows.filter((x) => x.entryId);
  const minute = c.rows.filter((x) => !x.entryId);
  assert.deepEqual([numbered.length, minute.length], [51, 49]);
  for (const x of numbered) assert.equal(x.key, `entry:${x.entryId}`);
  for (const x of minute) assert.ok(x.key.startsWith(`minute:${x.date}|`), x.key);
  const noText = minute.find((x) => x.date === "Dec 6, 2017");
  assert.deepEqual([noText?.text, noText?.key], [null, "minute:Dec 6, 2017|Memorandum in opposition to motion"]);
  for (const r of [c, cp(DOCS), ec(ROA)]) assert.equal(new Set(r.rows.map((x) => x.key)).size, r.rows.length, r.kind);
  const docs = cp(DOCS);
  assert.equal(docs.keyBasis, "composite");
  for (const x of docs.rows)
    assert.equal(x.key, [x.date, x.kindAsWritten, x.filer, x.text, x.links[0]?.href].join("|"));
  assert.equal(ec(ROA).keyBasis, "date_order");
  const t = cp(DOCS.replace(/(<tr >[\s\S]*?<\/tr>)/, "$1$1"));
  assert.equal(t.rows.length, 101);
  assert.equal(t.rows[1]?.key, `${t.rows[0]?.key}#2`);
});

test("every eCourt reading is provisional; the other two kinds' are not", () => {
  assert.equal(ec(ROA).provisional, true);
  assert.equal(read("ecourt_roa", page(ROA)).provisional, true);
  for (const r of [cl(P2), cl(P4), cp(CARD), cp(DOCS)]) assert.equal(r.provisional, false);
});

test("the page as the register's pagination states it; complete only when the reading holds every row the register has", () => {
  const p2 = cl(P2);
  assert.deepEqual(
    [p2.page, p2.complete, p2.incomplete],
    [{ n: 2, of: 4, mayContinue: true }, false, "page_of_several"],
  );
  const p4 = cl(P4);
  assert.deepEqual([p4.page, p4.complete], [{ n: 4, of: 4, mayContinue: false }, false]);
  const one = cl(onePage(P4));
  assert.deepEqual([one.page, one.complete, one.incomplete], [{ n: 1, of: 1, mayContinue: false }, true, null]);
  const docs = cp(DOCS);
  assert.deepEqual(
    [docs.page, docs.complete, docs.incomplete],
    [{ n: 1, of: 6, mayContinue: true }, false, "rows_short"],
  );
  const all = cp(DOCS.replace(/1 -\s+100 of\s+590/, "1 - 100 of 100"));
  assert.deepEqual([all.page, all.complete], [{ n: 1, of: 1, mayContinue: false }, true]);
  const e = ec(ROA);
  assert.deepEqual([e.page, e.complete], [{ n: 1, of: 1, mayContinue: false }, true]);
  const unstated = ec(ROA.replace(/<div class="pager">[^<]*<\/div>/, ""));
  assert.deepEqual([unstated.complete, unstated.incomplete], [false, "no_pagination"]);
  assert.deepEqual([cp(CARD).complete, cp(CARD).incomplete], [false, "no_report"]);
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("sealing is what a row's text states, sealed, unsealed or neither, never a finding", () => {
  assert.deepEqual(
    cl(P2)
      .rows.filter((x) => x.sealing)
      .map((x) => [x.entryId ?? x.date, x.sealing]),
    [
      ["Jan 7, 2021", "unsealed"],
      ["117", "sealed"],
      ["Sep 8, 2021", "unsealed"],
    ],
  );
  assert.deepEqual(
    cl(P4).rows.filter((x) => x.sealing),
    [],
  );
  assert.deepEqual(
    ec(ROA).rows.map((x) => x.sealing),
    [null, null, null, null, null, "sealed", null, "unsealed"],
  );
  assert.deepEqual(
    [
      "Motion for leave to file under seal",
      "Leave to file under seal granted",
      "SEALED DOCUMENT",
      "Exhibit unsealed",
      null,
    ].map((t) => sealingOf(t, FIRST)),
    [null, "sealed", "sealed", "unsealed", null],
  );
});

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
test("pure: the same inputs give the same reading, with the clock and the network untouched, and the caller's time carried", () => {
  untouched(() => {
    for (const [kind, text, member] of [
      ["courtlistener_docket", P2],
      ["cpuc_proceeding", DOCS],
      ["cpuc_proceeding", CARD],
      ["ecourt_roa", ROA, true],
    ] as const) {
      const p = page(text, { locator: L.first.documents, memberCapture: member === true });
      assert.deepEqual(readRegister(kind, p, FIRST), readRegister(kind, { ...p }, FIRST));
      assert.deepEqual(detectRegister(kind, p, FIRST), detectRegister(kind, { ...p }, FIRST));
    }
  });
  assert.equal(cl(P4, { at: "2026-10-05T22:05:00Z" }).at, "2026-10-05T22:05:00Z");
  assert.equal(cl(P4).at, null);
});

test("a position is only what the caller's locator answers for where a part was read, never composed", () => {
  const seen: number[] = [];
  const r = cl(P4, {
    locate: (o) => {
      seen.push(o);
      return o < 50000 ? { kind: "doc-para", ref: "¶1" } : null;
    },
  });
  assert.ok(seen.length > r.rows.length);
  for (const x of r.rows) assert.ok(x.source === null || x.source.ref === "¶1");
  assert.ok(cl(P4).rows.every((x) => x.source === null));
});

test("a page over the docket-read limit, measured in UTF-8 bytes, is refused with the limit's code", () => {
  const big = page("x".repeat(MAX_REGISTER_BYTES + 1));
  const d = detectRegister("cpuc_proceeding", big, FIRST);
  assert.equal(!d.match && d.code, "over_limit");
  const r = readRegister("cpuc_proceeding", big, FIRST);
  assert.equal("key" in r && r.key, "limit.monitoring.docket_read_bytes");
  // Half as many characters, each two bytes: over the byte limit, and stated in bytes.
  const wide = page("é".repeat(MAX_REGISTER_BYTES / 2 + 1));
  assert.deepEqual(readRegister("courtlistener_docket", wide, FIRST), {
    ok: false,
    code: "over_limit",
    key: "limit.monitoring.docket_read_bytes",
    limit: MAX_REGISTER_BYTES,
    size: MAX_REGISTER_BYTES + 2,
  });
  assert.ok(!("ok" in readRegister("courtlistener_docket", page("é".repeat(MAX_REGISTER_BYTES / 2)), FIRST)));
});

test("a missing page is read as no register, never an exception", () => {
  for (const kind of KINDS) {
    for (const p of [null, undefined, "text"] as unknown as RegisterPage[]) {
      const r = read(kind, p);
      assert.ok(r.failed !== null, kind);
      assert.equal(r.rows.length, 0);
      assert.deepEqual(detectRegister(kind, p, FIRST), { match: false, code: "not_register" });
    }
  }
});

test("a page that holds neither a card nor a report, or a member's capture with no register table, fails with its code", () => {
  assert.equal(cp("<html><body><p>Nothing here.</p></body></html>").failed, "no_card_or_report");
  const noTable = ROA.replace(/Register\s+of\s+Actions/g, "Docket Summary");
  assert.notEqual(noTable, ROA);
  assert.equal(ec(noTable).failed, "no_register_table");
});

// Each hostile page is 2 MiB of tags that never balance or close. Read in time proportional to the page, each takes
// a fraction of a second; read by rescanning the rest of the page for each tag, as before, each took hours. The
// timeout is the guard, set far above the first and far below the second, so no load on the machine decides it.
test("markup whose tags never balance or close is read in one pass, not by rescanning the page for each tag", {
  timeout: 120000,
}, () => {
  const size = 2 * 1024 * 1024;
  const fill = (unit: string, head = "") => head + unit.repeat(Math.floor((size - head.length) / unit.length));
  const docket = '<h1 data-type="search.Docket"><span class="select-all">X v. Y</span></h1>';
  const hostile: [RegisterKind, string][] = [
    ["courtlistener_docket", fill('<div id="entry-1">', docket)],
    ["courtlistener_docket", fill('<span class="meta-data-header">L', docket)],
    ["courtlistener_docket", fill('<a href="x">', `${docket}<div id="entry-1"><div>1</div><div>d</div><div>`)],
    ["courtlistener_docket", fill('<div id="entry-1" a="', docket)],
    ["courtlistener_docket", fill("<script>", docket)],
    ["courtlistener_docket", fill("<h2>", docket)],
    ["cpuc_proceeding", fill('<label for="P1_X">L')],
    ["cpuc_proceeding", fill("<h1>")],
    ["cpuc_proceeding", fill('<table class="a-IRR-table"><tr><td headers="FILING_DATE">')],
    ["ecourt_roa", fill("<dt>a</dt>")],
    ["ecourt_roa", fill("<tr><th>a</th><td>b")],
    ["ecourt_roa", fill("<h2>Register of Actions</h2><table><tr><td>")],
    ["ecourt_roa", fill("<h1<title<")],
  ];
  for (const [kind, html] of hostile) {
    const r = read(kind, page(html, { memberCapture: true }));
    assert.equal(r.kind, kind);
    detectRegister(kind, page(html, { memberCapture: true }), FIRST);
  }
});

// ---- comparing two readings ----

const onePage = (html: string) =>
  html.replace(/\(Page\s+4\s+of\s+4\)/, "(Page 1 of 1)").replace(/Page<\/span>\s*4 of 4/, "Page</span> 1 of 1");
function clRow(html: string, id: string) {
  const open = html.lastIndexOf("<div", html.indexOf(`id="${id}"`));
  let depth = 0;
  const re = /<(\/?)div\b[^>]*>/g;
  re.lastIndex = open;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { open, end: m.index + m[0].length, text: html.slice(open, m.index + m[0].length) };
  }
  throw new Error("unbalanced");
}
const cpucRows = (html: string) => html.match(/<tr >[\s\S]*?<\/tr>/g) ?? [];
const ok = (r: ReturnType<typeof compareRegisters>) => {
  assert.ok(r.ok, JSON.stringify(r));
  return r;
};
const kinds = (r: ReturnType<typeof compareRegisters>) => ok(r).changes.map((c) => c.change);

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("two readings differing only in page order, white space and text-free markup give nothing", () => {
  const respaced = P4.replace(/<p>([^<]{20,}?) /g, '<p>$1 <span class="x"></span>\n   ').replace(/\n/g, "\n\n");
  const r = ok(compareRegisters(cl(P4), cl(respaced)));
  assert.deepEqual([r.changes, r.unchanged, r.rows], [[], 27, 27]);
  const rows = cpucRows(DOCS);
  assert.deepEqual(
    ok(compareRegisters(cp(DOCS), cp(DOCS.replace(rows.join(""), [...rows].reverse().join(""))))).changes,
    [],
  );
  assert.deepEqual(
    ok(compareRegisters(cl(P4), cl(P4.replace("Aug. 8, 2026, 12:38 p.m.", "Oct. 5, 2026, 9:01 a.m.")))).changes,
    [],
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a row added is item_added, naming the row", () => {
  const last = clRow(P4, "entry-178");
  const added = last.text
    .replace(/entry-178/g, "entry-179")
    .replace(/<p>178<\/p>/, "<p>179</p>")
    .replace(/<p>([^<]*)<\/p>(\s*<\/div>\s*<div class="col-xs-8)/, "<p>Jul 1, 2026</p>$2");
  const r = ok(compareRegisters(cl(P4), cl(P4.slice(0, last.end) + added + P4.slice(last.end))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.key]),
    [["item_added", "entry:179"]],
  );
  assert.deepEqual(r.changes[0]?.now, {
    entryId: "179",
    date: "Jul 1, 2026",
    text: cl(P4).rows.find((x) => x.entryId === "178")?.text ?? null,
  });
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a row gone is delisted only when both readings hold the whole register, possibly delisted otherwise", () => {
  const row = clRow(P4, "entry-170");
  const gone = P4.slice(0, row.open) + P4.slice(row.end);
  assert.deepEqual(
    ok(compareRegisters(cl(P4), cl(gone))).changes.map((c) => [c.change, c.key]),
    [["possibly_delisted", "entry:170"]],
  );
  assert.deepEqual(kinds(compareRegisters(cl(onePage(P4)), cl(onePage(gone)))), ["delisted"]);
  assert.deepEqual(kinds(compareRegisters(cl(onePage(P4)), cl(gone))), ["possibly_delisted"]);
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("a held row whose date, text, links or sealing changed gives outcome_changed naming the row and the field", () => {
  const row = clRow(P4, "entry-170");
  const edit = (f: (t: string) => string) => P4.slice(0, row.open) + f(row.text) + P4.slice(row.end);
  let r = ok(
    compareRegisters(cl(P4), cl(edit((t) => t.replace(/(<div class="col-xs-8 col-lg-7">\s*<p>)/, "$1CORRECTED: ")))),
  );
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.key, c.field]),
    [["outcome_changed", "entry:170", "text"]],
  );
  assert.match(String(r.changes[0]?.now), /^CORRECTED: /);
  const date170 = cl(P4).rows.find((x) => x.entryId === "170")?.date ?? "";
  r = ok(compareRegisters(cl(P4), cl(edit((t) => t.replace(date170, "Jan 1, 2030")))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.field, c.now]),
    [["outcome_changed", "date", "Jan 1, 2030"]],
  );
  const linked = cl(P4).rows.find((x) => x.links.length && x.entryId);
  assert.ok(linked);
  const lrow = clRow(P4, `entry-${linked.entryId}`);
  const href = linked.links[1]?.href ?? "";
  r = ok(compareRegisters(cl(P4), cl(P4.slice(0, lrow.open) + lrow.text.split(href).join("#") + P4.slice(lrow.end))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.key, c.field]),
    [["outcome_changed", `entry:${linked.entryId}`, "links"]],
  );
  const has = (v: unknown) => (v as { href: string }[]).some((l) => l.href === href);
  assert.ok(has(r.changes[0]?.was) && !has(r.changes[0]?.now));
  r = ok(
    compareRegisters(
      cl(P4),
      cl(edit((t) => t.replace(/(<div class="col-xs-8 col-lg-7">\s*<p>)/, "$1SEALED DOCUMENT. "))),
    ),
  );
  assert.deepEqual(r.changes.map((c) => c.field).sort(), ["sealing", "text"]);
  assert.equal(r.changes.find((c) => c.field === "sealing")?.now, "sealed");
  const rows = cpucRows(DOCS);
  const target = rows[3] ?? "";
  r = ok(
    compareRegisters(
      cp(DOCS),
      cp(
        DOCS.replace(
          target,
          target.replace("Small Business Utility Advocates", "Small Business Utility Advocates (SBUA)"),
        ),
      ),
    ),
  );
  assert.ok(r.changes.every((c) => c.change === "possibly_delisted" || c.change === "item_added"));
  r = ok(compareRegisters(ec(ROA), ec(ROA.replace("Summons Issued.", "Summons Issued as to all respondents."))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.key, c.field]),
    [["outcome_changed", "03/04/2024#3", "text"]],
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("the proceeding's status gives status_changed; its caption or a party gives item_changed", () => {
  const card = (h: string) => cp(h, { locator: L.first.card });
  let r = ok(compareRegisters(card(CARD), card(CARD.replace(">CLOSED<", ">OPEN<"))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.field, c.was, c.now]),
    [["status_changed", "statusAsWritten", "CLOSED", "OPEN"]],
  );
  r = ok(compareRegisters(card(CARD), card(CARD.replace("(U39M)</span>", "(U39M) (amended)</span>"))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.field]),
    [["item_changed", "caption"]],
  );
  r = ok(compareRegisters(card(CARD), card(CARD.replace("ALJ: Justin Regnier (Assigned Jan 23, 2024)<br />", ""))));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.field, c.was, c.now]),
    [["item_changed", "parties", { name: "Justin Regnier", roleAsWritten: "ALJ" }, null]],
  );
  r = ok(compareRegisters(cl(P4), cl(P4.replace(/>Paul L. Friedman<\/a>/, ">Ellen S. Huvelle</a>"))));
  assert.deepEqual(r.changes.map((c) => [c.change, c.field, ((c.was ?? c.now) as { name: string }).name]).sort(), [
    ["item_changed", "parties", "Ellen S. Huvelle"],
    ["item_changed", "parties", "Paul L. Friedman"],
  ]);
  const terminated = P4.replace(
    /(<p class="bottom">\s*<span class="meta-data-header">Date Filed:)/,
    '<p class="bottom"><span class="meta-data-header">Date Terminated:</span>\n      <span class="meta-data-value">May 1, 2026</span></p>$1',
  );
  // The status is the page's own text, its label as the page writes it, never a label typed in code.
  assert.equal(
    cl(terminated.replace("Date Terminated:</span>\n      <span", "Date Terminated:</span><span")).proceeding
      .statusAsWritten,
    "Date Terminated:May 1, 2026",
  );
  r = ok(compareRegisters(cl(P4), cl(terminated)));
  assert.deepEqual(
    r.changes.map((c) => [c.change, c.now]),
    [["status_changed", "Date Terminated: May 1, 2026"]],
  );
  assert.deepEqual(kinds(compareRegisters(ec(ROA), ec(ROA.replace("<dd>Active</dd>", "<dd>Disposed</dd>")))), [
    "status_changed",
  ]);
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("under the composite key an edited key field reads as one row gone and one added, each naming the other", () => {
  const rows = cpucRows(DOCS);
  const target = rows[5] ?? "";
  const before = cp(DOCS);
  const r = ok(
    compareRegisters(
      before,
      cp(
        DOCS.replace(
          target,
          target.replace("Decision Closing Proceeding.", "Decision Closing Proceeding (corrected)."),
        ),
      ),
    ),
  );
  assert.deepEqual(r.changes.map((c) => c.change).sort(), ["item_added", "possibly_delisted"]);
  const gone = r.changes.find((c) => c.change === "possibly_delisted");
  const added = r.changes.find((c) => c.change === "item_added");
  assert.equal(gone?.counterpart, added?.key);
  assert.equal(added?.counterpart, gone?.key);
  for (const [was, now] of [
    ["February 26, 2026", "February 27, 2026"],
    [">DECISION<", ">RULING<"],
    ['headers="FILED_BY">-<', 'headers="FILED_BY">CPUC<'],
  ] as const) {
    const x = ok(compareRegisters(before, cp(DOCS.replace(target, target.replace(was, now)))));
    assert.deepEqual(x.changes.map((c) => c.change).sort(), ["item_added", "possibly_delisted"], now);
    assert.ok(
      x.changes.every((c) => c.counterpart),
      now,
    );
  }
  const other = rows[40] ?? "";
  const swapped = DOCS.replace(target, "").replace(
    other,
    other +
      other
        .replace(/DocID=[0-9]+/, "DocID=1")
        .replace(
          /<td class=" u-tL" headers="DESCRIPTION">[^<]*/,
          '<td class=" u-tL" headers="DESCRIPTION">A new unrelated filing',
        )
        .replace(/headers="FILING_DATE">[^<]*/, 'headers="FILING_DATE">August 1, 2026')
        .replace(/headers="FILED_BY">[^<]*/, 'headers="FILED_BY">Someone Else'),
  );
  const y = ok(compareRegisters(before, cp(swapped)));
  assert.deepEqual(y.changes.map((c) => c.change).sort(), ["item_added", "possibly_delisted"]);
  assert.ok(y.changes.every((c) => !c.counterpart));
});

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("no row read, or a failed reading, is refused, never a register emptied; nor are two proceedings or two kinds one register", () => {
  const emptied = DOCS.replace(cpucRows(DOCS).join(""), "");
  for (const [a, b] of [
    [cp(DOCS), cp(emptied)],
    [cp(emptied), cp(DOCS)],
    [cp(emptied), cp(emptied)],
  ] as const)
    assert.deepEqual(compareRegisters(a, b), { ok: false, code: "reading_failed" });
  assert.equal(cp(emptied).failed, "no_rows");
  const login = cl(fx("courtlistener-sign-in.html"));
  assert.equal(login.failed, "no_header");
  assert.deepEqual(compareRegisters(cl(P4), login), { ok: false, code: "reading_failed" });
  assert.deepEqual(compareRegisters(ec(ROA), ec(ROA, { memberCapture: false })), { ok: false, code: "reading_failed" });
  assert.deepEqual(compareRegisters(ec(ROA), ec(ROA.replace("24CV000123", "24CV000999"))), {
    ok: false,
    code: "readings_differ",
  });
  assert.deepEqual(compareRegisters(cl(P4), cp(DOCS)), { ok: false, code: "readings_differ" });
  const card = (h: string) => cp(h, { locator: L.first.card });
  assert.deepEqual(compareRegisters(card(CARD), card(CARD)), { ok: true, changes: [], unchanged: 0, rows: 0 });
});

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
test("comparing writes nothing into the readings and answers the same twice", () => {
  const row = clRow(P4, "entry-170");
  const before = cl(onePage(P4));
  const after = cl(onePage(P4.slice(0, row.open) + P4.slice(row.end)));
  const snapshot = JSON.stringify([before, after]);
  const r = untouched(() => compareRegisters(before, after));
  assert.equal(JSON.stringify([before, after]), snapshot);
  assert.deepEqual(compareRegisters(before, after), r);
});
