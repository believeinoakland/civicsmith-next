import assert from "node:assert/strict";
import { test } from "node:test";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import { type Jurisdiction, judgePair, recognize, spaces, systemOf } from "../contract.ts";
import {
  A,
  HARBOR,
  HARBOR_ALL,
  JUNK,
  jurisdiction,
  LAKESHORE,
  NEW_SPACES,
  SPACE_NAMES,
  UNMEASURED,
} from "./support.ts";

const H = jurisdiction(HARBOR);
const L = jurisdiction(LAKESHORE);
const HL = jurisdiction(HARBOR, LAKESHORE);
const EMPTY = jurisdiction();
const HN = jurisdiction(HARBOR_ALL);
const ofSpace = (j: Jurisdiction, sp: string) => spaces(j).find((x) => x.space === sp);
const rec = (j: Jurisdiction, sp: string, v: string | number) => recognize(j, sp as IdSpace, v);
// canon:6cfxwe — Identifier space
// canon:qpehrt — Each space carries its own check that the referent agrees
test("every space is listed in the closed order, with the view's forms, its own label or none, and its referent check", () => {
  for (const j of [H, L, HL, EMPTY, HN]) {
    const s = spaces(j);
    assert.deepEqual(
      s.map((x) => x.space),
      [...SPACE_NAMES],
    );
    for (const x of s) {
      assert.equal(x.referent, x.space === "fund" ? "name" : "reading");
      const given = (j.view["spaces"] as any)?.[x.space];
      assert.deepEqual(
        x.forms,
        (given?.forms ?? []).map((f: any) => f.form),
      );
      assert.equal(x.label, given ? given.label : null);
    }
  }
  assert.equal(ofSpace(H, "project")?.label, "project or capital improvement number");
  assert.equal(ofSpace(HL, "project")?.label, "project or capital improvement number; works number");
  assert.deepEqual(ofSpace(L, "fund")?.forms, [], "a space with no form in the view is listed with none");
  for (const sp of ["account", "object", "vendor", "proceeding", "person", "body", "office", "institution"] as const) {
    assert.deepEqual([ofSpace(H, sp)?.forms, ofSpace(H, sp)?.label], [[], null], sp);
    assert.equal(ofSpace(HN, sp)?.label, NEW_SPACES[sp].label, sp);
  }
  for (const j of JUNK)
    assert.deepEqual(
      spaces(j).map((x) => x.space),
      [...SPACE_NAMES],
      "a view of the wrong shape gives the spaces with nothing in them",
    );
});

// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
test("a space says whether the jurisdiction publishes its identifiers only where the profiles mark it, and not where they disagree", () => {
  const mark = (id: string, space: string, published: boolean) => ({
    id,
    name: id,
    covers: [id],
    test: true,
    spaces: { [space]: { label: "x", forms: [], publication: { published, basis: "TEST" } } },
  });
  for (const x of spaces(H)) assert.equal(x.published, null, `${x.space}: unmarked is unknown, never unpublished`);
  const un = jurisdiction(HARBOR, mark("test-unpub", "vendor", false));
  assert.equal(ofSpace(un, "vendor")?.published, false);
  assert.equal(ofSpace(un, "project")?.published, null);
  assert.equal(ofSpace(jurisdiction(mark("test-pub", "vendor", true)), "vendor")?.published, true);
  const agreeing = jurisdiction(mark("test-a", "vendor", false), mark("test-b", "vendor", false));
  assert.equal(ofSpace(agreeing, "vendor")?.published, false, "profiles that agree keep the mark");
  const split = jurisdiction(mark("test-a", "vendor", false), mark("test-b", "vendor", true));
  assert.equal(ofSpace(split, "vendor")?.published, null, "profiles that disagree leave it withheld");
  assert.ok(split.conflicts.some((c) => c.at === "spaces.vendor.publication"));
});

// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
test("the money, proceeding and person spaces recognize from the view's forms, and one person scheme never joins another", () => {
  const cases = [
    ["account", "acct. 41100", "acct-5", "41100"],
    ["object", "e5310", "obj-4", "E5310"],
    ["vendor", "v-000123", "V-######", "V-123"],
    ["proceeding", "rg21 123456", "court-case", "RG21-123456"],
    ["proceeding", "A.24-07-012", "commission-docket", "A.24-07-012"],
    ["person", "PID 0042", "roster-person", "PID42"],
    ["person", "filer 1234567", "filer", "FILER1234567"],
    ["person", "LIC A123456", "licence", "LICA123456"],
    ["person", "Bar No. SBN 042", "bar", "SBN42"],
  ] as const;
  for (const [sp, v, form, normal] of cases) {
    const r = rec(HN, sp, v);
    assert.deepEqual([r?.space, r?.form, r?.normal], [sp, form, normal], `${sp} ${v}`);
    assert.ok(r && !("kind" in r) && !("reach" in r), "only an enactment carries a kind and a reach");
    assert.equal(rec(H, sp, v), null, `${sp}: a view with no form for it recognizes nothing`);
  }
  assert.deepEqual(ofSpace(HN, "person")?.forms, ["roster-person", "filer", "licence", "bar"], "one form per scheme");
  const pe = (v: string, addr: string, j = HN) => ({
    recognized: rec(j, "person", v)!,
    system: systemOf(j, [addr]),
  });
  for (const [a, b] of [
    ["PID 42", "SBN 42"],
    ["PID 123456", "SBN 123456"],
  ] as const) {
    const r: any = judgePair(HN, "person", pe(a, A.legis), pe(b, A.auditor), "agrees");
    assert.deepEqual([r.verdict, r.counts], ["forms_unjoined", false], `${a} / ${b}`);
  }
  const same: any = judgePair(HN, "person", pe("PID 42", A.legis), pe("pid0042", A.auditor), "agrees");
  assert.deepEqual([same.verdict, same.counts], ["shared", true]);
  const walked = jurisdiction({
    ...HARBOR_ALL,
    crosswalks: [
      {
        space: "person",
        forms: ["roster-person", "bar"],
        pairs: [["PID42", "SBN99"]],
        source: "b".repeat(64),
        basis: "TEST",
      },
    ],
  });
  const cw: any = judgePair(walked, "person", pe("PID42", A.legis, walked), pe("SBN99", A.auditor, walked), "agrees");
  assert.equal(cw.verdict, "shared", "only a captured crosswalk joins two schemes");
});

// canon:6cfxwe — Identifier space
test("the body, office and institution spaces recognize from their own forms, and two spaces are never judged together", () => {
  const cases = [
    ["body", "Body ID 0138", "body-id", "138"],
    ["body", "138", "body-id", "138"],
    ["office", "Office Record 0042117", "office-record", "42117"],
    ["institution", "brd 0042", "board-reg", "BRD42"],
    ["institution", "SCH AB1234", "school-code", "SCH-AB1234"],
    ["institution", "sch-ab1234", "school-code", "SCH-AB1234"],
  ] as const;
  for (const [sp, v, form, normal] of cases) {
    const r = rec(HN, sp, v);
    assert.deepEqual([r?.space, r?.form, r?.normal], [sp, form, normal], `${sp} ${v}`);
    assert.equal(rec(H, sp, v), null);
  }
  const e = (sp: string, v: string, addr: string) => ({ recognized: rec(HN, sp, v)!, system: systemOf(HN, [addr]) });
  assert.deepEqual(judgePair(HN, "body", e("body", "138", A.legis), e("office", "138", A.auditor), "agrees"), {
    ok: false,
    code: "end_not_in_space",
    end: "second",
  });
  assert.deepEqual(judgePair(HN, "office", e("body", "138", A.legis), e("office", "138", A.auditor), "agrees"), {
    ok: false,
    code: "end_not_in_space",
    end: "first",
  });
  for (const sp of ["body", "office"]) {
    assert.equal(
      (judgePair(HN, sp as IdSpace, e(sp, "0138", A.legis), e(sp, "138", A.legis2), "agrees") as any).verdict,
      "same_system",
    );
    assert.equal(
      (judgePair(HN, sp as IdSpace, e(sp, "138", A.legis), e(sp, "138", A.auditor), null) as any).verdict,
      "referent_unread",
    );
    assert.equal(
      (judgePair(HN, sp as IdSpace, e(sp, "138", A.legis), e(sp, "139", A.auditor), "agrees") as any).verdict,
      "values_differ",
    );
  }
  const lb = jurisdiction({
    ...LAKESHORE,
    spaces: {
      ...LAKESHORE.spaces,
      body: {
        label: "committee code",
        forms: [{ form: "cmte", pattern: { re: "CM-(\\d{2})" }, normal: ["CM-", { group: 1 }], basis: "TEST" }],
      },
    },
  });
  assert.deepEqual(
    [rec(lb, "body", "CM-07")?.normal, rec(lb, "body", "138"), rec(lb, "office", "42117")],
    ["CM-07", null, null],
  );
});

// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
test("a space runs in several forms at once, told apart by the value's shape alone", () => {
  assert.deepEqual(ofSpace(H, "project")?.forms, ["C#####", "P#####", "100xxxx", "100xxxx+suffix"]);
  const forms = { C329142: "C#####", P12345: "P#####", "1003439": "100xxxx", "1003439A": "100xxxx+suffix" };
  for (const [v, form] of Object.entries(forms)) assert.equal(rec(H, "project", v)?.form, form, v);
  assert.deepEqual(Object.keys(rec(H, "project", "C329142") ?? {}).sort(), ["form", "normal", "space", "value"]);
  assert.equal(rec(HL, "project", "W-10001")?.form, "W-#####");
  assert.equal(rec(HL, "project", "07-001")?.form, "##-###");
  assert.equal(rec(HL, "project", "C329142")?.form, "C#####");
});

// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
test("a value of no form's shape, an empty value or an unknown space is recognized as nothing", () => {
  for (const sp of ["zipcode", "cms", "", "Enactment", "__proto__", "constructor", "toString"])
    assert.equal(rec(H, sp, "12345"), null, sp);
  for (const v of ["", "   "]) for (const sp of SPACE_NAMES) assert.equal(rec(H, sp, v), null);
  assert.equal(rec(H, "fund", "31000"), null);
  assert.equal(rec(H, "project", "X329142"), null);
  assert.equal(rec(H, "parcel", "not a parcel"), null);
  assert.equal(rec(H, "enactment", "Ordinance No."), null, "a kind with no number");
  assert.equal(rec(L, "fund", "3100"), null);
  assert.equal(rec(EMPTY, "project", "C329142"), null);
  assert.equal(rec(H, "fund", 3100)?.normal, "3100", "a number is read as written");
  for (const j of JUNK) for (const sp of SPACE_NAMES) assert.equal(rec(j, sp, "12345 H.C."), null);
});

// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
test("the normal form removes formatting only and never changes a digit", () => {
  const same = [
    ["enactment", ["H.C. 87551", "87551 HC", "87551", " 87551 h.c. "], "87551"],
    ["project", ["#c329142", " C329142 ", "c 329 142", "# C329142"], "C329142"],
    ["parcel", ["011-0836-017-00", "11-836-17", "APN 11-836-17-0", "apn 011 - 0836 - 017"], "11-836-17-0"],
  ] as const;
  for (const [sp, vs, normal] of same) for (const v of vs) assert.equal(rec(H, sp, v)?.normal, normal, `${sp} ${v}`);
  assert.equal(rec(L, "enactment", "ls-0042")?.normal, "LS-42");
  assert.equal(rec(L, "parcel", "123  456 789")?.normal, "123456789");
  assert.equal(rec(H, "project", "1003439A")?.normal, "1003439A", "a suffix is part of the value");
  const runs = (s: string) => (s.match(/\d+/g) ?? []).map((d) => d.replace(/^0+(?=.)/, ""));
  const samples = ["0001-02-003-04", "9-9-9", "A-0000-0", "12274", "009917", "C000001", "P999999", "1000000", "0000"];
  for (const j of [H, L, HL])
    for (const sp of SPACE_NAMES)
      for (const v of [...samples, ...same.flatMap((x) => x[1])]) {
        const r = rec(j, sp, v);
        if (r) assert.ok(runs(r.normal).join("").startsWith(runs(v).join("")), `${sp} ${v} → ${r.normal}`);
      }
  assert.notEqual(rec(H, "enactment", "9917")?.normal, rec(H, "enactment", "99170")?.normal);
  assert.equal(rec(H, "enactment", "09917")?.normal, "09917", "padding is kept unless the form removes it");
});

// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
test("an enactment carries the kind named before its number, or none, and the number's reach", () => {
  const r = rec(H, "enactment", "Resolution No. 59916 H.C.");
  assert.deepEqual([r?.kind, r?.reach?.reach], ["resolution", "outside_reach"]);
  assert.equal(rec(H, "enactment", "ordinance number 12274")?.kind, "ordinance");
  const bare = rec(H, "enactment", "13035 H.C.");
  assert.deepEqual([bare?.kind, bare?.reach?.reach], [null, "undetermined"]);
  const lake = rec(L, "enactment", "Bylaw No. LS-0042");
  assert.deepEqual(
    [lake?.kind, lake?.normal, lake?.reach],
    ["bylaw", "LS-42", { reach: "undetermined", why: "not_a_number", floors: [], unknown: [] }],
    "a normal form that is not a bare number is never compared with a floor",
  );
  assert.equal(rec(L, "enactment", "Ordinance No. LS-42"), null, "a kind the view does not name is no prefix");
  assert.equal(rec(jurisdiction(HARBOR, UNMEASURED), "enactment", "Proclamation 12345")?.kind, "proclamation");
});
