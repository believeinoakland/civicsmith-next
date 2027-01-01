import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, redactFile } from "../contract.ts";
import { area, bytesOf, copied, line, pages, para, refused, textOf, utf8, zip } from "./support.ts";

const TEXT = utf8("Call 510-555-0147 now");
const PLACE = para(0, [5, 17]);

test("kinds of file no copy is made of are refused, whatever they are called", async () => {
  const kinds: readonly (readonly [Uint8Array, string | null])[] = [
    [zip({ "a.txt": "text" }), null],
    [bytesOf("\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + "\0".repeat(600)), "application/msword"],
    [bytesOf("GIF89a\x01\x00\x01\x00\x00\x00\x00;"), "image/gif"],
    [bytesOf("{\\rtf1 words}"), "application/rtf"],
    // A mailbox, a letter with few of the usual lines, and the body of one without its head.
    [bytesOf("From a@x.org Tue Jan  6 10:00:00 2026\nFrom: a@x.org\nSubject: Minutes\n\nwords"), null],
    [bytesOf("Subject: Minutes\nContent-Transfer-Encoding: base64\n\nd29yZHM="), "text/plain"],
    [bytesOf("--zz\nContent-Type: text/plain\n\nwords\n--zz--"), "text/plain"],
    [Uint8Array.from({ length: 900 }, (_, i) => (i * i) & 255), null],
  ];
  for (const [file, declaredType] of kinds)
    assert.equal(
      refused(await redactFile(file, [PLACE], { declaredType })),
      "kind_not_redacted/format/null",
      String(declaredType),
    );
});

test("no place, and a place of no known shape, are refused before the file is read", async () => {
  const unread = { size: 5, read: () => assert.fail("read") };
  assert.equal(refused(await redactFile(unread, [])), "place_unknown/no_places/null");
  for (const bad of [null, {}, { at: "nowhere" }, { at: "area", page: 0, box: [0, 0, 1] }, { at: "extent" }])
    assert.equal(refused(await redactFile(unread, [bad as unknown as Place])), "place_unknown/place_malformed/0");
});

test("a file read by ranges gives the copy its bytes would; one over the limit is refused unread", async () => {
  const source = { size: TEXT.length, read: async (at: number, n: number) => TEXT.slice(at, at + n) };
  const [a, b] = [copied(await redactFile(source, [PLACE])), copied(await redactFile(TEXT, [PLACE]))];
  assert.deepEqual(a, b);
  assert.equal(textOf(a.bytes), "Call █████ now");
  const large = { size: 17 * 1_048_576, read: () => assert.fail("read") };
  assert.equal(refused(await redactFile(large, [PLACE])), "file_unreadable/too_large/null");
  for (const read of [async () => TEXT.slice(1), async () => Promise.reject(new Error("gone")), () => null as never])
    assert.equal(refused(await redactFile({ size: TEXT.length, read }, [PLACE])), "file_unreadable/source/null");
});

test("a call that breaks the making of the copy is answered as a refusal, never thrown", async () => {
  const no = await redactFile(TEXT, [PLACE], { declaredType: 5 as unknown as string });
  assert.deepEqual(no, { ok: false, code: "removal_unproven", detail: "failed", place: null, shownAt: [], stands: [] });
});

test("the same file and places give the same copy, and a pause that fails changes nothing", async () => {
  const file = pages([{ content: line(100, 700, "Name: Maria Gonzalez, clerk") }]);
  const place = area(0, 132.5, 91, 202, 103);
  const once = copied(await redactFile(file, [place]));
  let paused = 0;
  const yieldNow = (): never => {
    paused++;
    throw new Error("no");
  };
  assert.deepEqual(copied(await redactFile(file, [place], { yieldNow })), once);
  assert.ok(paused > 0);
});
