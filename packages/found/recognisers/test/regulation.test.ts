// The regulation type's structure readings: its form of law, sections, definitions and exceptions, and what moved in
// them. The real corpus is a codifier's captures (one code's sections, each its own document, and two charter
// articles), checked against answers taken from the codifier's markup, not from this reader. Ported from the old
// module's tests; each was shown passing on the old code.

import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, list, type View } from "@civicsmith/found-jurisdictions";
import {
  type ContentType,
  contentTypes,
  type Definition,
  type Exception,
  eventCatalogue,
  flattenText,
  type Locate,
  makeLocator,
  type Reading,
  type Section,
} from "../contract.ts";
import {
  CODIFIER,
  CODIFIER_ANSWERS,
  FW18,
  HELD,
  LAKEMONT,
  LK,
  PA,
  PA_BYLAW,
  PA_CODE,
  PA_SECTIONS,
  PORT_ALDER,
  servedDocuments,
  textOf,
  view,
  withCodeSections,
} from "./fixtures.ts";
import { NOW } from "./support.ts";

const regulation = contentTypes.find((t) => t.key === "regulation") as ContentType;
const NO_FORMS = (() => {
  const v = structuredClone(HELD) as unknown as { vocabulary?: { codes?: { sections?: unknown }[] } };
  for (const c of v.vocabulary?.codes ?? []) delete c.sections;
  return v as unknown as View;
})();
const parse = (text: string, v: View, locate: Locate = () => null): Reading =>
  regulation.parse?.({ text, view: v, pages: [], at: null, locate, alsoSatisfies: () => [], supplied: null }) ?? {
    entities: [],
  };
const detect = (text: string, v: View) => regulation.detect({ text, view: v });
const sections = (p: Reading): Section[] => p.sections as Section[];
const definitions = (p: Reading): Definition[] => p.definitions as Definition[];
const exceptions = (p: Reading): Exception[] => p.exceptions as Exception[];
const top = (p: Reading): Section[] => sections(p).filter((s) => s.heading !== null);
const codes = (d: ReturnType<typeof detect>): string[] => (d.signals ?? []).map((s) => s.code);

function read(supplied: unknown, v: View) {
  const flat = flattenText(supplied);
  const locate = makeLocator(flat.segments);
  return { text: flat.text, locate, detect: detect(flat.text, v), parsed: parse(flat.text, v, locate) };
}
const CORPUS = servedDocuments().map(({ capture, doc }) => ({
  capture,
  doc,
  want: CODIFIER_ANSWERS[doc.Id],
  ...read(textOf(doc), HELD),
}));
const assess = (a: Reading, b: Reading, v: View = HELD) => regulation.assess?.(a, b, { view: v, now: NOW });

test("the form is instrument or code; a code section is certain only on a heading of a code the view names, then a title", () => {
  assert.equal(CORPUS.length, 55);
  for (const c of CORPUS) {
    assert.equal(c.parsed.form, "code", c.doc.Title);
    assert.deepEqual([c.detect.match, c.detect.confidence], [true, "certain"]);
    assert.ok(codes(c.detect).includes("code_headings"));
    const bare = read(textOf(c.doc), NO_FORMS);
    assert.notEqual(bare.parsed.form, "code");
    assert.ok(!codes(bare.detect).includes("code_headings"));
  }
  assert.equal(parse(PA_BYLAW, PA).form, "instrument");
  assert.equal(parse(String((FW18.regulation?.text as { document: string }).document), HELD).form, "instrument");
  for (const t of ["4-12\n(a)\nText.", "4-12 mooring fees are set by order.", "4-12 Mooring fees\n(a)\nText."])
    assert.equal(detect(t, PA).match, false, t);
  assert.equal(
    detect("Minutes of the Harbor Commission\nThe Commission discussed:\n4-12 Mooring fees.\nNo action.", PA).match,
    false,
  );
  assert.equal(detect(PA_CODE, PA).confidence, "certain");
  assert.equal(parse(PA_CODE, PA).form, "code");
  const lkForms = { lmc: { number: { re: "L\\d{2}\\.\\d{2}" }, separators: ".", markers: ["numeral"] } };
  const lv = view(withCodeSections(LAKEMONT as never, lkForms));
  assert.equal(detect(PA_CODE, lv).match, false);
  assert.equal(detect("L09.01 Parking.\n1.\nNo parking.", lv).confidence, "certain");
  const none = parse("a letter", PA);
  assert.deepEqual([none.form, none.formWhy], [null, "no_law_form"]);
});

test("sections are one entry per section in document order, with nested extents and the locator's source", () => {
  for (const c of CORPUS) {
    const s = sections(c.parsed);
    assert.ok(s.length >= 1);
    let last = -1;
    for (const e of s) {
      assert.deepEqual(Object.keys(e).sort(), ["end", "heading", "number", "path", "source", "start"]);
      assert.ok(e.path.length && e.path.every((p) => typeof p === "string" && p.length));
      assert.ok(e.start >= last && e.start < e.end && e.end <= c.text.length);
      last = e.start;
      assert.deepEqual(e.source, c.locate(e.start));
      assert.equal(e.source?.kind, "doc-para");
    }
    for (const e of s)
      if (e.heading === null) {
        const parent = s.find(
          (p) => p.path.length === e.path.length - 1 && p.path.every((x, i) => x === e.path[i]) && p.start <= e.start,
        );
        assert.ok(parent && e.start >= parent.start && e.end <= parent.end);
      }
    const t = top(c.parsed);
    for (let i = 1; i < t.length; i++) assert.equal(t[i - 1]?.end, t[i]?.start);
    assert.equal(t[t.length - 1]?.end, c.text.length);
  }
  const s030 = sections(CORPUS.find((c) => /^2\.20\.030/.test(c.doc.Title))?.parsed as Reading);
  assert.deepEqual(s030[0]?.path, ["2", "20", "030"]);
  assert.ok(s030.some((x) => x.path.join(".") === "2.20.030.F.3.a"));
  for (const e of sections(parse(PA_CODE, PA))) assert.equal(e.source, null);
});

test("numbers, separators and marker order come from the view; SECTION n. is the language's; nothing divides to no sections, with why", () => {
  assert.deepEqual(
    sections(parse(PA_CODE, PA)).map((s) => s.path.join("/")),
    ["4/12", "4/12/a", "4/12/b", "4/12/b/i", "4/12/b/ii"],
  );
  const flatOrder = view(
    withCodeSections(PORT_ALDER as never, { pac: { ...PA_SECTIONS.pac, markers: ["paren_letter"] } }),
  );
  assert.deepEqual(
    sections(parse(PA_CODE, flatOrder)).map((s) => s.path.join("/")),
    ["4/12", "4/12/a", "4/12/b"],
  );
  const noSep = view(withCodeSections(PORT_ALDER as never, { pac: { ...PA_SECTIONS.pac, separators: "" } }));
  assert.deepEqual(sections(parse(PA_CODE, noSep))[0]?.path, ["4-12"]);
  assert.equal(sections(parse(textOf(CORPUS[0]?.doc).document, PA)).length, 0);
  const inst =
    "HARBOR COMMISSION\nBYLAW NO. ____ T.B.S.\nNOW, THEREFORE, THE HARBOR COMMISSION DOES ORDAIN AS FOLLOWS:\nSECTION 1. Fees. The fees are set.\nSECTION 4. Not next.\nSECTION 2. Effect. This bylaw takes effect at once.";
  for (const v of [PA, LK, view(withCodeSections(PORT_ALDER as never, { pac: null }))]) {
    const p = sections(parse(inst, v));
    assert.deepEqual(
      p.map((s) => [s.number, s.heading]),
      [
        ["1", "Fees"],
        ["2", "Effect"],
      ],
    );
    assert.equal(p[1]?.end, inst.length);
  }
  for (const [t, v, want] of [
    ["DOES ORDAIN that the harbor opens.", PA, "no_instrument_heading"],
    [PA_CODE, LK, "neither_form_no_code_forms"],
    ["a letter", PA, "neither_form"],
  ] as const) {
    const p = parse(t, v);
    assert.deepEqual([p.sections, p.sectionsWhy], [[], want]);
  }
});

test("a per-section document gives its one section with exact boundaries; a charter article gives each of its sections", () => {
  let perSection = 0;
  let article = 0;
  for (const c of CORPUS) {
    const t = top(c.parsed);
    const want = c.want.sections as { number: string; heading: string; para: number }[];
    assert.deepEqual(
      t.map((s) => [s.number, s.heading]),
      want.map((s) => [s.number, s.heading]),
      c.doc.Title,
    );
    const paras = textOf(c.doc).paragraphs;
    const offsetOf = (i: number): number => paras.slice(0, i).reduce((n, p) => n + p.text.length + 1, 0);
    t.forEach((s, i) => {
      assert.equal(s.start, offsetOf(want[i]?.para ?? 0));
      assert.equal(s.end, i + 1 < want.length ? offsetOf(want[i + 1]?.para ?? 0) : c.text.length);
    });
    if (/^ARTICLE/.test(c.doc.Title)) article += t.length;
    else {
      perSection++;
      assert.deepEqual([t.length, t[0]?.start, t[0]?.end], [1, 0, c.text.length]);
    }
  }
  assert.deepEqual([perSection, article], [53, 30]);
});

test("definitions: each passage in the definitional voice, a term defined twice read twice", () => {
  for (const c of CORPUS) {
    const got = definitions(c.parsed);
    assert.deepEqual(
      got.map((d) => ({ term: d.term, section: d.section && d.section.join(".") })),
      c.want.definitions,
      c.doc.Title,
    );
    for (const d of got) {
      assert.ok(c.text.slice(d.start, d.end).includes(d.term));
      assert.deepEqual(d.source, c.locate(d.start));
    }
  }
  const all = CORPUS.flatMap((c) => definitions(c.parsed).map((d) => d.term));
  assert.equal(all.filter((t) => t === "Covered Unit").length, 2);
  assert.ok(all.includes("Board") && all.includes("Residential Rent Adjustment Board"));
  const t =
    '4-12 Mooring fees.\n(a)\nAs used in this chapter, "float" is a town dock.\n(b)\n"Vessel" includes a raft. \'Season\' shall mean April to October.\n"Season" means the summer.';
  assert.deepEqual(
    definitions(parse(t, PA)).map((d) => [d.term, d.section?.join("/")]),
    [
      ["float", "4/12/a"],
      ["Vessel", "4/12/b"],
      ["Season", "4/12/b"],
      ["Season", "4/12/b"],
    ],
  );
  const e = CORPUS.find((c) => /^2\.20\.030/.test(c.doc.Title));
  const lb = definitions(e?.parsed as Reading).find((d) => d.term === "Local body");
  assert.match(e?.text.slice(lb?.start, lb?.end) ?? "", /means:\n1\.\n[\s\S]*\n4\.\n/);
});

test("exceptions: each passage that excepts, with the section numbers it cites in the view's forms", () => {
  for (const c of CORPUS) {
    const got = exceptions(c.parsed);
    const opens = (x: Exception): string => c.text.slice(x.start, x.end).split(/\s+/).slice(0, 6).join(" ");
    assert.deepEqual(
      got.map((x) => ({ opens: opens(x), section: x.section && x.section.join("."), cites: x.cites })),
      c.want.exceptions,
      c.doc.Title,
    );
    for (const x of got) {
      assert.match(c.text.slice(x.start, x.end), /except\s+as|notwithstanding|not\s+apply/i);
      assert.deepEqual(x.source, c.locate(x.start));
    }
  }
  assert.equal(
    CORPUS.reduce((n, c) => n + exceptions(c.parsed).length, 0),
    26,
  );
  const t =
    "4-12 Mooring fees.\n(a)\nExcept as provided in 4-14, fees apply. Notwithstanding 2.20.030, they are due.\n(b)\nThis section does not apply to town vessels. The rules shall not apply in winter.";
  assert.deepEqual(
    exceptions(parse(t, PA)).map((x) => [x.section?.join("/"), x.cites]),
    [
      ["4/12/a", ["4-14"]],
      ["4/12/a", []],
      ["4/12/b", []],
      ["4/12/b", []],
    ],
  );
  assert.deepEqual(
    exceptions(parse(t, view(withCodeSections(PORT_ALDER as never, { pac: null })))).map((x) => x.cites),
    [[], [], [], []],
  );
});

test("definitions and exceptions are readings, never law relations", () => {
  for (const c of CORPUS) {
    assert.ok(!/"(?:relation|connection)"\s*:\s*"(?:defines|excepts)"/.test(JSON.stringify(c.parsed)));
    assert.ok(!c.parsed.entities.some((e) => /defin|except/i.test(e.kind)));
  }
  assert.equal(regulation.connections, undefined);
});

test("a section whose heading, text, definitions or exceptions moved, or that is read on one side only, is named as changed", () => {
  const c = CORPUS.find((x) => /^2\.20\.030/.test(x.doc.Title));
  assert.ok(c);
  const a = c.parsed;
  const reread = (t: string): Reading => parse(t, HELD);
  const evs = (b: Reading) => (assess(a, b)?.events ?? []).filter((e) => e.key === "section");
  assert.deepEqual(evs(reread(c.text)), []);
  const e1 = evs(reread(c.text.replace('"City" means the city of Oakland.', '"City" means the city and its port.')));
  assert.deepEqual(
    e1.map((e) => [(e.section as string[]).join("."), e.moved]),
    [
      ["2.20.030", ["text"]],
      ["2.20.030.D", ["text"]],
    ],
  );
  assert.equal(eventCatalogue.instrument_changed, "event");
  assert.ok(
    evs(reread(c.text.replace('"On-line" means', '"Online" means'))).some(
      (e) => (e.section as string[]).join(".") === "2.20.030.H" && (e.moved as string[]).includes("definitions"),
    ),
  );
  assert.ok(
    evs(
      reread(
        c.text.replace(
          '"City" means the city of Oakland.',
          '"City" means the city of Oakland, except as provided in 2.20.180.',
        ),
      ),
    ).some((e) => (e.section as string[]).join(".") === "2.20.030.D" && (e.moved as string[]).includes("exceptions")),
  );
  assert.ok(
    evs(reread(c.text.replace("2.20.030 - Definitions.", "2.20.030 - Terms."))).some(
      (e) => (e.section as string[]).join(".") === "2.20.030" && (e.moved as string[]).includes("heading"),
    ),
  );
  assert.ok(
    evs(reread(c.text.replace(/\nJ\.\n[^\n]*/, ""))).some(
      (e) => (e.section as string[]).join(".") === "2.20.030.J" && e.now === null,
    ),
  );
  const back = (assess(reread(c.text.replace(/\nJ\.\n[^\n]*/, "")), a)?.events ?? []).filter(
    (e) => e.key === "section",
  );
  assert.ok(back.some((e) => (e.section as string[]).join(".") === "2.20.030.J" && e.was === null));
  const i = parse(PA_BYLAW.replace("SECTION 1. ", ""), PA);
  assert.equal(i.instrument, "bylaw");
  const r = assess(i, structuredClone(i), PA);
  assert.deepEqual([r?.sectionsCompared, r?.sectionsWhy], [false, "no_sections_either"]);
  assert.ok(!(r?.events ?? []).some((e) => e.key === "section"));
  const art = CORPUS.find((x) => /ARTICLE II/.test(x.doc.Title));
  assert.ok(art);
  const changed = reread(art.text.replace("Section 209. Quorum.", "Section 209. A quorum."));
  const ae = (assess(art.parsed, changed)?.events ?? []).filter((e) => e.key === "section");
  assert.deepEqual(
    ae.map((e) => (e.section as string[]).join(".")),
    ["209"],
  );
  assert.equal(assess(art.parsed, changed)?.meaningful, true);
});

test("on the captured codifier sections and charter articles, every section and subsection boundary is exact", () => {
  assert.equal(CODIFIER.captures.length, 3);
  for (const cap of CODIFIER.captures) {
    assert.match(cap.sha256, /^[0-9a-f]{64}$/);
    assert.ok(cap.bytes > 0 && cap.status === 200 && !Number.isNaN(Date.parse(cap.fetched)));
  }
  for (const c of CORPUS) {
    const t = top(c.parsed);
    const got = sections(c.parsed)
      .filter((s) => s.heading === null)
      .map((s) => {
        const h = [...t].reverse().find((x) => x.start <= s.start) as Section;
        return `${h.number}|${s.path.slice(h.path.length).join(".")}`;
      });
    assert.deepEqual(got, c.want.subsections, c.doc.Title);
    for (const s of sections(c.parsed).filter((x) => x.heading === null)) {
      const nl = c.text.indexOf("\n", s.start);
      assert.match(c.text.slice(s.start, nl < 0 ? c.text.length : nl), /^\(?[A-Za-z0-9]{1,4}[.)]$/);
    }
  }
  const docA = String((FW18.regulation?.text as { document: string }).document);
  const A = parse(docA, HELD);
  assert.deepEqual(
    sections(A).map((s) => [s.number, s.heading]),
    [["1", "Amendment of Oakland Municipal Code"]],
  );
  assert.deepEqual([sections(A)[0]?.start, sections(A)[0]?.end], [docA.indexOf("SECTION 1."), docA.length]);
  assert.deepEqual([A.definitions, A.exceptions], [[], []]);
  const B = parse(String((FW18.staff_report?.text as { document: string }).document), HELD);
  assert.deepEqual(
    [B.form, B.sections, B.sectionsWhy, B.definitions, B.exceptions],
    ["instrument", [], "no_instrument_heading", [], []],
  );
  // the held test profile's code, read by its own forms
  const tp = list().find((x) => x.test);
  assert.ok(tp);
  const tc = combine([tp.id]);
  assert.ok(tc.ok);
  const ellery = [
    "12-3 Harbour dues.",
    "(1)",
    '"Berth" means a mooring at a public quay.',
    "(2)",
    "Dues are payable monthly, except as provided in 12-5.",
    "(a)",
    "A fishing vessel pays half.",
    "(i)",
    "This paragraph does not apply to a vessel over forty feet.",
    "12-4 Collection.",
    "The Harbourmaster collects dues.",
  ].join("\n");
  const pe = read(ellery, tc.view);
  assert.deepEqual([pe.parsed.form, pe.detect.confidence], ["code", "certain"]);
  assert.deepEqual(
    sections(pe.parsed).map((x) => x.path.join("-")),
    ["12-3", "12-3-1", "12-3-2", "12-3-2-a", "12-3-2-a-i", "12-4"],
  );
  const at = (s: string): number => ellery.indexOf(s);
  assert.deepEqual(
    sections(pe.parsed).map((x) => [x.start, x.end]),
    [
      [0, at("12-4")],
      [at("(1)"), at("(2)")],
      [at("(2)"), at("12-4")],
      [at("(a)"), at("12-4")],
      [at("(i)"), at("12-4")],
      [at("12-4"), ellery.length],
    ],
  );
  assert.deepEqual(
    definitions(pe.parsed).map((x) => [x.term, x.section?.join("-")]),
    [["Berth", "12-3-1"]],
  );
  assert.deepEqual(
    exceptions(pe.parsed).map((x) => [x.section?.join("-"), x.cites]),
    [
      ["12-3-2", ["12-5"]],
      ["12-3-2-a-i", []],
    ],
  );
});

test("sections, definitions and exceptions each carry a stated count, and an unplaced passage is listed with no section and why", () => {
  for (const c of [...CORPUS.map((x) => x.parsed), parse(PA_BYLAW, PA), parse("x", PA)]) {
    const n = c.counts as Record<string, number>;
    assert.equal(n.sections, sections(c).length);
    assert.equal(n.definitions, definitions(c).length);
    assert.equal(n.exceptions, exceptions(c).length);
    assert.equal(n.definitionsUnplaced, definitions(c).filter((d) => d.section === null).length);
    assert.equal(n.exceptionsUnplaced, exceptions(c).filter((d) => d.section === null).length);
  }
  const t = `"Harbor" means the town harbor. This chapter does not apply to rivers.\n${PA_CODE}\n4-14 Exemptions.\nNone.`;
  const p = parse(t, PA);
  assert.equal(p.form, "code");
  const d = definitions(p).find((x) => x.term === "Harbor");
  assert.deepEqual([d?.section, d?.why], [null, "before_first_heading"]);
  const e = exceptions(p).find((x) => x.start === 0 || t.slice(x.start).startsWith("This chapter"));
  assert.deepEqual([e?.section, e?.why], [null, "before_first_heading"]);
  const u = parse(
    'NOW, THEREFORE, THE HARBOR COMMISSION DOES ORDAIN: "Dock" means a float. Fees shall not apply to rafts.',
    PA,
  );
  assert.deepEqual([u.sections, definitions(u).length, exceptions(u).length], [[], 1, 1]);
  for (const x of [...definitions(u), ...exceptions(u)])
    assert.deepEqual([x.section, x.why], [null, "text_not_divided"]);
});
