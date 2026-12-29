// A copy of a picture to be shown as it is: read back as each format has it, it holds the coded data byte for byte, how
// its colours are meant and how it lies, and nothing else the original told.
import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, inflateSync } from "node:zlib";
import * as I from "../contract.ts";
import { jpegOf, segment } from "./build.ts";
import { fixture, jpegSegments, pngChunks } from "./cover-support.ts";
import { fixtureJson } from "./support.ts";

const { cases } = fixtureJson<{ cases: { file: string; format: string; coded: [number, number][] }[] }>(
  "cover/strip-cases.json",
);
const latin = (d: Uint8Array): string => Buffer.from(d).toString("latin1");
const bytes = (s: string): number[] => [...Buffer.from(s, "latin1")];
const u32 = (d: Uint8Array, p: number): number => Buffer.from(d).readUInt32BE(p);
async function copyOf(d: Uint8Array): Promise<I.Stripped> {
  const a = await I.withoutDetails(d);
  if (!a.ok) throw new Error(a.code);
  const again = await I.withoutDetails(a.bytes);
  assert.ok(again.ok && !again.changed, "a copy of the copy leaves out nothing more");
  return a;
}
/** The tags of a colour profile, and what each begins with. */
function tagsOf(profile: Uint8Array): Map<string, string> {
  assert.equal(u32(profile, 0), profile.length);
  assert.equal(latin(profile.subarray(36, 40)), "acsp");
  // Who made it, for what device, when: none.
  assert.ok([...profile.subarray(40, 64), ...profile.subarray(80, 128)].every((byte) => byte === 0));
  return new Map(
    Array.from({ length: u32(profile, 128) }, (_, i) => {
      const [name, at] = [latin(profile.subarray(132 + 12 * i, 136 + 12 * i)), u32(profile, 136 + 12 * i)];
      return [name, latin(profile.subarray(at, at + u32(profile, 140 + 12 * i)))];
    }),
  );
}
const TOLD = [
  "member 7",
  "TestCam",
  "Phone One",
  "PhoneOS",
  "2026",
  "adobe.com",
  "MPF\0",
  "SEFH",
  "sRGB built-in",
  "http",
];
const tellsNothing = (d: Uint8Array, file: string) => {
  for (const told of TOLD) assert.ok(!latin(d).includes(told), `${file}: ${told}`);
};

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a copy to be shown holds the coded data byte for byte, whatever its process, and tells nothing of its making", async () => {
  for (const { file, format, coded } of cases) {
    const d = fixture(file);
    const a = await I.withoutDetails(d);
    if (format === "jp2" || format === "j2k") {
      assert.ok(!a.ok && a.code === "not-a-strippable-format", file);
      continue;
    }
    const { bytes: copy } = await copyOf(d);
    tellsNothing(copy, file);
    let from = 0;
    for (const [s, e] of coded) {
      const at = Buffer.from(copy).indexOf(Buffer.from(d.subarray(s, e)), from);
      assert.ok(at >= 0, `${file}: the coded data [${s}, ${e})`);
      from = at + (e - s);
    }
  }
  const { bytes: phone } = await copyOf(fixture("phone-420-o6.jpg"));
  tellsNothing(phone, "the phone's");
  const { segs, after } = jpegSegments(phone);
  assert.equal(after.length, 0, "no second picture");
  assert.deepEqual(
    segs.filter(({ marker }) => (marker >= 0xe0 && marker <= 0xef) || marker === 0xfe).map(({ marker }) => marker),
    [0xe0, 0xe1, 0xe2].filter((marker) => segs.some((one) => one.marker === marker)),
  );
  // Of its camera's details how it lies is left: a block of 26 bytes with one entry.
  const exif = segs.find(({ marker }) => marker === 0xe1)?.body ?? new Uint8Array();
  assert.deepEqual([exif.length, exif[6 + 11], exif[6 + 19]], [32, 0x12, 6]);
});

test("a colour profile is kept without its words, its maker and its day, of each format that has one", async () => {
  const profiles: Uint8Array[] = [];
  for (const file of ["phone-420-o6.jpg", "strip-baseline-o6.jpg"]) {
    const { segs } = jpegSegments((await copyOf(fixture(file))).bytes);
    const [part, ...more] = segs.filter(({ marker }) => marker === 0xe2);
    assert.ok(part !== undefined && more.length === 0 && latin(part.body.subarray(0, 14)) === "ICC_PROFILE\0\x01\x01");
    profiles.push(part.body.subarray(14));
  }
  const { chunks } = pngChunks((await copyOf(fixture("strip-interlaced-rgba-o3.png"))).bytes);
  assert.deepEqual([...new Set(chunks.map(({ type }) => type))], ["IHDR", "iCCP", "gAMA", "eXIf", "IDAT", "IEND"]);
  const iccp = chunks[1]?.body ?? new Uint8Array();
  profiles.push(new Uint8Array(inflateSync(iccp.subarray(iccp.indexOf(0) + 2))));
  const { bytes: webp } = await copyOf(fixture("strip-lossless-o6.webp"));
  const at = latin(webp).indexOf("ICCP");
  assert.ok(at > 0 && (webp[20]! & 0x2c) === 0x28, "the profile and how it lies, and no XMP");
  profiles.push(webp.subarray(at + 8, at + 8 + Buffer.from(webp).readUInt32LE(at + 4)));

  for (const profile of profiles) {
    assert.deepEqual(profile, profiles[0]);
    const tags = tagsOf(profile);
    assert.deepEqual([...tags.keys()].sort(), [
      ...["bTRC", "bXYZ", "chad", "cprt", "desc", "gTRC", "gXYZ", "rTRC", "rXYZ", "wtpt"],
    ]);
    // The numbers are the original's own.
    const original = latin(fixture("phone-420-o6.jpg"));
    for (const [name, body] of tags) assert.equal(original.includes(body), name !== "desc" && name !== "cprt", name);
  }

  // One in two parts, the second first, and one of which a part is wanting.
  const whole = profiles[0] ?? new Uint8Array();
  const part = (n: number, body: Uint8Array) => segment(0xe2, [...bytes("ICC_PROFILE\0"), n, 2, ...body]);
  const [one, two] = [part(1, whole.subarray(0, 200)), part(2, whole.subarray(200))];
  const bare = jpegOf(8, 8, 1);
  const holding = (...parts: number[][]) =>
    Uint8Array.from([...bare.subarray(0, 2), ...parts.flat(), ...bare.subarray(2)]);
  const kept = async (d: Uint8Array) =>
    jpegSegments((await copyOf(d)).bytes)
      .segs.filter(({ marker }) => marker === 0xe2)
      .map(({ body }) => body.subarray(14));
  assert.deepEqual(await kept(holding(two, one)), [whole]);
  assert.deepEqual(await kept(holding(two)), []);
});

test("a GIF or WebP that moves keeps each frame, its times and how often it is gone through, and nothing written in it", async () => {
  // Two frames of the fixture's, with a comment, a text and a program's own words between them.
  const gif = fixture("strip-refuse-animated.gif");
  const table = gif[10]! & 0x80 ? 3 << ((gif[10]! & 7) + 1) : 0;
  const says = (label: number, name: string, ...body: number[]) =>
    name === ""
      ? [0x21, label, body.length, ...body, 0]
      : [0x21, label, name.length, ...bytes(name), body.length, ...body, 0];
  const loop = says(0xff, "NETSCAPE2.0", 1, 5, 0);
  const told = [
    ...says(0xfe, "", ...bytes("member 7")),
    ...says(0xff, "ICCRGBG1012", ...bytes("member 7")),
    ...says(0xff, "XMP DataXMP", ...bytes("member 7")),
  ];
  const from = 13 + table;
  const full = Uint8Array.from([
    ...gif.subarray(0, from),
    ...told,
    ...loop,
    ...gif.subarray(from),
    ...bytes("member 7"),
  ]);
  const plain = await copyOf(gif);
  assert.deepEqual(plain.bytes, gif);
  assert.deepEqual(
    (await copyOf(full)).bytes,
    Uint8Array.from([...gif.subarray(0, from), ...loop, ...gif.subarray(from)]),
  );

  const webp = fixture("strip-refuse-animated.webp");
  const chunk = (name: string, body: number[]) => [
    ...bytes(name),
    body.length,
    0,
    0,
    0,
    ...body,
    ...(body.length % 2 ? [0] : []),
  ];
  const xmp = [...webp, ...chunk("XMP ", bytes("member 7")), ...chunk("ABCD", bytes("member 7"))];
  const withXmp = Uint8Array.from(xmp);
  new DataView(withXmp.buffer).setUint32(4, withXmp.length - 8, true);
  withXmp[20]! |= 0x04;
  assert.deepEqual((await copyOf(withXmp)).bytes, (await copyOf(webp)).bytes);
  assert.equal(latin((await copyOf(webp)).bytes).split("ANMF").length, latin(webp).split("ANMF").length);

  const png = await I.withoutDetails(fixture("strip-refuse-animated.png"));
  assert.ok(!png.ok && png.code === "animated-image");
});

test("what can't be judged is refused by its code and never copied", async () => {
  for (const [file, code] of [
    ["refuse-heic.heic", "not-a-strippable-format"],
    ["strip-refuse.tif", "not-a-strippable-format"],
    ["strip-refuse-truncated.jpg", "truncated-image-data"],
    ["strip-refuse-truncated.webp", "truncated-image-data"],
    ["strip-refuse-truncated.gif", "truncated-image-data"],
    ["strip-refuse-crc.png", "image-data-corrupt"],
  ] as const) {
    const a = await I.withoutDetails(fixture(file));
    assert.ok(!a.ok && a.code === code, file);
  }
  // A frame that holds no image, or whose chunk runs past it.
  const webp = fixture("strip-refuse-animated.webp");
  const at = latin(webp).indexOf("ANMF") + 24;
  for (const damage of [(d: Uint8Array) => d.set(bytes("ABCD"), at), (d: Uint8Array) => d.set([0xff, 0xff], at + 4)]) {
    const d = Uint8Array.from(webp);
    damage(d);
    assert.ok(!(await I.withoutDetails(d)).ok);
  }
});

// Blocks that a decoder shows the picture from, though they say more than they may.
test("words put where a decoder passes over them are left behind", async () => {
  const told = bytes("member 7");
  const png = fixture("strip-interlaced-rgba-o3.png");
  const { chunks } = pngChunks(png);
  const written = (type: string, body: Uint8Array | number[]) => {
    const said = Uint8Array.from([...bytes(type), ...body]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(body.length);
    sum.writeUInt32BE(crc32(said));
    return [...size, ...said, ...sum];
  };
  const data = chunks.findIndex(({ type }) => type === "IDAT");
  const more = chunks.flatMap(({ type, body }, i) =>
    type === "IEND"
      ? written(type, told)
      : [...(i === data ? written("tRNS", new Array(40).fill(told).flat()) : []), ...written(type, body)],
  );
  assert.deepEqual((await copyOf(Uint8Array.from([...png.subarray(0, 8), ...more]))).bytes, (await copyOf(png)).bytes);

  const gif = fixture("strip-refuse-animated.gif");
  const from = 13 + (gif[10]! & 0x80 ? 3 << ((gif[10]! & 7) + 1) : 0);
  const control = [0x21, 0xf9, 4, 0, 1, 0, 0];
  const image = gif.subarray(latin(gif).indexOf(",", from));
  const holding = (...rest: number[]) => Uint8Array.from([...gif.subarray(0, from), ...control, ...rest, ...image]);
  assert.deepEqual((await copyOf(holding(told.length, ...told, 0))).bytes, holding(0));
});

test("a profile whose parts overlap, so that a copy would be many times its size, is left behind", async () => {
  // Every name of a colour, whose bodies each begin a little further on and run to the end.
  const names = "rXYZ gXYZ bXYZ wtpt bkpt chad rTRC gTRC bTRC kTRC A2B0 A2B1 A2B2 B2A0 B2A1 B2A2 cicp".split(" ");
  const start = 132 + 12 * names.length;
  const profile = Buffer.alloc(20_000);
  profile.write("acsp", 36, "latin1");
  profile.writeUInt32BE(names.length, 128);
  names.forEach((name, i) => {
    profile.write(name, 132 + 12 * i, "latin1");
    profile.writeUInt32BE(start + 8 * i, 136 + 12 * i);
    profile.writeUInt32BE(profile.length - start - 8 * i, 140 + 12 * i);
    profile.write("XYZ ", start + 8 * i, "latin1");
  });
  const bare = jpegOf(8, 8, 1);
  const part = segment(0xe2, [...bytes("ICC_PROFILE\0"), 1, 1, ...profile]);
  const { bytes: copy } = await copyOf(Uint8Array.from([...bare.subarray(0, 2), ...part, ...bare.subarray(2)]));
  assert.equal(latin(copy).includes("ICC_PROFILE"), false);
});
