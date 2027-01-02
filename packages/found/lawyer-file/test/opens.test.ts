// A file written by the program's half, under a lock of `found/part-locks`, and read by the page's own. The page's
// elements are made of its pieces in a browser alone, and aren't here.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { lockFrom, partLocks } from "@civicsmith/found-part-locks";
import {
  fingerprintGroups,
  type LawyersAbout,
  type LawyersEntry,
  type LawyersFileNamed,
  lawyersShell,
  writeLawyersFile,
} from "../contract.ts";
import { type Opener, openerOf, STEPS } from "../src/opening.ts";
import { type Failed, namedIn, type Opened, openedFile } from "../src/reading.ts";
import { asking, type Piece, shownFile } from "../src/shown.ts";
import { WORDS } from "./words.ts";

const hex = (text: string): Uint8Array => new Uint8Array(Buffer.from(text, "hex"));
const hexOf = (bytes: Uint8Array): string => Buffer.from(bytes).toString("hex");
const digestOf = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

// ---- the library ----

test("each step of the page's cryptography answers the vectors published for it", () => {
  // RFC 7914, section 11, as Project Wycheproof gives them: pbkdf2_hmacsha256_test.json, tests 1 and 2.
  assert.equal(
    hexOf(STEPS.stretched(Buffer.from("passwd"), Buffer.from("salt"), 1, 64)),
    "55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc49ca9cccf179b645991664b39d77ef317c71b845b1e30bd509112041d3a19783",
  );
  assert.equal(
    hexOf(STEPS.stretched(Buffer.from("Password"), Buffer.from("NaCl"), 80_000, 64)),
    "4ddcd8f60b98be21830cee5ef22701f9641a4418d04c0414aeff08876b34ab56a1d425a1225833549adb841b51c9b3176a272bdebba1d078478f62b397f33c8d",
  );
  // RFC 7748, section 5.2, as the vectors of pyca/cryptography give it: asymmetric/X25519/rfc7748.txt, count 1.
  assert.equal(
    hexOf(
      STEPS.agreed(
        hex("a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4"),
        hex("e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c"),
      ),
    ),
    "c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552",
  );
  // RFC 5869, appendix A.1, as the same give it: KDF/rfc-5869-HKDF-SHA256.txt, count 1.
  assert.equal(
    hexOf(STEPS.drawn(hex("0b".repeat(22)), hex("000102030405060708090a0b0c"), hex("f0f1f2f3f4f5f6f7f8f9"), 42)),
    "3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865",
  );
  // NIST's CAVS 14.0, as the same give it: gcmDecrypt256.rsp, IVlen 96, PTlen 408, AADlen 160, Taglen 128, count 2.
  assert.equal(
    hexOf(
      STEPS.unlocked(
        hex("6450d4501b1e6cfbe172c4c8570363e96b496591b842661c28c2f6c908379cad"),
        hex("7e4262035e0bf3d60e91668a"),
        hex("f1c522f026e4c5d43851da516a1b78768ab18171"),
        hex(
          "5a99b336fd3cfd82f10fb08f7045012415f0d9a06bb92dcf59c6f0dbe62d433671aacb8a1c52ce7bbf6aea372bf51e2ba79406" +
            "fe93b01636f7bb0458041f213e98de65",
        ),
      ),
    ),
    "17449e236ef5858f6d891412495ead4607bfae2a2d735182a2a0242f9d52fc5345ef912dbe16f3bb4576fe3bcafe336dee6085",
  );
});

// ---- a file ----

const NAMED: LawyersFileNamed = { taking: "TAKING-1", part: 1 };
const PASSPHRASE = "made-up words for a case";
/** A web page that a member had captured, as one that means harm would be. */
const HOSTILE = `</script><script>alert(1)</script><img src="x" onerror="alert(2)">`;
/** More than one page holds, so that it is cut. */
const LARGE = new Uint8Array(5 * 1024 * 1024).map((_, at) => at % 251);
const GONE = "0".repeat(64);

const ABOUT: LawyersAbout = {
  of: "hold",
  team: HOSTILE,
  zone: "America/New_York",
  parts: 2,
  making: "00112233aabbccdd",
  dispute: "A made-up dispute.",
  placed: "2026-12-01",
  from: "2026-12-15",
  reason: null,
  asked: { by: "Ann", on: "2026-12-30" },
  agreed: { by: "Bo", on: "2026-12-31" },
};

async function* entries(): AsyncGenerator<LawyersEntry, void, void> {
  async function* bytes() {
    for (let at = 0; at < LARGE.length; at += 1_000_003) yield LARGE.subarray(at, at + 1_000_003);
  }
  yield {
    is: "copy",
    day: "2026-12-31",
    table: "made_up",
    row: { words: HOSTILE, size: 5, raw: Uint8Array.of(10, 255), gone: null },
    files: [
      { digest: digestOf(LARGE), name: HOSTILE },
      { digest: GONE, name: "gone.pdf" },
    ],
  };
  yield { is: "file", digest: digestOf(LARGE), bytes: bytes() };
  yield { is: "left", files: [], counts: { stayedOut: 3, giverUnknown: 0, unread: false } };
}

async function* inOne(bytes: Uint8Array) {
  yield bytes;
}

/** Every text in what is shown, in its order. */
const textsOf = (pieces: readonly Piece[]): readonly string[] =>
  pieces.flatMap((piece) => (typeof piece === "string" ? [piece] : textsOf(piece.within)));

/** What the page finds of a file, as its own script does: what stands in the open, and each sealed page. */
function found(file: string): { readonly named: LawyersFileNamed | null; readonly pages: readonly string[] } {
  const open = /<script id="open" type="application\/json">([^<]*)<\/script>/.exec(file)?.[1];
  const pages = [...file.matchAll(/<script type="application\/octet-stream">([^<]*)/g)].map(([, page]) => page ?? "");
  return { named: namedIn(open ?? ""), pages };
}

async function written(named: LawyersFileNamed, of = entries()): Promise<string> {
  const lock = await lockFrom(PASSPHRASE, named.taking, "lawyer");
  assert.ok(lock.ok);
  const { seal } = partLocks({ fill: (bytes) => void crypto.getRandomValues(bytes) });
  const shell = await lawyersShell("void 0;", WORDS);
  const made: Uint8Array[] = [];
  const sealing = (bound: string, page: Uint8Array) => seal(lock.value, bound, page);
  for await (const some of writeLawyersFile(shell, named, sealing, ABOUT, of)) made.push(some);
  return Buffer.concat(made).toString();
}
const file = await written(NAMED);
const { named, pages } = found(file);
const opener = openerOf(PASSPHRASE, NAMED.taking);
const opened = (of: readonly string[], by: Opener = opener): Promise<Opened | Failed> =>
  openedFile(NAMED, { count: of.length, page: (n) => of[n - 1] ?? "" }, by, async () => {});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("a file sealed under a lock of the passphrase opens with it, and holds what was put in", async () => {
  assert.deepEqual(named, NAMED);
  const whole = await opened(pages);
  assert.ok(typeof whole === "object");
  assert.deepEqual(whole.about, ABOUT);
  assert.deepEqual(whole.end.counts, { stayedOut: 3, giverUnknown: 0, unread: false });
  assert.deepEqual(whole.copies, [
    {
      day: "2026-12-31",
      table: "made_up",
      row: [
        ["words", HOSTILE],
        ["size", "5"],
        ["raw", "0aff"],
        ["gone", null],
      ],
      files: [
        { digest: digestOf(LARGE), name: HOSTILE },
        { digest: GONE, name: "gone.pdf" },
      ],
    },
  ]);
  const pieces = whole.files.get(digestOf(LARGE)) ?? [];
  assert.equal(pieces.length, 2);
  assert.equal(digestOf(Buffer.concat(pieces)), digestOf(LARGE));
  assert.deepEqual([...whole.damaged], []);
});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("another passphrase opens nothing, and a file with a page cut, swapped, left out, or of another part or another writing isn't whole", async () => {
  assert.equal(await opened(pages, openerOf("another made-up passphrase", NAMED.taking)), "passphrase");
  // What it is, two pages of what it holds, and the end.
  const [about = "", one = "", two = "", end = ""] = pages;
  assert.equal(pages.length, 4);
  assert.equal(await opened([about, one, two]), "not_whole");
  assert.equal(await opened([about, one, two, end.slice(0, -8)]), "not_whole");
  assert.equal(await opened([about, two, one, end]), "not_whole");
  assert.equal(await opened([about, one, end]), "not_whole");
  const other = found(await written({ ...NAMED, part: 2 }));
  assert.equal(await opened([about, one, other.pages[2] ?? "", end]), "not_whole");
  const again = found(await written(NAMED));
  assert.equal(await opened([about, one, again.pages[2] ?? "", end]), "not_whole");
});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("no page's size tells how large a file in it is, and each comes out as it went in", async () => {
  // A sealed page is 49 bytes longer than what is in it.
  const sizes = (of: readonly string[]) => of.map((page) => Buffer.from(page, "base64").length - 49);
  assert.deepEqual(sizes(pages), [65_536, 4_194_304, 4_194_304, 65_536]);
  const few = Uint8Array.of(10, 0, 123);
  const none = new Uint8Array();
  const copy = (table: string) => ({ is: "copy", day: "2026-12-31", table, row: {}, files: [] }) as const;
  async function* mixed(): AsyncGenerator<LawyersEntry, void, void> {
    yield copy("one");
    yield copy("two");
    yield { is: "file", digest: digestOf(few), bytes: inOne(few) };
    yield { is: "file", digest: digestOf(none), bytes: inOne(none) };
    yield copy("three");
    yield { is: "left", files: [], counts: null };
  }
  const small = found(await written(NAMED, mixed())).pages;
  assert.deepEqual(sizes(small), [65_536, 65_536, 65_536]);
  const whole = await opened(small);
  assert.ok(typeof whole === "object");
  assert.deepEqual(
    whole.copies.map(({ table }) => table),
    ["one", "two", "three"],
  );
  assert.deepEqual(
    [...whole.files].map(([digest, pieces]) => [digest, hexOf(Buffer.concat(pieces))]),
    [
      [digestOf(few), "0a007b"],
      [digestOf(none), ""],
    ],
  );
});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("a web page among the copies is text, in the file and on the page, and a file is saved under its name", async () => {
  // The page's own script, what stands in the open, and the sealed pages.
  assert.equal(file.match(/<script/g)?.length, 2 + pages.length);
  assert.ok(!file.includes("alert(1)"));
  const whole = await opened(pages);
  assert.ok(typeof whole === "object");
  const saved: [string, number][] = [];
  const texts: string[] = [];
  const look = (piece: Piece): void => {
    if (typeof piece === "string") return void texts.push(piece);
    for (const value of Object.values(piece.set)) assert.ok(!value.includes("alert"), value);
    piece.act?.();
    piece.within.forEach(look);
  };
  shownFile(WORDS, whole, (name, pieces) => void saved.push([name, pieces.length])).forEach(look);
  // The team, the value and the file's name.
  assert.equal(texts.filter((one) => one === HOSTILE).length, 3);
  assert.deepEqual(saved, [[HOSTILE, 2]]);
});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("a file damaged before it was sealed is told of by itself, and a page changed after it still opens nothing", async () => {
  const good = Uint8Array.of(1, 2, 3);
  const kept = Uint8Array.of(4, 5, 6);
  const altered = Uint8Array.of(4, 5, 7, 8);
  async function* mixed(): AsyncGenerator<LawyersEntry, void, void> {
    yield {
      is: "copy",
      day: "2026-12-31",
      table: "made_up",
      row: {},
      files: [{ digest: digestOf(kept), name: "altered.pdf" }],
    };
    yield { is: "file", digest: digestOf(kept), bytes: inOne(altered) };
    yield {
      is: "copy",
      day: null,
      table: "files",
      row: {},
      files: [{ digest: digestOf(good), name: "good.pdf" }],
    };
    yield { is: "file", digest: digestOf(good), bytes: inOne(good) };
    yield { is: "left", files: [], counts: null };
  }
  const [about = "", one = "", end = "", ...more] = found(await written(NAMED, mixed())).pages;
  assert.equal(more.length, 0);
  const whole = await opened([about, one, end]);
  assert.ok(typeof whole === "object");
  assert.deepEqual([...whole.damaged], [digestOf(kept)]);
  assert.equal(hexOf(Buffer.concat(whole.files.get(digestOf(kept)) ?? [])), "04050708");
  assert.equal(hexOf(Buffer.concat(whole.files.get(digestOf(good)) ?? [])), "010203");

  const texts = textsOf(shownFile(WORDS, whole, () => {}));
  const at = (text: string): number => {
    assert.equal(texts.filter((other) => other === text).length, 1, text);
    return texts.indexOf(text);
  };
  // The word stands with the damaged file, before the other, which no row names.
  assert.ok(at("altered.pdf") < at("file.damaged") && at("file.damaged") < at("files_alone"));
  assert.ok(at("files_alone") < at("good.pdf"));
  // What is of no day that is told stands last, and says so.
  assert.ok(at("file.damaged") < at("copies.day_unsaid") && at("copies.day_unsaid") < at("files_alone"));
  // What the file is: a reason not told, a day later than the hold's, and the mark that its parts share.
  for (const text of ["hold.unsaid", "hold.copies_later ", "00112233aabbccdd"]) at(text);

  const changed = Buffer.from(one, "base64");
  changed[100] = (changed[100] ?? 0) ^ 1;
  assert.equal(await opened([about, changed.toString("base64"), end]), "not_whole");
});

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("a fingerprint is read aloud in groups of four, and the page tells how it is compared before it asks for the passphrase", () => {
  // FIPS 180's example: the digest of "abc".
  const groups = fingerprintGroups(digestOf(Buffer.from("abc")));
  assert.equal(groups.join(" "), "ba78 16bf 8f01 cfea 4141 40de 5dae 2223 b003 61a3 9617 7a9c b410 ff61 f200 15ad");
  assert.throws(() => fingerprintGroups("BA78"));
  const texts = textsOf(asking(WORDS, null));
  assert.ok(texts.slice(0, texts.indexOf("passphrase")).includes("check.fingerprint"));
});
