// What others state, the lists a member is shown, and what each browser is asked for.
import assert from "node:assert/strict";
import test from "node:test";
import { CAPTURE_LIMITS } from "@civicsmith/intake-capture";
import { OWN_BROWSER_COSTS } from "@civicsmith/intake-member-sign-ins";
import {
  ALWAYS_TAKEN,
  cleanStated,
  GIVING_COSTS,
  isToolOrigin,
  largestOf,
  NEVER_TAKEN,
  PRESSED_FILE,
  parseTeamOrigin,
  parseToolVersion,
  TOOL_PERMISSIONS,
  type ToolBrowser,
  type ToolVersion,
  toolManifest,
} from "../contract.ts";

const BROWSERS: readonly ToolBrowser[] = ["chrome", "edge", "firefox", "safari"];

test("a version is one that every browser's manifest takes, and nothing else is", () => {
  for (const version of ["1", "0.1", "1.2.3.4", "65535.0"])
    assert.deepEqual(parseToolVersion(version), { ok: true, value: version });
  for (const version of ["", "0", "0.0", "01.2", "1.2.3.4.5", "65536", "1.", "1.0b", " 1", 1, null])
    assert.deepEqual(parseToolVersion(version), { ok: false, code: "tool_version_malformed" });
});

test("a team's origin is read from an https address in one form, and from no other", () => {
  const read = (value: unknown) => {
    const got = parseTeamOrigin(value);
    return got.ok ? got.value : got.code;
  };
  assert.equal(read("https://Team.Example/a?b#c"), "https://team.example");
  assert.equal(read("https://team.example:443"), "https://team.example");
  assert.equal(read("https://team.example:8443/"), "https://team.example:8443");
  assert.equal(read("https://bücher.example/"), "https://xn--bcher-kva.example");
  assert.equal(read("https://team.example@evil.example/"), "https://evil.example");
  for (const value of ["http://team.example", "team.example", "", "blob:https://team.example/1", null, {}])
    assert.equal(read(value), "team_origin_malformed");
});

test("text a page states is made fit to be shown, and cut", () => {
  assert.equal(cleanStated("  a\t\n b\u0000\u0007c  ", 100), "a bc");
  assert.equal(cleanStated("pay\u202Efdp.exe\u2066\u200F", 100), "payfdp.exe");
  assert.equal(cleanStated("abcdef", 3), "abc");
  assert.equal(cleanStated("ab cd", 3), "ab");
  // A character of two halves is not cut in two, and a half alone is dropped.
  assert.equal(cleanStated("ab\u{1F600}", 3), "ab");
  assert.equal(cleanStated("a\uD83Db", 9), "ab");
});

test("a browser tool's origin is told from any a website can have", () => {
  for (const origin of [
    "chrome-extension://abcdefghijklmnop",
    "moz-extension://2c127fa4-62c7-7e4f-90e5-472b45eecfdc",
    "safari-web-extension://2C127FA4-62C7-7E4F-90E5-472B45EECFDC",
  ])
    assert.equal(isToolOrigin(origin), true, origin);
  for (const origin of [
    "https://chrome-extension.example",
    "null",
    "",
    "chrome-extension://",
    "https://a/chrome-extension://b",
  ])
    assert.equal(isToolOrigin(origin), false, origin);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("the largest copy of each type is capture's own limit for its kind", () => {
  for (const type of ["image/png", "IMAGE/JPEG; x=1"]) assert.equal(largestOf(type), CAPTURE_LIMITS.image);
  for (const type of [
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ])
    assert.equal(largestOf(type), CAPTURE_LIMITS.sheet);
  assert.equal(largestOf("application/pdf"), CAPTURE_LIMITS.pdf);
  for (const type of ["text/html", "text/plain", "application/json", "image/svg+xml"])
    assert.equal(largestOf(type), CAPTURE_LIMITS.text);
  assert.equal(largestOf("application/x-unknown"), CAPTURE_LIMITS.other);
});

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
test("what is taken, left and paid is stated for each kind of copy, and a file is never said to leave anything out", () => {
  assert.deepEqual(ALWAYS_TAKEN, {
    as_sent: ["address", "whole_file"],
    as_shown: ["address", "words_shown", "pictures_and_styles", "link_addresses"],
  });
  const never = ["cookies_and_passwords", "other_tabs", "history"];
  assert.deepEqual(NEVER_TAKEN.as_sent, never);
  const parts = ["field_entries", "hidden", "scripts", "other_origins_frames", "media", "parts_unread"];
  assert.deepEqual(NEVER_TAKEN.as_shown, [...parts, ...never]);
  for (const kind of ["as_sent", "as_shown"] as const)
    for (const cost of OWN_BROWSER_COSTS) assert.ok(GIVING_COSTS[kind].includes(cost), cost);
  assert.deepEqual(GIVING_COSTS.as_sent.slice(-2), ["source_may_be_asked_again", "file_may_differ"]);
  assert.equal(GIVING_COSTS.as_shown.at(-1), "source_may_be_asked_again");
});

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
test("every browser is asked for the three permissions, for no site, and for no script or page a site can reach", () => {
  assert.deepEqual(TOOL_PERMISSIONS, ["activeTab", "scripting", "storage"]);
  for (const browser of BROWSERS) {
    const manifest = toolManifest(browser, "1.2" as ToolVersion);
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.version, "1.2");
    assert.deepEqual(manifest.permissions, TOOL_PERMISSIONS);
    for (const key of [
      "host_permissions",
      "optional_permissions",
      "optional_host_permissions",
      "content_scripts",
      "web_accessible_resources",
    ])
      assert.ok(!(key in manifest), key);
    const text = JSON.stringify(manifest);
    assert.doesNotMatch(text, /https?:|<all_urls>|unsafe-|\*/);
    assert.ok(text.includes(PRESSED_FILE));
    const { extension_pages: policy } = manifest.content_security_policy as { extension_pages: string };
    for (const rule of ["default-src 'none'", "connect-src 'none'", "frame-ancestors 'none'", "script-src 'self'"])
      assert.ok(policy.includes(rule), rule);
    assert.equal(manifest.incognito, browser === "safari" ? undefined : "not_allowed");
    // A store may refuse a tool that names another maker's browser.
    for (const other of ["chrome", "edge", "firefox", "gecko", "safari"])
      if (other !== browser && !(browser === "firefox" && other === "gecko"))
        assert.ok(!text.toLowerCase().includes(other), `${browser} names ${other}`);
  }
  const { gecko } = toolManifest("firefox", "1" as ToolVersion).browser_specific_settings as {
    gecko: { data_collection_permissions: { required: string[] } };
  };
  assert.deepEqual(gecko.data_collection_permissions.required, ["websiteContent", "browsingActivity"]);
});
