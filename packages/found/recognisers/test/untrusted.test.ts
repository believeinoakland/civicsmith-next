// Pages and texts written to mislead or to exhaust: the digests' work on shapes built to make patterns re-scan, the
// cheap layers settling before anything is decoded, recognition that is not fooled by another site's paths or a word
// in prose, captures in any declared encoding, a producer's counts checked where they enter, and every code an
// assessment, a type's judgment and a reader can answer with, named. Work on a hostile shape is compared with the work
// on an ordinary page of the same size measured in the same run, never with a fixed time.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Assessment,
  assessChange,
  type ChangeContext,
  type ClassifyContext,
  type ContentRegistry,
  type ContentType,
  compare,
  contentRegistry,
  contentTypes,
  digests,
  flattenText,
  type ReadContext,
  type Reading,
  type Recognisers,
  readText,
  type StackHandler,
  stackRegistry,
} from "../contract.ts";
import {
  calendarHtml,
  PA,
  PA_AGENDA,
  PA_BYLAW,
  PA_DIRECTORY,
  PA_MINUTES,
  PA_REPORT,
  PE,
  PE_POLICY,
  shellHtml,
} from "./fixtures.ts";
import { stubMeetings, withStubs } from "./stubs.ts";
import { calendarPage, enc, NOW, plainHtml, recognisers, wordpressArticle } from "./support.ts";

const stacks = stackRegistry();
const handler = (key: string): StackHandler => stacks.all().find((h) => h.key === key) as StackHandler;
const typeOf = (key: string): ContentType => contentTypes.find((t) => t.key === key) as ContentType;
const R = recognisers();

/** Milliseconds `f` takes, the least of three runs. */
function ms(f: () => unknown): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 3; i++) {
    const s = performance.now();
    f();
    best = Math.min(best, performance.now() - s);
  }
  return best;
}

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("a page's digests do work linear in its size, whatever shape it is given to make a pattern re-scan", () => {
  const size = 480_000;
  const fill = (unit: string): string => unit.repeat(Math.ceil(size / unit.length)).slice(0, size);
  const article = { locator: "https://news.test/2026/03/harbor/" };
  const ordinary = fill("<p>The harbor reopened today.</p>\n");
  const hostile = {
    "<input with no closing": fill("<input "),
    "view state names with no closing": fill('<input name="__VIEWSTATE" '),
    "values with no closing": fill('<input value="x" '),
    "<main> with no closing": fill("<main>"),
    "<article> with no closing": fill("<article>"),
    "<nav> with no closing": fill("<nav>"),
    "related blocks with no closing": fill('<div class="related">'),
    "asset paths with no version": fill("/wp-content/"),
    "asset queries with no version": fill("/wp-content/x?a&"),
    "nonce names with no closing": fill('name="_wpnonce" '),
  };
  for (const h of [handler("aspnet_webforms"), handler("wordpress"), handler("conservative")]) {
    const base = ms(() => digests(enc(ordinary), h, article));
    for (const [what, text] of Object.entries(hostile)) {
      const work = { chars: 0 };
      const took = ms(() => digests(enc(text), h, { ...article, work }));
      // A pattern re-scanning from every opening took a hundred seconds here; linear work is a small multiple.
      assert.ok(took <= 40 * base + 250, `${h.key}, ${what}: ${Math.round(took)} ms against ${Math.round(base)} ms`);
      assert.ok(work.chars > 0, `${h.key}, ${what}: the passes are counted`);
    }
  }
  // A large page with no closing tag at all is answered, never thrown on.
  const large = fill("<p>hello</p>").repeat(16);
  for (const h of [handler("aspnet_webforms"), handler("wordpress")])
    assert.equal(digests(enc(`<nav>${large}</nav>`), h, article).textual, true);
});

// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:f39rqx — How change is assessed, layer by layer
test("identical bytes and a stack short of certain are settled on the raw bytes, before anything is decoded or normalized", () => {
  const h = handler("aspnet_webforms");
  const a = enc(calendarPage([["1", "B", "3/3/2026"]]));
  const b = enc(calendarPage([["1", "C", "3/3/2026"]]));
  for (const [x, y, confidence, verdict] of [
    [a, a, "certain", "identical"],
    [a, b, "likely", "undetermined"],
    [a, b, "possible", "undetermined"],
  ] as const) {
    const work = { chars: 0 };
    const c = compare(x, y, h, { work }, confidence);
    assert.deepEqual([c.verdict, c.digests, c.applied, c.artifacts, work.chars], [verdict, null, [], [], 0]);
    assert.equal(c.identities.before === c.identities.after, verdict === "identical");
  }
  const work = { chars: 0 };
  const c = compare(a, b, h, { work }, "certain");
  assert.equal(c.verdict, "changed");
  assert.ok(c.digests && work.chars > 0);
  assert.deepEqual(c.identities, { before: c.digests.before.identity, after: c.digests.after.identity });
  // A spoofed header over a hostile capture is answered at once: nothing is normalized for an undetermined answer.
  const hostile = enc("<input ".repeat(30_000));
  const r = assessChange(
    hostile,
    enc(`${"<input ".repeat(30_000)}x`),
    { headers: { "x-powered-by": "ASP.NET" }, now: NOW },
    R,
  );
  assert.deepEqual([r.verdict, r.why], ["undetermined", "stack_not_certain"]);
});

const notWordPress = (body: string): string =>
  `<html><head><title>City notices</title></head><body><nav>Home</nav><p>${body}</p>` +
  `<img src="https://partner.example/wp-content/uploads/2024/05/a.jpg">` +
  `<img src="https://partner.example/wp-includes/images/b.png">` +
  `<article><h2>From our partner</h2><p>Read more.</p></article><footer>City Hall</footer></body></html>`;

// canon:yrvfxq — One confidence ladder for every axis: certain, likely, possible, none
// canon:t5wfrr — A recognizer that is not certain declines to narrow, and the conservative default applies
// canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
test("WordPress is certain only from this site's own references or its own generator, never from paths or words any page may carry", () => {
  const at = "https://city.example/2024/05/hearing/";
  const wp = (ctx: { text: string; locator?: string }) =>
    stacks.identify(ctx).considered.find((c) => c.key === "wordpress")?.confidence ?? "none";
  // another site's files, hotlinked
  assert.notEqual(wp({ text: notWordPress("x"), locator: at }), "certain");
  // the paths in prose
  assert.equal(wp({ text: "Attackers probe /wp-content/ and /wp-includes/ on every site.", locator: at }), "none");
  assert.equal(wp({ text: '<p>See "/wp-content/" and "/wp-includes/".</p>', locator: at }), "none");
  // another product's generator that names WordPress
  assert.equal(wp({ text: '<meta name="generator" content="Hugo; not WordPress">', locator: at }), "none");
  // this site's own references, relative, on its own host, in a CSS url(), and its own generator
  const own =
    '<link href="/wp-content/themes/a.css"><script src="https://www.city.example/wp-includes/js/b.js"></script>';
  assert.equal(wp({ text: own, locator: at }), "certain");
  assert.equal(wp({ text: "<div style=\"background:url('/wp-content/x.png')\"></div>", locator: at }), "likely");
  assert.equal(wp({ text: '<meta name="generator" content="WordPress 6.5">', locator: at }), "certain");
  // with no address, only a relative reference is the site's own
  assert.equal(wp({ text: '<link href="https://city.example/wp-content/a.css">' }), "none");
  // a change of substance on a page that is not WordPress is reported as a change, never confirmed as restyled
  const r = assessChange(
    enc(notWordPress("The hearing is on 3 June.")),
    enc(notWordPress("The hearing is CANCELLED.")),
    { locator: at, now: NOW },
    R,
  );
  assert.equal(r.verdict, "changed");
  assert.notEqual(r.confirmation?.kind, "same_substance");
  const n = assessChange(
    enc(notWordPress("x").replace("Home", "Home | News")),
    enc(notWordPress("x")),
    { locator: at, now: NOW },
    R,
  );
  assert.notEqual(n.verdict, "restyled");
});

const utf16 = (s: string): Uint8Array => {
  const out = new Uint8Array(2 + 2 * s.length);
  out[0] = 0xff;
  out[1] = 0xfe;
  for (let i = 0; i < s.length; i++) {
    out[2 + 2 * i] = s.charCodeAt(i) & 0xff;
    out[3 + 2 * i] = s.charCodeAt(i) >> 8;
  }
  return out;
};
const latin1 = (s: string): Uint8Array => new Uint8Array([...s].map((c) => c.charCodeAt(0)));

// canon:dr9exe — From capture to reading
test("a change assessment reads each capture in its declared encoding or by its byte-order mark, as the digests do", () => {
  const ctx: ChangeContext = { locator: "https://news.test/2026/03/harbor/", now: NOW };
  for (const code of [enc, utf16]) {
    const restyled = assessChange(
      code(wordpressArticle({ nav: "Home" })),
      code(wordpressArticle({ nav: "Home | Sports" })),
      ctx,
      R,
    );
    assert.deepEqual(
      [restyled.profile.handler, restyled.profile.confidence, restyled.verdict, restyled.why],
      ["wordpress", "certain", "restyled", "only_surroundings"],
    );
    const changed = assessChange(code(wordpressArticle()), code(wordpressArticle({ body: "It closed." })), ctx, R);
    assert.equal(changed.verdict, "changed");
  }
  // windows-1252: the type is handed the characters the page holds, never replacement characters
  const seen: string[] = [];
  const recorder: ContentType = {
    ...stubMeetings,
    key: "stub_recorder",
    detect: (c: ClassifyContext) =>
      c.text.includes("Café") ? { match: true, confidence: "certain" } : { match: false, confidence: "none" },
    parse: (c: ReadContext): Reading => {
      seen.push(c.text);
      return { entities: [] };
    },
    assess: (): Assessment => ({
      meaningful: false,
      significance: null,
      changes: [],
      confirmed: null,
      why: "calendar_unchanged",
    }),
  };
  const r = assessChange(
    latin1(plainHtml({ body: "Café one" })),
    latin1(plainHtml({ body: "Café two" })),
    { charset: "windows-1252", now: NOW },
    withStubs(recorder),
  );
  assert.equal(r.contentType, "stub_recorder");
  assert.equal(seen.length, 2);
  for (const t of seen) assert.ok(t.includes("Café") && !t.includes("\uFFFD"), t);
});

// canon:z4kz1j — Product packages are written in strict TypeScript
test("a producer's undetermined count is taken only when it is a whole number at least zero, else summed from its markers", () => {
  for (const bad of [Number.NaN, -1e9, -1, 1.5, Number.POSITIVE_INFINITY, "5000", null]) {
    const supplied = { document: "ab", undetermined: [{ count: 5000 }], counts: { undetermined: bad } };
    assert.equal(flattenText(supplied).undetermined, 5000, String(bad));
    const read = readText(supplied, { view: PA }, R);
    assert.deepEqual([read.determined, !read.determined && read.why], [false, "mostly_undetermined"], String(bad));
  }
  assert.equal(flattenText({ document: "ab", undetermined: [{ count: Number.NaN }, { count: -4 }] }).undetermined, 2);
  assert.equal(
    flattenText({ document: "ab", counts: { undetermined: 0 }, undetermined: [{ count: 9 }] }).undetermined,
    0,
  );
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("judging two calendars does work linear in their number of meetings", () => {
  const cal = (n: number) =>
    typeOf("meeting_calendar").parse?.({
      text: calendarHtml(
        Array.from({ length: n }, (_, i) => [String(i + 1), `Board ${i % 7}`, `3/${1 + (i % 28)}/2026`]),
      ),
      view: PA,
      pages: [],
      at: null,
      locate: () => null,
      alsoSatisfies: () => [],
      supplied: null,
    }) ?? { entities: [] };
  const small = cal(2_500);
  const large = cal(20_000);
  assert.equal(large.entities.length, 20_000);
  const judge = (r: Reading) => () => typeOf("meeting_calendar").assess?.(r, r, { view: PA, now: NOW });
  const a = ms(judge(small));
  const b = ms(judge(large));
  // Eight times the meetings: about eight times the work, where comparing each with each was sixty-four.
  assert.ok(b <= 24 * a + 100, `${Math.round(b)} ms for 20,000 against ${Math.round(a)} ms for 2,500`);
  assert.equal(judge(large)()?.why, "calendar_unchanged");
});

const ROW = ["1", "Harbor Commission", "3/2/2026", null, "11"];
const CAL_CTX = { locator: "https://r.test/Calendar.aspx", now: NOW, view: PA };

// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
test("every reason an assessment gives is reached, and named", () => {
  const cal = enc(calendarHtml([ROW]));
  const whyOf = (a: Uint8Array, b: Uint8Array, ctx: ChangeContext, rs: Recognisers = R) => {
    const r = assessChange(a, b, ctx, rs);
    assert.equal(r.trail[r.trail.length - 1]?.layer, r.stoppedAt);
    return r.why;
  };
  const throwing: ContentRegistry = {
    ...R.types,
    classify: () => {
      throw new Error("no classification");
    },
  };
  const only = (type: ContentType): Recognisers => {
    const types = contentRegistry();
    types.register(type);
    return { stacks: stackRegistry(), types };
  };
  const broken = (over: Partial<ContentType>): Recognisers => only({ ...stubMeetings, key: "stub_broken", ...over });
  const other = enc(calendarHtml([[...ROW.slice(0, 1), "Select Board", ...ROW.slice(2)]]));
  const got = {
    shell_captured: whyOf(enc(shellHtml("1")), enc(shellHtml("2")), { now: NOW }),
    not_compared: whyOf(null as unknown as Uint8Array, cal, CAL_CTX),
    same_bytes: whyOf(cal, cal, CAL_CTX),
    stack_not_certain: whyOf(enc("<main><p>a</p></main>"), enc("<main><p>b</p></main>"), {
      headers: { "x-powered-by": "ASP.NET" },
      now: NOW,
    }),
    only_machinery: whyOf(enc(calendarHtml([ROW], { state: "a" })), enc(calendarHtml([ROW], { state: "b" })), CAL_CTX),
    only_surroundings: whyOf(cal, enc(calendarHtml([ROW]).replace("site header", "new header")), CAL_CTX),
    type_undecided: whyOf(cal, other, CAL_CTX, { stacks: stackRegistry(), types: throwing }),
    reader_missing: whyOf(
      cal,
      other,
      CAL_CTX,
      only((({ parse: _unread, ...rest }) => rest)({ ...stubMeetings, key: "stub_unreadable" })),
    ),
    reader_failed: whyOf(
      cal,
      other,
      CAL_CTX,
      broken({
        parse: () => {
          throw new Error("no reading");
        },
      }),
    ),
    assess_failed: whyOf(
      cal,
      other,
      CAL_CTX,
      broken({
        assess: () => {
          throw new Error("no judgment");
        },
      }),
    ),
    reader_undecided: whyOf(cal, enc(calendarHtml([])), CAL_CTX),
    type_assessed: whyOf(cal, other, CAL_CTX),
  };
  assert.deepEqual(got, Object.fromEntries(Object.keys(got).map((k) => [k, k])));
});

const rc = (text: string, view = PA): ReadContext => ({
  text,
  view,
  pages: [],
  at: null,
  locate: () => null,
  alsoSatisfies: () => [],
  supplied: null,
});
const parse = (key: string, text: string, view = PA): Reading =>
  typeOf(key).parse?.(rc(text, view)) ?? { entities: [] };
const judge = (key: string, a: Reading, b: Reading, view = PA): Assessment["why"] | undefined =>
  typeOf(key).assess?.(a, b, { view, now: NOW }).why;

// canon:j44fan — Change kinds come from one shared catalog
test("every reason a built-in type's judgment gives is reached, and named", () => {
  const none: Reading = { entities: [] };
  const docs: [string, string, string, typeof PA][] = [
    ["meeting_calendar", "calendar", calendarHtml([ROW, ["2", "Select Board", "4/9/2026"]]), PA],
    ["meeting_agenda", "agenda", PA_AGENDA, PA],
    ["meeting_minutes", "minutes", PA_MINUTES, PA],
    ["staff_report", "report", PA_REPORT, PA],
    ["regulation", "instrument", PA_BYLAW, PA],
    ["staff_directory", "directory", PA_DIRECTORY, PA],
    ["policy", "policy", PE_POLICY, PE],
  ];
  for (const [key, name, text, view] of docs) {
    const r = parse(key, text, view);
    assert.equal(judge(key, r, r, view), `${name}_unchanged`, key);
    assert.equal(judge(key, none, r, view), `${name}_unread`, key);
  }
  const report = parse("staff_report", PA_REPORT);
  const advised = parse("staff_report", PA_REPORT.replace("Adopt Bylaw No. 2041", "Reject Bylaw No. 2041"));
  assert.equal(judge("staff_report", report, advised), "report_changes_and_recommendation");
  assert.equal(judge("generic", none, none), "substance_changed_undescribed");
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("every reason a reader or a detect gives for what it could not read is reached, and named", () => {
  assert.equal(typeOf("policy").detect({ text: "Just words here.", view: PE }).why, "no_series_line");
  const header = (text: string, view = PE) =>
    parse("policy", text, view) as Reading & {
      headerWhy?: string | null;
      header?: { missingWhy?: Record<string, string> } | null;
      responsibilitiesUnread?: readonly { why: string }[];
    };
  assert.equal(header(PE_POLICY, PA).headerWhy, "no_series_or_labels");
  assert.equal(header("Just words here.\nMore words.").headerWhy, "no_block");
  const missing = (from: string, to: string) => header(PE_POLICY.replace(from, to)).header?.missingWhy;
  assert.deepEqual(missing("In force from: 3 March 2025", "In force from:"), { effective: "nothing_beside" });
  assert.deepEqual(missing("In force from: 3 March 2025", "In force from: soon"), { effective: "no_date_beside" });
  assert.deepEqual(missing("HARBOUR STANDING ORDER", ""), { type: "no_series_named" });
  assert.deepEqual(
    header(PE_POLICY.replace(/Master 1\.[\s\S]*annually\./, "Nobody does anything here.")).responsibilitiesUnread?.map(
      (u) => u.why,
    ),
    ["table_no_action"],
  );
  // a calendar's meeting still to come, with no agenda yet
  const cal = parse("meeting_calendar", calendarHtml([["2", "Select Board", "4/9/2026"]]));
  const ahead = typeOf("meeting_calendar")
    .connections?.(cal, cal, { view: PA, now: NOW, changes: [] })
    .find((c) => c.connection === "temporal" && c.relation === "agenda_not_yet_published");
  assert.equal(ahead?.connection === "temporal" && ahead.why, "meeting_upcoming");
  // a directory past its limit of entries says it was cut
  const many = Array.from({ length: 10_050 }, (_, i) => `Person ${i} u${i}@city.gov`).join("\n");
  const signals = typeOf("staff_directory").detect({ text: `Staff Directory\n${many}`, view: PA }).signals ?? [];
  assert.ok(signals.some((s) => s.code === "addresses_at_one_domain_cut" && s.count === 10_000));
});
