import assert from "node:assert/strict";
import { test } from "node:test";
import {
  classifyReference,
  fetchPolicy,
  fetchPriority,
  fragmentOf,
  linkTypes,
  linkWrapper,
  normalizeAddress,
  normalizeCitation,
  originOf,
  type PartRecord,
  partFetchSpread,
  type Reference,
  readLinkWrapper,
  reusableKinds,
  reuseDecision,
} from "../contract.ts";
import { BASE, isPublic } from "./support.ts";

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
test("normalizeAddress lowers scheme and host, drops fragment and default port, sorts the query, touches nothing else", () => {
  assert.equal(
    normalizeAddress("HTTPS://Example.ORG:443/A/b/?z=1&a=2&a=1#frag"),
    "https://example.org/A/b/?a=1&a=2&z=1",
  );
  assert.equal(normalizeAddress("http://Example.org:80/x"), "http://example.org/x");
  assert.equal(normalizeAddress("https://example.org:8443/x"), "https://example.org:8443/x");
  assert.equal(normalizeAddress("https://example.org/x/"), "https://example.org/x/");
  assert.equal(
    normalizeAddress("https://example.org/x?v=3&q=a+b&r=a%20b&flag"),
    "https://example.org/x?flag&q=a+b&r=a%20b&v=3",
  );
  assert.equal(normalizeAddress("https://h/V.ashx?M=F&ID=1&GUID=g"), "https://h/V.ashx?GUID=g&ID=1&M=F");
  assert.equal(normalizeAddress("  not a url  "), "not a url");
});

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
test("normalizeCitation keeps the trimmed, non-empty fragment on the normalized address", () => {
  assert.equal(
    normalizeCitation("HTTPS://Example.org:443/r?b=1&a=2#findings"),
    "https://example.org/r?a=2&b=1#findings",
  );
  assert.notEqual(normalizeCitation("https://e.org/r#findings"), normalizeCitation("https://e.org/r#method"));
  assert.equal(normalizeCitation("https://e.org/r#  sec  "), "https://e.org/r#sec");
  assert.equal(normalizeCitation("https://e.org/r#"), "https://e.org/r");
  assert.equal(normalizeCitation("https://e.org/r#   "), "https://e.org/r");
  assert.equal(normalizeCitation("https://e.org/r"), "https://e.org/r");
  assert.equal(fragmentOf("https://e.org/r# sec "), "sec");
  assert.equal(fragmentOf("https://e.org/r#"), null);
  assert.equal(fragmentOf("https://e.org/r"), null);
});

test("originOf: the same host, the same site approximately by the last two labels, another party otherwise", () => {
  assert.deepEqual(originOf("https://WWW.Example.org/x", "www.example.ORG"), {
    origin: "same_host",
    host: "www.example.org",
  });
  assert.deepEqual(originOf("https://cdn.example.org/x", "www.example.org"), {
    origin: "same_site",
    host: "cdn.example.org",
    approximate: true,
  });
  assert.deepEqual(originOf("https://a.other.co.uk/x", "b.example.co.uk"), {
    origin: "same_site",
    host: "a.other.co.uk",
    approximate: true,
  });
  assert.deepEqual(originOf("https://other.net/x", "example.org"), { origin: "third_party", host: "other.net" });
  assert.deepEqual(originOf("not a url", "example.org"), { origin: "unknown", host: null });
  assert.deepEqual(originOf("https://x.org/", null), { origin: "third_party", host: "x.org" });
});

test("originOf: an IP address shares a site with no other address, and an address with no host is no one's", () => {
  assert.deepEqual(originOf("http://10.0.0.1/x", "192.168.0.1"), { origin: "third_party", host: "10.0.0.1" });
  assert.deepEqual(originOf("http://1.2.0.1/x", "example.0.1"), { origin: "third_party", host: "1.2.0.1" });
  assert.deepEqual(originOf("http://[::1]/x", "[::2]"), { origin: "third_party", host: "[::1]" });
  assert.deepEqual(originOf("http://10.0.0.1/x", "10.0.0.1"), { origin: "same_host", host: "10.0.0.1" });
  assert.deepEqual(originOf("mailto:a@b", null), { origin: "unknown", host: null });
  assert.deepEqual(originOf("mailto:a@b", ""), { origin: "unknown", host: null });
});

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("classifyReference resolves against its base, drops the fragment, and names each refusal", () => {
  assert.deepEqual(classifyReference("img/a.png#x", BASE, isPublic), {
    ok: true,
    url: "https://example.org/docs/img/a.png",
  });
  assert.deepEqual(classifyReference("JavaScript:x", BASE, isPublic), {
    ok: false,
    code: "refused_scheme",
    scheme: "javascript:",
    url: "JavaScript:x",
  });
  assert.deepEqual(classifyReference("https://[::1/x", BASE, isPublic), {
    ok: false,
    code: "unresolvable",
    final: true,
    url: "https://[::1/x",
  });
  for (const ref of [
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\x01javascript:alert(1)",
    "  data:x",
    "gopher://h/x",
    "vbscript:x",
    "intent://x",
    "jar:https://e.org/a!/b",
    "ftp://e.org/x",
  ]) {
    const c = classifyReference(ref, BASE, () => true);
    assert.equal(c.ok ? null : c.code, "refused_scheme", JSON.stringify(ref));
  }
  assert.equal((classifyReference("java\tscript:x", BASE, () => true) as { scheme?: string }).scheme, "javascript:");
  assert.deepEqual(classifyReference("HTTP://example.org/a", BASE, isPublic), {
    ok: false,
    code: "refused_locator",
    url: "http://example.org/a",
  });
  assert.deepEqual(classifyReference("https://localhost/a#b", BASE, isPublic), {
    ok: false,
    code: "refused_locator",
    url: "https://localhost/a",
  });
});

test("the link wrappers: an anchor stays itself, intra names its capture, deferred encodes, refused names nothing", () => {
  assert.equal(linkWrapper.anchor("#sec"), "#sec");
  assert.equal(linkWrapper.intra("a".repeat(64)), `about:capture#${"a".repeat(64)}`);
  const u = "https://e.org/a b?x=1&y=2#f";
  assert.equal(linkWrapper.deferred(u), `about:link#${encodeURIComponent(u)}`);
  assert.equal(linkWrapper.refused(), "about:link#refused");
  assert.deepEqual(linkTypes, ["anchor", "intra", "deferred", "refused"]);
  assert.deepEqual(Object.keys(linkWrapper).sort(), [...linkTypes].sort());
});

test("a lone surrogate in a deferred address is U+FFFD in the wrapper, never a throw, the same every call", () => {
  const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
  for (const u of [
    "\uD800",
    "\uDFFF",
    "a\uD800b",
    "a\uDC00\uD800b",
    "https://e.org/\uD83D",
    "https://e.org/\uDE00?q=\uD800#\uDC00",
  ]) {
    const w = linkWrapper.deferred(u);
    assert.equal(w, linkWrapper.deferred(u));
    assert.ok(w.includes("%EF%BF%BD"));
    assert.equal(w, `about:link#${encodeURIComponent(u.replace(lone, "\uFFFD"))}`);
  }
  assert.equal(linkWrapper.deferred("x\uD83D\uDE00"), `about:link#${encodeURIComponent("x\uD83D\uDE00")}`);
});

test("a wrapper reads back to its partition, and what is no wrapper reads as null", () => {
  const u = "https://e.org/a b";
  assert.deepEqual(readLinkWrapper(linkWrapper.deferred(u)), { type: "deferred", url: u });
  assert.deepEqual(readLinkWrapper(linkWrapper.refused()), { type: "refused" });
  assert.deepEqual(readLinkWrapper(linkWrapper.intra("ab")), { type: "intra", sha256: "ab" });
  assert.deepEqual(readLinkWrapper("#x"), { type: "anchor", fragment: "#x" });
  assert.deepEqual(readLinkWrapper("about:link#%E0%A4%A"), { type: "refused" });
  assert.equal(readLinkWrapper("https://e.org/"), null);
});

const ref = (kind: Reference["kind"], region: Reference["region"] = "body", collapsed?: boolean): Reference => ({
  ref: "/x",
  kind,
  where: "x",
  region,
  regionBasis: region === "body" ? "default" : "<nav>",
  ...(collapsed === undefined ? {} : { family: { size: 2, collapsed } }),
});

test("fetchPolicy and fetchPriority: what a faithful rendition needs, most necessary first", () => {
  assert.deepEqual(fetchPolicy(ref("image", "body", true), "same_host"), {
    fetch: false,
    code: "collapsed_srcset_family",
  });
  for (const k of ["stylesheet", "css-asset", "font", "icon"] as const)
    assert.deepEqual(fetchPolicy(ref(k, "furniture"), "third_party"), { fetch: true, why: "layout" });
  for (const k of ["script", "image", "media"] as const)
    assert.deepEqual(fetchPolicy(ref(k), "third_party"), { fetch: false, code: "third_party" });
  assert.deepEqual(fetchPolicy(ref("script", "furniture"), "same_site"), { fetch: true, why: "served_with_the_page" });
  assert.deepEqual(fetchPolicy(ref("image", "furniture"), "same_host"), { fetch: false, code: "outside_the_document" });
  assert.deepEqual(fetchPolicy(ref("media"), "unknown"), { fetch: true, why: "in_the_document" });
  const order = (["stylesheet", "css-asset", "icon", "image", "media", "script"] as const).flatMap((k) => [
    fetchPriority(ref(k)),
    fetchPriority(ref(k, "furniture")),
  ]);
  assert.deepEqual(
    order,
    [...order].sort((a, b) => a - b),
  );
  assert.equal(fetchPriority(ref("font")), fetchPriority(ref("css-asset")));
});

test("reuseDecision: furniture seen on enough pages within the window stands in; each refusal says why", () => {
  const now = Date.parse("2026-09-26T12:00:00Z");
  const k = {
    sha256: "c".repeat(64),
    documents: 2,
    lastFetched: "2026-09-26T06:00:00Z",
    stableSince: "2026-09-26T00:00:00Z",
  };
  assert.deepEqual(reusableKinds, ["stylesheet", "css-asset", "font", "icon"]);
  assert.deepEqual(reuseDecision(ref("stylesheet"), k, { now }), {
    reuse: true,
    fetchedAgeMs: 6 * 3600e3,
    stableForMs: 12 * 3600e3,
    changes: 0,
  });
  const why = (r: ReturnType<typeof reuseDecision>) => (r.reuse ? "reuse" : r.why);
  assert.equal(why(reuseDecision(ref("stylesheet"), null, { now })), "not_seen_before");
  assert.equal(why(reuseDecision(ref("image"), k, { now })), "evidence_is_always_fetched");
  assert.equal(why(reuseDecision(ref("icon"), { ...k, documents: 1 }, { now })), "not_yet_shared_across_documents");
  assert.equal(
    why(reuseDecision(ref("icon"), { ...k, documents: 1, documentsUndetermined: 1 }, { now })),
    "shared_across_documents_undetermined",
  );
  const { lastFetched: _, ...noFetch } = k;
  assert.equal(why(reuseDecision(ref("font"), noFetch, { now })), "no_fetch_record");
  assert.deepEqual(reuseDecision(ref("font"), k, { now, freshWindowMs: 3600e3 }), {
    reuse: false,
    why: "last_seen_served_too_long_ago",
    ageMs: 6 * 3600e3,
  });
  assert.equal(why(reuseDecision(ref("font"), k, { now, minDocuments: 3 })), "not_yet_shared_across_documents");
});

test("partFetchSpread states each clock apart and counts an unreadable instant as undetermined", () => {
  const base = {
    addressNorm: "",
    ref: "",
    kind: "image",
    via: "",
    from: null,
    depth: 1,
    region: "body",
    regionBasis: "",
  } as const;
  const part = (over: Partial<PartRecord>): PartRecord => ({
    ...base,
    url: "u",
    origin: "same_host",
    host: "h",
    consideredAt: "",
    ok: true,
    status: 200,
    ...over,
  });
  const s = partFetchSpread([
    part({ fetchedAt: "2026-01-01T00:00:10Z" }),
    part({ fetchedAt: "2026-01-01T00:00:00Z" }),
    part({ fetchedAt: "not a time" }),
    part({ ok: false, fetchedAt: "2020-01-01T00:00:00Z" }),
  ]);
  assert.deepEqual(s, {
    parts: 3,
    undetermined: 1,
    clocks: { capture: { parts: 2, earliest: "2026-01-01T00:00:00Z", latest: "2026-01-01T00:00:10Z", spanMs: 10_000 } },
    state: "one_clock",
    clock: "capture",
    earliest: "2026-01-01T00:00:00Z",
    latest: "2026-01-01T00:00:10Z",
  });
  assert.equal(partFetchSpread([]).state, "no_instants");
  const r = partFetchSpread([part({ fetchedThisCapture: false, reusedFromFetchedAt: null })]);
  assert.deepEqual([r.state, r.undetermined], ["no_instants", 1]);
});
