// What the profiles say of public registers: the limits on their use, and the words their files are named with.
import assert from "node:assert/strict";
import { test } from "node:test";
import { federalLimitBasis, publicRegisters } from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const limit = {
  limit: "donor_lists",
  law: "Test Stat. § 40",
  words: "Not for selling.",
  hosts: ["filings.example"],
  headings: ["Donor", "Filing"],
  basis: "TEST",
};
const town = (id: string, public_registers?: unknown): any => ({
  id,
  name: id,
  covers: [id],
  test: true,
  ...(public_registers === undefined ? {} : { public_registers }),
});
/** The limits of a view that its profiles state. */
const stated = (view: any) => publicRegisters(view).limits.filter((one) => one.limit !== "federal_campaign_finance");
const viewOf = (...profiles: any[]) => {
  const r = combine(profiles);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r;
};

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("the federal limit on campaign finance reports is known by the Commission's host and headings, and told once with a profile that states it too", () => {
  const { limits } = publicRegisters(viewOf("oakland-alameda").view);
  assert.deepEqual(
    limits.map(({ words: _, ...told }) => told),
    [
      {
        limit: "federal_campaign_finance",
        law: "52 U.S.C. § 30111(a)(4); 11 C.F.R. § 104.15",
        hosts: ["fec.gov"],
        headings: ["contributor_employer", "contributor_occupation", "contribution_receipt_date", "image_number"],
      },
      {
        limit: "federal_campaign_finance",
        law: "52 U.S.C. § 30111(a)(4); 11 C.F.R. § 104.15",
        hosts: ["fec.gov"],
        headings: ["EMPLOYER", "OCCUPATION", "TRANSACTION_DT", "IMAGE_NUM"],
      },
    ],
  );
  // The bulk file of individual contributions, whose headings the Commission gives in a file apart.
  const bulk =
    "CMTE_ID,AMNDT_IND,RPT_TP,TRANSACTION_PGI,IMAGE_NUM,TRANSACTION_TP,ENTITY_TP,NAME,CITY,STATE,ZIP_CODE,EMPLOYER,OCCUPATION,TRANSACTION_DT,TRANSACTION_AMT,OTHER_ID,TRAN_ID,FILE_NUM,MEMO_CD,MEMO_TEXT,SUB_ID";
  assert.deepEqual(
    limits.map(({ headings }) => headings.every((heading) => bulk.split(",").includes(heading))),
    [false, true],
  );
  const [federal, ofBulk] = limits;
  assert.ok(federal && ofBulk);
  const alike = { ...federal, basis: "TEST" };
  const other = { ...alike, law: `Another; ${federal.law}`, words: "Nor for asking.", hosts: ["copies.example"] };
  const { view } = viewOf(town("one", { limits: [limit, other] }), town("two", { limits: [alike] }));
  const { basis: _, ...told } = limit;
  for (const source of [
    "uscode.house.gov/us/usc/t52/s30111",
    "title11-vol1-sec104-15.xml",
    "fecgov/openFEC/",
    "indiv_header_file.csv",
  ])
    assert.ok(federalLimitBasis.includes(source), source);
  const together = {
    law: `${federal.law}; Another`,
    words: `${federal.words} Nor for asking.`,
    hosts: ["fec.gov", "copies.example"],
  };
  assert.deepEqual(publicRegisters(view).limits, [{ ...federal, ...together }, { ...ofBulk, ...together }, told]);
});

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("what a profile says of the federal limit in words of its own is told whole, without telling the law's words twice", () => {
  const [federal] = publicRegisters(viewOf().view).limits;
  assert.ok(federal);
  const law = federal.words;
  const beside = (...stated: object[]) => {
    const towns = stated.map((one, at) => town(`town-${at}`, { limits: [{ ...federal, basis: "TEST", ...one }] }));
    const { limits } = publicRegisters(viewOf(...towns).view);
    assert.equal(limits.length, 2);
    return limits[0];
  };
  const worded = (...words: string[]) => beside(...words.map((one) => ({ words: one })))?.words;
  assert.equal(worded(law, `${law} Extra.`), `${law} Extra.`);
  assert.equal(worded(`${law} One.`, `${law} Two.`), `${law} One. Two.`);
  assert.equal(worded(`One. ${law}`, `${law} Two.`), `One. ${law} Two.`);
  const around = `Civil penalties apply to whoever ignores this: ${law} Ask the Commission first.`;
  assert.equal(worded(around), around);
  assert.equal(worded("Nor for asking.", around), `Nor for asking. ${around}`);
  assert.deepEqual(beside({ headings: federal.headings.map((one) => one.toUpperCase()) }), federal);
});

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("a place under another law, and profiles that say nothing of registers, are told the federal limit and no other", () => {
  const { limits } = publicRegisters(viewOf("oakland-alameda").view);
  assert.deepEqual([...new Set(limits.map((one) => one.limit))], ["federal_campaign_finance"]);
  assert.deepEqual(publicRegisters(viewOf("test-port-ellery").view).limits, limits);
  assert.deepEqual(publicRegisters(viewOf(town("silent")).view), { limits, words: [] });
  for (const v of [null, {}, { public_registers: "x" }, { public_registers: { limits: [null, {}], words: "x" } }])
    assert.deepEqual(publicRegisters(v as any), { limits, words: [] });
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("the words of registers' files are the profiles' own, each with what it says", () => {
  const says = (id: string) => new Map(publicRegisters(viewOf(id).view).words.map(({ word, is }) => [word, is]));
  const first = says("oakland-alameda");
  assert.deepEqual(
    ["provisional", "revised", "final", "q", "year", "report", "interim", "since"].map((word) => first.get(word)),
    ["preliminary", "amended", "final", "quarter", "year", "plain", undefined, undefined],
  );
  assert.equal(says("test-port-ellery").get("interim"), "preliminary");
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a limit and a word that profiles give alike stand once with every basis, and a word they differ on is withheld", () => {
  const word = { word: "interim", is: "preliminary", basis: "TEST" };
  const one = town("one", { limits: [limit], words: [word] });
  const same = town("two", { limits: [{ ...limit, basis: "2026-12-01 a source" }], words: [word] });
  const { view, conflicts } = viewOf(one, same);
  assert.deepEqual(conflicts, []);
  const { basis: _, ...told } = limit;
  assert.deepEqual(stated(view), [told]);
  assert.deepEqual(publicRegisters(view).words, [{ word: "interim", is: "preliminary" }]);
  assert.deepEqual(view.public_registers.limits[0].bases, [
    { profile: "one", basis: "TEST" },
    { profile: "two", basis: "2026-12-01 a source" },
  ]);

  const other = town("two", { words: [{ ...word, is: "plain" }] });
  const apart = viewOf(one, other);
  assert.deepEqual(stated(apart.view), [told]);
  assert.deepEqual(publicRegisters(apart.view).words, []);
  assert.deepEqual(
    apart.conflicts.map((c: any) => [c.code, c.at, c.values.map((v: any) => v.profile)]),
    [["public_registers", "public_registers.words[interim]", ["one", "two"]]],
  );
});

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a limit that profiles state differently is told as each states it, and never lost", () => {
  const { basis: _, ...told } = limit;
  const beside = (other: object) => {
    const r = viewOf(town("one", { limits: [limit] }), town("two", { limits: [{ ...limit, ...other }] }));
    assert.deepEqual(r.conflicts, []);
    return stated(r.view);
  };
  assert.deepEqual(beside({ headings: ["filing", "Donor"] }).length, 1);
  assert.deepEqual(beside({ hosts: ["copies.example", "filings.example"], headings: [] }), [
    { ...told, hosts: ["filings.example", "copies.example"] },
  ]);
  assert.deepEqual(beside({ law: "Another", words: "Nor for asking." }), [
    { ...told, law: "Test Stat. § 40; Another", words: "Not for selling. Nor for asking." },
  ]);
  // Each set of headings still tells the register by itself.
  assert.deepEqual(beside({ law: "Another", headings: ["Giver"] }), [
    { ...told, law: "Test Stat. § 40; Another" },
    { ...told, law: "Test Stat. § 40; Another", headings: ["Giver"] },
  ]);
});

test("a malformed limit or word is refused where it stands", () => {
  const faults = (public_registers: unknown) =>
    validate(town("one", public_registers)).errors.map((e: any) => `${e.path} ${e.code}`);
  const limitsOf = (...given: object[]) => faults({ limits: given.map((one) => ({ ...limit, ...one })) });
  const wordOf = (word: unknown, is: unknown = "plain") => faults({ words: [{ word, is, basis: "TEST" }] });
  const at = "public_registers";
  assert.deepEqual(limitsOf({}, { limit: "other", hosts: [] }), []);
  assert.deepEqual(faults("x"), [`${at} value_invalid`]);
  assert.deepEqual(faults({ limits: {}, more: [] }), [`${at}.more unknown_section`, `${at}.limits value_invalid`]);
  for (const host of ["https://filings.example", ".filings.example", "Filings.example", "example"])
    assert.deepEqual(limitsOf({ hosts: [host] }), [`${at}.limits[0].hosts value_invalid`], host);
  assert.deepEqual(limitsOf({ hosts: [], headings: [] }), [`${at}.limits[0].hosts value_invalid`]);
  assert.deepEqual(limitsOf({ limit: "", law: " ", words: null, headings: [" Donor"], more: 1 }), [
    `${at}.limits[0].more unknown_section`,
    ...["limit", "law", "words", "headings"].map((field) => `${at}.limits[0].${field} value_invalid`),
  ]);
  assert.deepEqual(limitsOf({ law: "Test Stat. § 40 " }), [`${at}.limits[0].law value_invalid`]);
  assert.deepEqual(limitsOf({}, {}), [`${at}.limits[1].limit value_invalid`]);
  assert.deepEqual(limitsOf({ basis: undefined }, { limit: "b", basis: "UNMEASURED" }), [
    `${at}.limits[0].basis basis_missing`,
    `${at}.limits[1].basis basis_invalid`,
  ]);
  for (const word of ["Report", "two words", "2024", "", null])
    assert.deepEqual(wordOf(word), [`${at}.words[0].word value_invalid`], String(word));
  assert.deepEqual(wordOf("report", "undetermined"), [`${at}.words[0].is value_invalid`]);
  assert.equal(validate(get("oakland-alameda")).ok, true);
});
