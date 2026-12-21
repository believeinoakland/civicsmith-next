import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, type JsonValue, type Profile, type ProfileId, type View } from "@civicsmith/found-jurisdictions";
import {
  type InstrumentKey,
  instrumentKey,
  type Jurisdiction,
  referencedInstrument,
  sameInstrument,
  type Version,
} from "../contract.ts";

const TEST = "test-port-ellery" as ProfileId;
const joined = (profiles: readonly (ProfileId | Profile)[]): Jurisdiction => {
  const c = combine(profiles);
  assert.equal(c.ok, true);
  const { view, conflicts } = c as { view: View; conflicts: Jurisdiction["conflicts"] };
  return { view, conflicts };
};
const ellery = (): Jurisdiction => joined([TEST]);
const copyOf = (id: string, change: (p: { [key: string]: JsonValue | undefined }) => void): Profile => {
  const p = structuredClone(get(TEST)) as unknown as { [key: string]: JsonValue | undefined };
  p.id = id;
  p.name = id;
  p.covers = [id];
  change(p);
  return p as unknown as Profile;
};
/** A view written by hand: only the sections the key is composed from. */
const viewOf = (sections: { [key: string]: JsonValue }): Jurisdiction => ({
  view: { id: "v" as View["id"], name: "v", covers: [], test: true, profiles: [], ...sections } as View,
  conflicts: [],
});

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
test("a key is the profiles' jurisdiction segment, the matched source's issuer segment and the citation's number", () => {
  const k = instrumentKey(ellery(), "PEBL § 12");
  assert.equal(k.ok, true);
  assert.deepEqual(k, {
    ok: true,
    key: "/eli/xx-port-ellery/selectboard/12",
    source: "Port Ellery Bylaws",
    basis: ["TEST", "TEST"],
  });
  assert.equal(
    (instrumentKey(ellery(), "PEBL § 12-3") as { key?: string }).key,
    "/eli/xx-port-ellery/selectboard/12-3",
    "the code's own section form",
  );
  assert.equal(
    (instrumentKey(ellery(), "PEBL § 14(a)(2)") as { key?: string }).key,
    "/eli/xx-port-ellery/selectboard/14",
    "subsection markers name a portion",
  );
  const elsewhere = copyOf("zz-elsewhere", (p) => {
    p.instrument_key = { jurisdiction: "zz-elsewhere", basis: "TEST" };
  });
  assert.equal(
    (instrumentKey(joined([elsewhere]), "PEBL § 12") as { key?: string }).key,
    "/eli/zz-elsewhere/selectboard/12",
    "another profile, its own segment",
  );
});

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
test("a series' own number names the instrument, a path separator written as a hyphen, and what follows names a portion", () => {
  const j = viewOf({
    instrument_key: { jurisdiction: "xx-a", basis: "B1" },
    standard_sources: [
      {
        source: "Orders",
        key: "orders",
        series: { key: "o", label: "Order" },
        cite: { re: "Order\\s+(?<number>\\d+/\\d+)(?:\\s+¶\\s*\\d+)?" },
        basis: "B2",
      },
    ],
  });
  assert.deepEqual(instrumentKey(j, "Order 12/3 ¶ 4"), {
    ok: true,
    key: "/eli/xx-a/orders/12-3",
    source: "Orders",
    basis: ["B1", "B2"],
  });
});

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
test("the source is the first whose citation pattern matches", () => {
  const j = viewOf({
    instrument_key: { jurisdiction: "xx-a", basis: "B" },
    standard_sources: [
      { source: "First", key: "first", cite: { re: "\\bX\\s+\\d+" }, basis: "B" },
      { source: "Second", key: "second", cite: { re: "\\bX\\s+\\d+" }, basis: "B" },
    ],
  });
  assert.deepEqual(instrumentKey(j, "X 4"), { ok: true, key: "/eli/xx-a/first/4", source: "First", basis: ["B", "B"] });
});

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
test("a key that cannot be composed is undetermined with the reason and the source matched", () => {
  assert.deepEqual(instrumentKey(ellery(), "Some Code § 4"), { ok: false, code: "citation_unmatched", source: null });
  assert.deepEqual(instrumentKey(ellery(), "MCBC 2024-7"), {
    ok: false,
    code: "source_keyless",
    source: "Marlow County Budget Commitments",
  });
  const unstated = copyOf("no-segment", (p) => {
    delete p.instrument_key;
  });
  assert.deepEqual(instrumentKey(joined([unstated]), "PEBL § 12"), {
    ok: false,
    code: "jurisdiction_unstated",
    source: "Port Ellery Bylaws",
  });
  const other = copyOf("other-segment", (p) => {
    p.instrument_key = { jurisdiction: "zz-other", basis: "TEST" };
  });
  const both = joined([TEST, other]);
  assert.ok(
    both.conflicts.some((c) => c.at === "instrument_key"),
    "the profiles disagree on the segment",
  );
  assert.deepEqual(instrumentKey(both, "PEBL § 12"), {
    ok: false,
    code: "jurisdiction_withheld",
    source: "Port Ellery Bylaws",
  });
  const j = viewOf({
    instrument_key: { jurisdiction: "xx-a", basis: "B" },
    standard_sources: [{ source: "Named", key: "named", cite: { re: "\\bNamed Act\\b" }, basis: "B" }],
  });
  assert.deepEqual(instrumentKey(j, "the Named Act"), { ok: false, code: "number_unstated", source: "Named" });
});

// canon:sqnf2v — No jurisdiction in the product's code
test("no key is composed without profiles, and none from a malformed citation or view; nothing throws", () => {
  assert.deepEqual(instrumentKey(viewOf({}), "PEBL § 12"), { ok: false, code: "citation_unmatched", source: null });
  for (const citation of ["", "PEBL §", 7, null] as unknown as string[])
    assert.equal(instrumentKey(ellery(), citation).ok, false, String(citation));
  const broken = viewOf({ standard_sources: [{ source: "Bad", key: "bad", cite: { re: "(" }, basis: "B" }] });
  assert.deepEqual(instrumentKey(broken, "anything"), { ok: false, code: "citation_unmatched", source: null });
  assert.equal(instrumentKey({ view: null, conflicts: [] } as unknown as Jurisdiction, "PEBL § 12").ok, false);
});

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
test("a reference names its instrument by a code and section, or by its citation's label, key or text in that order", () => {
  assert.deepEqual(referencedInstrument(ellery(), { kind: "code_section", code: "pebl", section: " 12-3 " }), {
    key: "/eli/xx-port-ellery/selectboard/12-3",
    how: "code_section",
  });
  assert.equal(referencedInstrument(ellery(), { kind: "code_section", code: "nope", section: "12" }), null);
  assert.equal(referencedInstrument(ellery(), { kind: "code_section", code: "pebl", section: "  " }), null);
  assert.deepEqual(
    referencedInstrument(ellery(), {
      kind: "citation",
      texts: ["", "a label naming nothing", "PEBL § 20", "PEBL § 30"],
    }),
    {
      key: "/eli/xx-port-ellery/selectboard/20",
      how: "citation",
    },
  );
  assert.equal(referencedInstrument(ellery(), { kind: "citation", texts: ["MCBC 2024-7", "nothing"] }), null);
  assert.equal(referencedInstrument(ellery(), { kind: "citation", texts: [] }), null);
});

// canon:3nfd2b — Norms that share an instrument key are its versions
test("two versions are of one instrument exactly when their keys are one", () => {
  const key = (k: string) => k as InstrumentKey;
  const period = { from: null, to: null } as unknown as Version["period"];
  const v = (k: string): Version => ({ instrument: key(k), period });
  assert.equal(sameInstrument(v("/eli/xx/a/1"), v("/eli/xx/a/1")), true);
  assert.equal(sameInstrument(v("/eli/xx/a/1"), v("/eli/xx/a/2")), false);
});
