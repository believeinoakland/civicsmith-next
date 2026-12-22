// The content registry, reading text from anywhere, and the layered assessment of change, tested with stub content
// types so the machinery is proved apart from the built-in types.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allMatches,
  anyMatch,
  assessChange,
  type ClassifyContext,
  type ContentType,
  change,
  changeCatalogue,
  classificationView,
  classifyLimits,
  codePatterns,
  confidences,
  contentRegistry,
  enactmentNumber,
  enactmentPatterns,
  entity,
  flattenText,
  heldView,
  makeLocator,
  practiceValue,
  type Reading,
  readAgain,
  readText,
  type SourceRef,
  stackRegistry,
  vocabPatterns,
  vocabulary,
  worstSignificance,
} from "../contract.ts";
import { calendarHtml, EMPTY, HELD, LK, PA, shellHtml } from "./fixtures.ts";
import { PA_ITEMS, PA_ITEMS_PAGES, stubFallback, stubItems, stubMeetings, stubRegistry, withStubs } from "./stubs.ts";
import { enc, NOW } from "./support.ts";

const LADDER = new Set(confidences);
const keys = (r: Reading | null): string[] => (r ? r.entities.map((e) => e.key) : []);
const ROW = ["1", "Harbor Commission", "3/3/2026"];
const CAL = calendarHtml([ROW]);
const ITEMS_LIKELY = "ITEMS for the week\nfile PA-104";
const types = stubRegistry();
const stacks = stackRegistry();
const R = { stacks, types };
const parsedOf = (r: ReturnType<typeof readText>): Reading | null => (r.determined ? r.parsed : null);

// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
test("classification takes the first certain type in order, else the most sure, else the registered fallback at none", () => {
  assert.deepEqual(
    types.all().map((t) => t.key),
    ["stub_meetings", "stub_items", "stub_fallback"],
  );
  const c = (text: string, view = EMPTY) => types.classify({ text, view });
  assert.deepEqual([c(CAL).type, c(CAL).confidence], [stubMeetings, "certain"]);
  assert.deepEqual([c(PA_ITEMS, PA).type, c(PA_ITEMS, PA).confidence], [stubItems, "certain"]);
  assert.deepEqual([c(ITEMS_LIKELY, PA).type, c(ITEMS_LIKELY, PA).confidence], [stubItems, "likely"]);
  assert.equal(c(PA_ITEMS, LK).confidence, "none");
  const both = c(`${CAL}\n${PA_ITEMS}`, PA);
  assert.equal(both.type, stubMeetings);
  assert.deepEqual(
    both.considered.map((x) => x.key),
    ["stub_meetings"],
  );
  const g = c("a letter about nothing in particular", PA);
  assert.deepEqual([g.type, g.confidence, g.signals, g.why], [stubFallback, "none", [], "no_type_recognised"]);
  for (const [t, v] of [
    [CAL, EMPTY],
    [PA_ITEMS, PA],
    [ITEMS_LIKELY, PA],
    ["plain", EMPTY],
  ] as const) {
    const d = c(t, v);
    assert.ok(LADDER.has(d.confidence));
    for (const x of [...d.considered, ...d.also.filter((y) => !y.error)])
      assert.ok(x.confidence !== null && LADDER.has(x.confidence));
  }
});

test("also names every other non-fallback type that matches, a throwing detect after the winner as an error, and the reader is handed it", () => {
  const r = types.classify({ text: `${CAL}\n${PA_ITEMS}`, view: PA });
  assert.deepEqual(
    r.also.map((x) => [x.key, x.confidence]),
    [["stub_items", "certain"]],
  );
  for (const [t, v] of [
    [`${CAL}\n${PA_ITEMS}`, PA],
    [ITEMS_LIKELY, PA],
    [CAL, EMPTY],
    ["plain", EMPTY],
  ] as const) {
    const d = types.classify({ text: t, view: v });
    assert.deepEqual(d.also, types.alsoFor({ text: t, view: v }, d.type.key));
  }
  const boom: ContentType = {
    ...stubItems,
    key: "stub_boom",
    detect: () => {
      throw new Error("unreadable");
    },
  };
  const withBoom = stubRegistry(boom);
  const t = withBoom.classify({ text: CAL, view: EMPTY });
  assert.equal(t.type, stubMeetings);
  assert.deepEqual(t.also, [{ key: "stub_boom", confidence: null, signals: [], error: "detect_threw" }]);
  // a throw in the main walk propagates
  assert.throws(() => withBoom.classify({ text: "nothing", view: EMPTY }), /unreadable/);
  const probe: ContentType = {
    ...stubItems,
    key: "stub_also_probe",
    detect: (c) =>
      c.text.includes("ALSOSEE") ? { match: true, confidence: "certain" } : { match: false, confidence: "none" },
    parse: (c) => ({ entities: [], handed: c.alsoSatisfies() }),
  };
  const p = readText(`ALSOSEE\n${ITEMS_LIKELY}`, { view: PA }, withStubs(probe));
  assert.equal(p.determined && p.classification.type.key, "stub_also_probe");
  assert.deepEqual(parsedOf(p)?.handed, ["stub_items"]);
});

// canon:bh8kb5 — Adding a stack, a content type, a format or an axis is writing a recognizer and registering it
test("registering appends a new key, replaces a held key in its own slot, refuses a malformed member; with no fallback the no-type answer", () => {
  const r = contentRegistry();
  assert.deepEqual(r.classify({ text: "x", view: EMPTY }).why, "no_type_registered");
  assert.equal(r.classify({ text: "x", view: EMPTY }).type.key, "unregistered");
  assert.deepEqual(r.register(stubMeetings), { ok: true, key: "stub_meetings", replaced: false });
  assert.deepEqual(r.register(stubItems), { ok: true, key: "stub_items", replaced: false });
  const again = { ...stubMeetings, version: 2 };
  assert.deepEqual(r.register(again), { ok: true, key: "stub_meetings", replaced: true });
  assert.deepEqual(
    r.all().map((t) => [t.key, t.version]),
    [
      ["stub_meetings", 2],
      ["stub_items", 1],
    ],
  );
  assert.deepEqual(r.register({ ...stubItems, key: "" }), { ok: false, code: "no_key" });
  assert.deepEqual(r.register({ key: "x", version: 1, watching: "substance" } as unknown as ContentType), {
    ok: false,
    code: "no_detect",
  });
  // no fallback registered: nothing read, nothing claimed
  const read = readText("plain words", { view: EMPTY }, { stacks, types: r });
  assert.ok(read.determined);
  assert.deepEqual(
    [read.determined && read.classification.why, read.determined && read.parseError],
    ["no_type_registered", "no_reader"],
  );
  for (const t of r.all()) assert.ok(["substance", "membership", "unmonitorable"].includes(t.watching));
});

const calCtx = { locator: "https://r.test/Calendar.aspx", now: NOW, view: PA };
const likelyStack = (s: string): string => `<html><body><main><p>${s}</p><a href="/x">x</a></main></body></html>`;
const aspHeader = { headers: { "x-powered-by": "ASP.NET" }, now: NOW };

// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
test("the layers run in order, stop when one settles, and the answer carries where it stopped and its trail", () => {
  const order = ["stack", "bytes", "noteworthy", "content_type", "meaning", "connections"];
  const same = enc(CAL);
  const runs = {
    identical: assessChange(same, same, calCtx, R),
    unchanged: assessChange(
      enc(calendarHtml([ROW], { state: "a" })),
      enc(calendarHtml([ROW], { state: "b" })),
      calCtx,
      R,
    ),
    restyled: assessChange(enc(CAL.replace("site header", "new header")), same, calCtx, R),
    undetermined: assessChange(enc(likelyStack("a")), enc(likelyStack("b")), aspHeader, R),
    unread: assessChange(same, enc(calendarHtml([])), calCtx, R),
    whole: assessChange(same, enc(calendarHtml([ROW, ["2", "Select Board", "3/9/2026"]])), calCtx, R),
    shell: assessChange(enc(shellHtml("1")), enc(shellHtml("2")), { now: NOW }, R),
  };
  assert.deepEqual(Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, r.stoppedAt])), {
    identical: "bytes",
    unchanged: "noteworthy",
    restyled: "noteworthy",
    undetermined: "noteworthy",
    unread: "meaning",
    whole: "connections",
    shell: "stack",
  });
  for (const r of Object.values(runs)) {
    assert.equal(r.trail[r.trail.length - 1]?.layer, r.stoppedAt);
    for (let i = 1; i < r.trail.length; i++)
      assert.ok(order.indexOf(r.trail[i]?.layer ?? "") > order.indexOf(r.trail[i - 1]?.layer ?? ""));
  }
  assert.deepEqual(
    runs.whole.trail.map((t) => t.layer),
    order,
  );
  assert.equal(runs.shell.trail.length, 1);
});

test("the verdict is one of the seven, and meaningful is true only for changed, false for the settled, null where nothing may be claimed", () => {
  const V = (a: string, b: string, ctx: Parameters<typeof assessChange>[2]) => {
    const r = assessChange(enc(a), enc(b), ctx, R);
    return [r.verdict, r.meaningful];
  };
  assert.deepEqual(V(shellHtml("1"), shellHtml("2"), { now: NOW }), ["unwatchable", null]);
  assert.deepEqual(V(CAL, CAL, calCtx), ["identical", false]);
  assert.deepEqual(V(calendarHtml([ROW], { state: "a" }), calendarHtml([ROW], { state: "b" }), calCtx), [
    "unchanged",
    false,
  ]);
  assert.deepEqual(V(CAL.replace("site header", "new header"), CAL, calCtx), ["restyled", false]);
  assert.deepEqual(V(likelyStack("a"), likelyStack("b"), aspHeader), ["undetermined", null]);
  assert.deepEqual(V(CAL, calendarHtml([[...ROW, "CANCELLED"]]), calCtx), ["changed", true]);
  assert.deepEqual(V(CAL, calendarHtml([ROW, ["2", "Select Board", "3/9/2026"]]), calCtx), ["routine", false]);
  const r = assessChange(enc(CAL), enc(calendarHtml([])), calCtx, R);
  assert.deepEqual(
    [r.contentType, r.verdict, r.meaningful, r.changes, r.why, r.typeWhy],
    ["stub_meetings", "changed", null, [], "reader_undecided", "calendar_unread"],
  );
  // a type whose parse or assess throws, or declares no reader: caught, null, the reason stated
  const broken = (over: Partial<ContentType>): ContentType => ({
    ...stubMeetings,
    key: "stub_broken",
    detect: (c: ClassifyContext) =>
      c.text.includes("BROKEN") ? { match: true, confidence: "certain" } : { match: false, confidence: "none" },
    ...over,
  });
  for (const [over, why] of [
    [
      {
        parse: () => {
          throw new Error("no parse");
        },
      },
      "reader_failed",
    ],
    [
      {
        assess: () => {
          throw new Error("no compare");
        },
      },
      "assess_failed",
    ],
    [{ parse: undefined }, "reader_missing"],
  ] as const) {
    const b = assessChange(
      enc("<p>BROKEN a</p>"),
      enc("<p>BROKEN b</p>"),
      { now: NOW },
      withStubs(broken(over as Partial<ContentType>)),
    );
    assert.deepEqual(
      [b.contentType, b.verdict, b.meaningful, b.changes, b.why],
      ["stub_broken", "changed", null, [], why],
    );
  }
  // connections that throw: the meaning stands, none is stated
  const c = assessChange(
    enc("<p>BROKEN a</p>"),
    enc("<p>BROKEN b</p>"),
    { now: NOW },
    withStubs(
      broken({
        connections: () => {
          throw new Error("x");
        },
        assess: () => ({
          meaningful: false,
          significance: "routine",
          changes: [change("item_added")],
          confirmed: null,
          why: "agenda_changes",
        }),
      }),
    ),
  );
  assert.deepEqual([c.verdict, c.meaningful, c.connections], ["routine", false, []]);
  assert.equal(c.trail[c.trail.length - 1]?.note, "connections_failed");
  // meaningful is the changes', never a type's claim
  const d = assessChange(
    enc("<p>BROKEN a</p>"),
    enc("<p>BROKEN b</p>"),
    { now: NOW },
    withStubs(
      broken({
        assess: () => ({ meaningful: true, significance: null, changes: [], confirmed: null, why: "agenda_changes" }),
      }),
    ),
  );
  assert.deepEqual([d.verdict, d.meaningful], ["routine", false]);
});

// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
test("changes come from the one graded catalog, and meaningful is always whether the worst is significant", () => {
  const row = [...ROW, null, "11"];
  const pairs = [
    [calendarHtml([row]), calendarHtml([[...ROW, "CANCELLED", "11"]])],
    [calendarHtml([row]), calendarHtml([row, ["2", "S", "3/9/2026"]])],
    [calendarHtml([row]), calendarHtml([[row[0] ?? "", "Harbor Board", row[2] ?? "", null, "11"]])],
    [calendarHtml([row]), calendarHtml([[...row.slice(0, 4), "12"]])],
    [calendarHtml([row]), calendarHtml([["9", "S", "3/9/2026"]])],
    ["<p>one</p>", "<p>two</p>"],
  ];
  const seen = new Set<string>();
  for (const [a, b] of pairs) {
    const r = assessChange(enc(a ?? ""), enc(b ?? ""), calCtx, R);
    for (const e of r.changes) {
      assert.equal(changeCatalogue[e.type], e.significance);
      seen.add(e.significance);
    }
    assert.equal(r.meaningful, worstSignificance(r.changes) === "significant");
  }
  assert.deepEqual([...seen].sort(), ["notice", "routine", "significant"]);
  const g = assessChange(enc("<p>one</p>"), enc("<p>two</p>"), { now: NOW }, R);
  assert.deepEqual(
    [g.contentType, g.changes.map((e) => e.type), g.meaningful],
    ["stub_fallback", ["substance_changed"], true],
  );
});

test("connections are referential or temporal, each in its own shape", () => {
  const past = ["1", "Harbor Commission", "3/2/2026", null, "11"];
  const withMinutes = ["2", "Select Board", "3/4/2026", null, "21", "22"];
  const future = ["3", "Harbor Commission", "4/2/2026"];
  const r = assessChange(enc(calendarHtml([past])), enc(calendarHtml([past, withMinutes, future])), calCtx, R);
  assert.ok(r.connections.length >= 5);
  for (const c of r.connections) {
    if (c.connection === "referential")
      assert.deepEqual(Object.keys(c).sort(), ["connection", "from", "relation", "to"]);
    else
      assert.deepEqual(
        Object.keys(c)
          .filter((k) => k !== "why")
          .sort(),
        ["at", "connection", "expectedBy", "from", "relation", "to"],
      );
  }
  const rel = new Set(r.connections.map((c) => `${c.connection}:${c.relation}`));
  for (const x of [
    "referential:is_the_agenda_for",
    "referential:is_the_minutes_of",
    "referential:held_by",
    "temporal:minutes_published_after",
    "temporal:minutes_not_yet_published",
    "temporal:agenda_not_yet_published",
  ])
    assert.ok(rel.has(x), x);
});

// canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
test("a confirmation states what was verified unchanged, even beside changes; a read that found nothing is a failed reader", () => {
  const rows = [ROW, ["2", "Select Board", "3/4/2026"]];
  const r = assessChange(enc(calendarHtml(rows)), enc(calendarHtml([[...ROW, "CANCELLED"], rows[1] ?? []])), calCtx, R);
  assert.equal(r.verdict, "changed");
  assert.equal(r.confirmation?.kind, "type_confirmed");
  if (r.confirmation?.kind === "type_confirmed")
    assert.deepEqual([r.confirmation.detail.entries, r.confirmation.detail.intact], [2, 1]);
  assert.equal(
    assessChange(enc(calendarHtml(rows)), enc(calendarHtml(rows)), calCtx, R).confirmation?.kind,
    "identical_bytes",
  );
  assert.equal(
    assessChange(enc(calendarHtml(rows, { state: "a" })), enc(calendarHtml(rows, { state: "b" })), calCtx, R)
      .confirmation?.kind,
    "same_substance",
  );
  const all = [
    [...ROW, "CANCELLED"],
    ["2", "Select Board", "3/4/2026", "CANCELLED"],
  ];
  assert.equal(assessChange(enc(calendarHtml(rows)), enc(calendarHtml(all)), calCtx, R).confirmation, null);
  for (const [a, b] of [
    [rows, []],
    [[], rows],
  ] as (string | null)[][][][]) {
    const f = assessChange(enc(calendarHtml(a ?? [])), enc(calendarHtml(b ?? [])), calCtx, R);
    assert.deepEqual(
      [f.verdict, f.meaningful, f.changes, f.connections, f.confirmation],
      ["changed", null, [], [], undefined],
    );
  }
});

// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
test("the answer carries the stack's profile always, and the content type once that layer is reached", () => {
  const same = assessChange(enc(CAL), enc(CAL), calCtx, R);
  assert.equal(same.profile.handler, "aspnet_webforms");
  assert.equal(same.profile.at, NOW);
  assert.ok(!("contentType" in same));
  const ch = assessChange(enc(CAL), enc(calendarHtml([ROW, ["2", "S", "3/9/2026"]])), calCtx, R);
  assert.equal(ch.contentType, "stub_meetings");
});

// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
// canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
test("only a certain shell is unwatchable; a possible or likely one, and markup-free text, go on through the layers", () => {
  const serverPage = (marker: string): string =>
    `<html><head><script id="${marker}"></script></head><body><main>${Array.from({ length: 30 }, (_, i) => `<p>SERVERTEXT-${i} the council met and heard item ${i}.</p>`).join("")}</main></body></html>`;
  const one = serverPage("__NEXT_DATA__");
  assert.equal(stacks.identify({ text: one }).confidence, "possible");
  const r = assessChange(enc(one), enc(one.replace("heard item 3", "heard item 3 again")), { now: NOW }, R);
  assert.notEqual(r.verdict, "unwatchable");
  assert.notEqual(r.stoppedAt, "stack");
  assert.equal(assessChange(enc(one), enc(one), { now: NOW }, R).verdict, "identical");
  const two = one.replace("<main>", '<main data-reactroot="">');
  assert.equal(stacks.identify({ text: two }).confidence, "likely");
  assert.notEqual(assessChange(enc(two), enc(two.replace("item 3", "item 4")), { now: NOW }, R).verdict, "unwatchable");
  const csv = (n: number): string => Array.from({ length: 400 }, (_, i) => `row ${i},${i * n},value`).join("\n");
  const prose = (n: number): string => `Minutes ${n}. ${"The council heard the item and adjourned. ".repeat(80)}`;
  for (const mk of [csv, prose])
    assert.notEqual(assessChange(enc(mk(1)), enc(mk(2)), { now: NOW }, R).stoppedAt, "stack");
  // the verdict gates watching, never reading: a shell is read like any text
  const shell = readText(shellHtml("1"), { view: EMPTY }, R);
  assert.ok(shell.determined && shell.stack.shell === true && shell.classification.type.key === "stub_fallback");
  // the conservative handler reports a change in what looks like navigation; a likely stack never says unchanged
  const plain = (nav: string): string =>
    `<html><body><nav>${nav}</nav><p>The harbor.</p><a href="/">h</a></body></html>`;
  const c = assessChange(enc(plain("Home")), enc(plain("Home | News")), { now: NOW }, R);
  assert.deepEqual([c.profile.handler, c.verdict], ["conservative", "changed"]);
  const n = (v: string): string => `<html><body><script nonce="${v}"></script><p>x</p><a href="/">h</a></body></html>`;
  assert.equal(assessChange(enc(n("aaa")), enc(n("bbb")), { now: NOW }, R).verdict, "unchanged");
  const likely = (v: string): string =>
    `<html><body><input name="__EVENTTARGET" value="${v}"><p>x</p><a href="/">h</a></body></html>`;
  const l = assessChange(enc(likely("1")), enc(likely("2")), aspHeader, R);
  assert.deepEqual([l.verdict, l.why], ["undetermined", "stack_not_certain"]);
});

test("the same bytes and context give the same answer", () => {
  const a = enc(calendarHtml([["1", "Harbor Commission", "3/2/2026"]]));
  const b = enc(
    calendarHtml([
      ["1", "Harbor Commission", "3/2/2026"],
      ["2", "S", "3/9/2026"],
    ]),
  );
  assert.deepEqual(assessChange(a, b, calCtx, R), assessChange(a, b, calCtx, R));
  for (const t of [PA_ITEMS, CAL, "plain", { document: PA_ITEMS, pages: PA_ITEMS_PAGES }])
    assert.equal(
      JSON.stringify(readText(t, { view: PA, at: NOW }, R)),
      JSON.stringify(readText(t, { view: PA, at: NOW }, R)),
    );
});

// canon:dr9exe — From capture to reading
test("reading refuses when no honest reading may be produced, and says which", () => {
  const none = readText("", { view: PA }, R);
  assert.deepEqual([none.determined, none.partial, none.why], [false, false, "no_text"]);
  for (const x of [undefined, null, 7, {}]) assert.equal(readText(x, {}, R).determined, false);
  const undecoded = readText({ pages: [], undetermined: [{ reason: "no_tounicode", count: 40 }] }, { view: PA }, R);
  assert.deepEqual(
    [undecoded.determined, undecoded.why, undecoded.reasons],
    [false, "text_undetermined", ["no_tounicode"]],
  );
  const mostly = readText(
    { document: "Harbor", counts: { undetermined: 50 }, undetermined: [{ reason: "encrypted" }] },
    {},
    R,
  );
  assert.deepEqual([mostly.determined, mostly.partial, mostly.why], [false, true, "mostly_undetermined"]);
  assert.equal(readText({ document: "Harbor", counts: { undetermined: 6 } }, {}, R).determined, true);
  const nothing = readText(
    { document: "", pages: [{ page: 0, text: "" }], undetermined: [{ reason: "no_text_layer" }] },
    {},
    R,
  );
  assert.deepEqual([nothing.determined, "parsed" in nothing], [false, false]);
});

test("a determined reading carries its decode, where the text came from, the stack, the classification, and the reading or why not", () => {
  const r = readText({ document: PA_ITEMS, pages: PA_ITEMS_PAGES }, { view: PA, at: "2026-03-03T00:00:00Z" }, R);
  assert.ok(r.determined);
  assert.deepEqual(
    [r.partial, r.textFrom, r.parseError, r.positionParts, r.positionWhy, r.why],
    [false, "document", null, 3, null, "full_decode"],
  );
  assert.equal(r.classification.type, stubItems);
  assert.deepEqual(r.stack, stacks.identify({ text: PA_ITEMS }));
  assert.deepEqual(keys(r.parsed), ["PA-101", "PA-102", "PA-103"]);
  const part = readText({ document: PA_ITEMS, counts: { undetermined: 3 } }, { view: PA }, R);
  assert.deepEqual([part.partial, part.why], [true, "partial_decode"]);
  const s = readText("plain words", {}, R);
  assert.ok(s.determined);
  assert.deepEqual(
    [s.textFrom, s.positionParts, s.classification.type, s.parsed, s.positionWhy],
    ["string", 0, stubFallback, { entities: [] }, "bare_string"],
  );
  const pages = readText({ pages: PA_ITEMS_PAGES }, { view: PA }, R);
  assert.ok(pages.determined && pages.textFrom === "pages" && pages.positionParts === 3);
  const thrower: ContentType = {
    ...stubItems,
    key: "stub_throws",
    detect: (c) =>
      c.text.includes("THROWS") ? { match: true, confidence: "certain" } : { match: false, confidence: "none" },
    parse: () => {
      throw new Error("bad page");
    },
  };
  const t = readText("THROWS here", {}, withStubs(thrower));
  assert.ok(t.determined);
  assert.deepEqual([t.parsed, t.parseError], [null, "reader_threw"]);
});

// canon:dr9exe — From capture to reading
test("a decoded character is a glyph, and a size refusal is read as one, with the file's size and the limit", () => {
  const spaced = { document: `ab${" ".repeat(1000)}`, counts: { undetermined: 600 } };
  assert.equal(flattenText(spaced).chars, 2);
  const r = readText(spaced, {}, R);
  assert.deepEqual([r.determined, r.partial, r.chars, r.undetermined], [false, true, 2, 600]);
  const real = readText({ document: "ab".repeat(700) + " ".repeat(1000), counts: { undetermined: 600 } }, {}, R);
  assert.deepEqual([real.determined, real.partial, real.chars], [true, true, 1400]);
  assert.equal(flattenText("a\u{1F600}b").chars, 3);
  assert.equal(flattenText("a \t\n\r\v\f\u00a0\u2003\u3000\ufeffb").chars, 2);
  assert.equal(flattenText("a\ufffd\u0000b\ufffd").chars, 2);
  assert.equal(readText("   \n\t  ", {}, R).determined, false);
  const size = 44732492;
  const bound = 33554432;
  const guard = { ok: false, why: "over_size_bound", size, bound };
  const sized = readText(
    { document: "", undetermined: [{ why: "over_size_bound", guard }], counts: { undetermined: 1 } },
    {},
    R,
  );
  assert.deepEqual([sized.determined, sized.why, sized.sizeRefusal], [false, "size_refused", { size, bound }]);
  assert.deepEqual(flattenText({ document: "", undetermined: [{ why: "over_size_bound", guard }] }).reasons, [
    "over_size_bound",
  ]);
  const part = readText(
    {
      document: "some text that was read",
      undetermined: [{ why: "over_size_bound", guard }],
      counts: { undetermined: 1 },
    },
    {},
    R,
  );
  assert.deepEqual([part.determined, part.sizeRefusal], [true, { size, bound }]);
});

test("the reader is handed a total locator built from the supplied segment map, and places references only there", () => {
  let handed: ((o: number) => unknown) | null = null;
  const probe: ContentType = {
    ...stubItems,
    key: "stub_locate_probe",
    detect: (c) =>
      c.text.includes("PROBE") ? { match: true, confidence: "certain" } : { match: false, confidence: "none" },
    parse: (c) => {
      handed = c.locate;
      return stubItems.parse?.(c) ?? { entities: [] };
    },
  };
  const P = withStubs(probe);
  const supplied = {
    pages: [
      { page: 0, text: "PROBE PA-101" },
      { page: 1, text: "" },
      { page: 2, text: "PA-102 PA-101" },
    ],
  };
  const r = readText(supplied, { view: PA }, P);
  const flat = flattenText(supplied);
  const own = makeLocator(flat.segments);
  const h = handed as unknown as (o: number) => unknown;
  for (let i = -2; i < flat.text.length + 3; i++) assert.deepEqual(h(i), own(i));
  for (const x of [Number.NaN, Number.POSITIVE_INFINITY]) assert.equal(h(x), null);
  const first = parsedOf(r)?.entities.find((e) => e.key === "PA-101");
  assert.deepEqual(first?.source, { kind: "pdf-page", ref: null, page: 0, rect: null });
  assert.deepEqual(
    first?.occurrences?.map((s) => (s?.kind === "pdf-page" ? s.page : null)),
    [0, 2],
  );
  readText("PROBE PA-101", { view: PA }, P);
  assert.equal((handed as unknown as (o: number) => unknown)(0), null);
});

test("a bare string flattens to itself; a document is preferred, with a segment map only when its items join to it byte for byte", () => {
  for (const s of ["  Harbor notes \n two ", ""]) {
    const f = flattenText(s);
    assert.deepEqual(
      [f.text, f.source, f.segments, f.undetermined, f.reasons, f.positionWhy],
      [s, "string", [], 0, [], "bare_string"],
    );
  }
  const ok = flattenText({
    document: "a\nb",
    pages: [
      { page: 0, text: "a" },
      { page: 1, text: "" },
      { page: 2, text: "b" },
    ],
  });
  assert.deepEqual([ok.text, ok.source], ["a\nb", "document"]);
  assert.deepEqual(
    ok.segments.map((s) => [s.start, s.end, s.source.kind === "pdf-page" ? s.source.page : -1]),
    [
      [0, 1, 0],
      [2, 3, 2],
    ],
  );
  const bad = flattenText({
    document: "a b",
    pages: [
      { page: 0, text: "a" },
      { page: 1, text: "b" },
    ],
  });
  assert.deepEqual([bad.segments, bad.positionWhy], [[], "document_not_pages_joined"]);
  assert.equal(
    flattenText({
      document: "x\ny",
      paragraphs: [
        { para: 0, text: "x" },
        { para: 1, text: "z" },
      ],
    }).positionWhy,
    "document_not_paragraphs_joined",
  );
  assert.deepEqual(
    flattenText({
      document: "x\ny",
      paragraphs: [
        { para: 0, text: "x" },
        { para: 1, text: "y" },
      ],
    }).segments.map((s) => s.source),
    [
      { kind: "doc-para", ref: null, para: 0, run: null },
      { kind: "doc-para", ref: null, para: 1, run: null },
    ],
  );
  assert.equal(flattenText({ document: "only" }).positionWhy, "document_without_items");
  assert.equal(flattenText(null).positionWhy, "nothing_supplied");
  const p = flattenText({
    pages: [
      { page: 0, text: "one" },
      { page: 1, text: "" },
      { page: 2, text: "three" },
    ],
  });
  assert.deepEqual([p.text, p.source], ["one\nthree", "pages"]);
  assert.deepEqual(
    p.segments.map((s) => s.source),
    [
      { kind: "pdf-page", ref: null, page: 0, rect: null },
      { kind: "pdf-page", ref: null, page: 2, rect: null },
    ],
  );
  const q = flattenText({
    paragraphs: [
      { para: 0, text: "x", ref: "¶1" },
      { para: 1, text: "" },
      { para: 4, text: "y" },
    ],
  });
  assert.deepEqual(
    q.segments.map((s) => s.source),
    [
      { kind: "doc-para", ref: "¶1", para: 0, run: null },
      { kind: "doc-para", ref: null, para: 4, run: null },
    ],
  );
  const unnamed = flattenText({ pages: [{ text: "a" }] });
  assert.deepEqual([unnamed.segments, unnamed.positionWhy], [[], "items_without_index"]);
});

test("undetermined is the producer's stated count, else summed from its markers, never invented; the locator is total", () => {
  assert.equal(
    flattenText({ document: "a", counts: { undetermined: 7 }, undetermined: [{ count: 99 }] }).undetermined,
    7,
  );
  assert.equal(
    flattenText({ document: "a", undetermined: [{ count: 3 }, {}, { count: 2, reason: "r" }] }).undetermined,
    6,
  );
  assert.equal(flattenText({ document: "aaaa" }).undetermined, 0);
  assert.deepEqual(
    flattenText({ document: "a", undetermined: [{ reason: "x" }, { reason: "x" }, { reason: "y" }] }).reasons,
    ["x", "y"],
  );
  const locate = makeLocator(
    flattenText({
      pages: [
        { page: 0, text: "ab" },
        { page: 1, text: "cd" },
      ],
    }).segments,
  );
  for (const x of [Number.NaN, Number.POSITIVE_INFINITY, -1, 2, 5, 99]) assert.equal(locate(x), null);
  const page = (o: number): number => {
    const s = locate(o);
    return s && s.kind === "pdf-page" ? s.page : -1;
  };
  assert.deepEqual([page(0), page(1), page(3), page(4)], [0, 0, 1, 1]);
  assert.equal(makeLocator([])(0), null);
});

test("a position is only what the locator returned, one entity per reference with every occurrence, none with no structure", () => {
  const bare = parsedOf(readText(PA_ITEMS, { view: PA }, R));
  for (const e of bare?.entities ?? []) {
    assert.ok(!("source" in e));
    for (const o of e.occurrences ?? []) assert.equal(o, null);
  }
  const supplied = { document: PA_ITEMS, pages: PA_ITEMS_PAGES };
  const flat = flattenText(supplied);
  const locate = makeLocator(flat.segments);
  const placed = parsedOf(readText(supplied, { view: PA }, R));
  for (const e of placed?.entities ?? []) assert.deepEqual(e.source, locate(flat.text.indexOf(e.key)));
  const e101 = placed?.entities.filter((e) => e.key === "PA-101") ?? [];
  assert.equal(e101.length, 1);
  const pageOf = (s: SourceRef | null | undefined): number | null => (s?.kind === "pdf-page" ? s.page : null);
  assert.deepEqual([pageOf(e101[0]?.source), e101[0]?.occurrences?.map(pageOf)], [0, [0, 2]]);
  assert.ok(placed?.entities.filter((e) => e.key !== "PA-101").every((e) => !("occurrences" in e)));
  const e = entity("k", "item", "k", {}, null);
  assert.ok(!("source" in e));
  readAgain(e, null);
  assert.deepEqual(e.occurrences, [null, null]);
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
test("the shared helpers take every local fact from the view they are given; with none, from every held profile but a test one", () => {
  const cites = "Bylaw No. 2041 T.B.S. amends P.A.C. Section 4.12; Ordinance No. l204 and L.M.C. Section 9.1 apply.";
  const enact = (v: typeof PA): string[] =>
    allMatches(enactmentPatterns(v), cites).map(
      (h) => `${h.tag.kind}:${enactmentNumber(h.tag.forms, h.m.groups?.num)}`,
    );
  assert.deepEqual(enact(PA), ["bylaw:2041"]);
  assert.deepEqual(enact(LK), ["ordinance:L204"]);
  assert.deepEqual(enact(EMPTY), []);
  const codes = (v: typeof PA): string[] =>
    allMatches(codePatterns(v), cites).map((h) => `${h.tag.key}:${h.m.groups?.sec}`);
  assert.deepEqual([codes(PA), codes(LK), codes(EMPTY)], [["pac:4.12"], ["lmc:9.1"], []]);
  assert.deepEqual(
    [practiceValue(PA, "minutes_due_days")?.value, practiceValue(LK, "minutes_due_days")?.value],
    [10, 30],
  );
  assert.equal(practiceValue(EMPTY, "minutes_due_days"), null);
  assert.equal(anyMatch(vocabPatterns(PA, "furniture"), "Town of Port Alder"), true);
  assert.equal(anyMatch(vocabPatterns(LK, "furniture"), "Town of Port Alder"), false);
  assert.deepEqual(vocabulary(EMPTY, "furniture"), []);
  const items = (v: typeof PA): string[] => keys(parsedOf(readText(PA_ITEMS, { view: v }, R)));
  assert.deepEqual([items(PA), items(LK), items(EMPTY)], [["PA-101", "PA-102", "PA-103"], [], []]);
  const direct = stubItems.parse?.({
    text: PA_ITEMS,
    view: EMPTY,
    pages: [],
    at: null,
    locate: () => null,
    alsoSatisfies: () => [],
    supplied: null,
  });
  assert.equal(direct?.referencesWhy, "no_file_number_form");
  assert.deepEqual(heldView(), HELD);
  assert.deepEqual(
    parsedOf(readText(PA_ITEMS, {}, R))?.entities,
    parsedOf(readText(PA_ITEMS, { view: HELD }, R))?.entities,
  );
  assert.ok(!vocabulary(heldView(), "file_numbers").some((e) => /PA-/.test(e.pattern?.re ?? "")));
  const broken = {
    vocabulary: { furniture: [{ pattern: { re: "(" } }, { pattern: { re: "^ok$" } }] },
  } as unknown as typeof PA;
  assert.equal(vocabPatterns(broken, "furniture").length, 1);
});

/** A text of about `n` characters of numbered whole lines. */
const lines = (n: number): string => {
  const rows: string[] = [];
  for (let c = 0, i = 0; c < n; i++) {
    const r = `line ${i} of the record ${"w".repeat(30 + (i % 7))}`;
    rows.push(r);
    c += r.length + 1;
  }
  return rows.join("\n");
};
const MB = 1024 * 1024;

interface Handed {
  key: string;
  len: number;
  text: string;
  window: ClassifyContext["window"];
  work: ClassifyContext["work"];
}
function scanTypes(handed: Handed[]): ContentType[] {
  const scan = (key: string, marker: string, confidence: "certain" | "likely"): ContentType => ({
    key,
    version: 1,
    watching: "substance",
    detect(ctx) {
      handed.push({ key, len: ctx.text.length, text: ctx.text, window: ctx.window, work: ctx.work });
      if (ctx.work) ctx.work.chars += ctx.text.length;
      return ctx.text.includes(marker) ? { match: true, confidence } : { match: false, confidence: "none" };
    },
    parse: (ctx) => ({ entities: [], readBy: key, textLen: ctx.text.length }),
  });
  return [
    scan("r9_a", "R9-A", "certain"),
    scan("r9_page", "SERVERTEXT-29", "certain"),
    scan("r9_s1", "NEVER-1", "likely"),
    scan("r9_s2", "NEVER-2", "likely"),
    {
      key: "r9_fallback",
      version: 1,
      fallback: true,
      watching: "substance",
      detect: () => ({ match: false, confidence: "none" }),
      parse: (ctx) => ({ entities: [], textLen: ctx.text.length }),
    },
  ];
}

test("every kind of text over the bound is classified from the stated view, every detect handed it, the parse the whole text", async () => {
  const handed: Handed[] = [];
  const reg = contentRegistry();
  for (const t of scanTypes(handed)) reg.register(t);
  const big = `${lines(4 * MB)}\nR9-A at the end`;
  for (const supplied of [
    big,
    { pages: [{ page: 0, text: big }] },
    { paragraphs: [{ para: 0, text: big }] },
    { document: big },
  ]) {
    handed.length = 0;
    const r = readText(supplied, { view: EMPTY }, { stacks, types: reg });
    assert.ok(r.determined);
    const co = r.classifiedOver;
    assert.ok(co);
    assert.deepEqual([co.of, co.sheetHeads, co.headsUsed], [big.length, [], false]);
    assert.ok(co.chars <= classifyLimits.view.view && co.chars > 0);
    assert.ok(handed.length >= 1 && handed.every((h) => h.len === co.chars));
    assert.equal(r.classification.type.key, "r9_a");
    assert.equal(r.parsed?.textLen, big.length);
  }
  const at = lines(classifyLimits.wholeMax).slice(0, classifyLimits.wholeMax);
  handed.length = 0;
  assert.equal("classifiedOver" in reg.classify({ text: at, view: EMPTY }), false);
  assert.ok(handed.every((h) => h.text === at));
  assert.ok("classifiedOver" in reg.classify({ text: `${at}x`, view: EMPTY }));
  const sync = reg.classify({ text: big, view: EMPTY });
  const twin = await reg.classifyYielding({ text: big, view: EMPTY }, () => new Promise((go) => setImmediate(go)));
  assert.deepEqual(twin, sync);
});

test("each detect is handed the view's window and one shared work count, and a runaway detect stops the types after it", () => {
  const handed: Handed[] = [];
  const reg = contentRegistry();
  for (const t of scanTypes(handed)) reg.register(t);
  for (const text of ["a-".repeat(200_000), lines(5 * MB), "<div".repeat(60_000)]) {
    handed.length = 0;
    const r = reg.classify({ text, view: EMPTY });
    const view = r.classifiedOver ? r.classifiedOver.chars : text.length;
    assert.equal(handed.length, 4);
    for (const h of handed) {
      assert.equal(h.len, view);
      assert.deepEqual(h.window, { from: 0, to: view, of: text.length });
      assert.equal(h.work, handed[0]?.work);
    }
    assert.equal(r.work.limit, classifyLimits.workFactor * view * 5);
    assert.equal(r.work.chars, handed.length * view);
    assert.equal(r.work.stoppedBefore, null);
  }
  const runaway: ContentType = {
    key: "r9_s1",
    version: 1,
    watching: "substance",
    detect(ctx) {
      handed.push({ key: "r9_s1", len: ctx.text.length, text: "", window: ctx.window, work: ctx.work });
      if (ctx.work) ctx.work.chars += 60 * ctx.text.length;
      return { match: false, confidence: "none" };
    },
  };
  assert.equal(reg.register(runaway).ok, true);
  const text = lines(100_000);
  handed.length = 0;
  const x = reg.classify({ text, view: EMPTY });
  assert.deepEqual(
    handed.map((h) => h.key),
    ["r9_a", "r9_page", "r9_s1"],
  );
  assert.equal(x.work.stoppedBefore, "r9_s2");
  assert.ok(x.work.chars > x.work.limit);
  handed.length = 0;
  const w = reg.classify({ text: `${text}\nR9-A`, view: EMPTY });
  assert.equal(w.type.key, "r9_a");
  assert.deepEqual(
    handed.map((h) => h.key),
    ["r9_a", "r9_page", "r9_s1"],
  );
  assert.equal(w.work.stoppedBefore, "r9_s2");
});

test("the yielding classification yields before each detect over 256 KiB and not at or under it, and answers as the other", async () => {
  const handed: Handed[] = [];
  const reg = contentRegistry();
  for (const t of scanTypes(handed)) reg.register(t);
  for (const [n, want] of [
    [classifyLimits.yieldAt - 1, 0],
    [classifyLimits.yieldAt, 0],
    [classifyLimits.yieldAt + 1, 5],
  ] as const) {
    const text = "x".repeat(n);
    let yields = 0;
    const r = await reg.classifyYielding({ text, view: EMPTY }, () => {
      yields++;
    });
    assert.equal(yields, want);
    assert.deepEqual(r, reg.classify({ text, view: EMPTY }));
  }
  const text = "x".repeat(classifyLimits.yieldAt + 1);
  for (const y of [
    undefined,
    () => {
      throw new Error("x");
    },
    () => Promise.reject(new Error("x")),
  ])
    assert.deepEqual(await reg.classifyYielding({ text, view: EMPTY }, y), reg.classify({ text, view: EMPTY }));
});

test("the classification view cuts a long line at its size, never splits a pair, puts heads before windows, and keeps the last window", () => {
  const limits = { view: 700, head: 101, slack: 10, windows: 3, window: 121, sheetHeads: 150, sheetHead: 60 };
  const long = "😀".repeat(5000);
  const v = classificationView(long, null, limits);
  for (const w of v.windows) {
    assert.ok(w.to - w.from <= 121);
    assert.ok(!/[\uDC00-\uDFFF]/.test(long[w.from] ?? "") && !/[\uD800-\uDBFF]/.test(long[w.to - 1] ?? ""));
  }
  assert.equal(v.windows[v.windows.length - 1]?.to, long.length);
  assert.ok(v.view.length <= 700);
  const rows = Array.from({ length: 400 }, (_, i) => `row${i}`).join("\n");
  const sheets = [
    { text: rows.slice(0, 1500) },
    { text: "" },
    { text: `S2-first\n${rows.slice(0, 900)}` },
    { text: `S3-first\n${rows.slice(0, 900)}` },
  ];
  const doc = sheets
    .map((s) => s.text)
    .filter(Boolean)
    .join("\n");
  const tight = classificationView(doc, sheets, { ...limits, view: 480 });
  assert.ok(tight.view.length <= 480);
  assert.deepEqual([tight.headsUsed, tight.sheetHeads], [false, []]);
  const roomy = classificationView(doc, sheets, limits);
  assert.deepEqual([roomy.headsUsed, roomy.sheetHeads.length], [true, 2]);
  assert.ok(roomy.view.includes("S2-first") && roomy.view.includes("S3-first"));
  // the view of a 6 MB sheet: its head, whole-line windows in each tenth, the last line last
  const sheet = lines(6 * MB);
  const co = classificationView(sheet, [{ text: sheet }]);
  assert.ok(co.chars <= classifyLimits.view.view);
  assert.equal(co.windows.length, classifyLimits.view.windows);
  assert.ok(co.view.endsWith(sheet.slice(sheet.lastIndexOf("\n") + 1)));
  for (const w of co.windows)
    assert.ok((w.from === 0 || sheet[w.from - 1] === "\n") && (w.to === sheet.length || sheet[w.to] === "\n"));
  for (let k = 0; k < 10; k++)
    assert.ok(co.windows.some((w) => w.from >= (k * sheet.length) / 10 && w.from < ((k + 1) * sheet.length) / 10));
  assert.equal(co.view, [sheet.slice(0, co.headChars), ...co.windows.map((w) => sheet.slice(w.from, w.to))].join("\n"));
});
