// Checking a complete copy, written by hand: what its manifest must have and no other's may, what was signed for it, and
// the pages of its parts, of which nothing says what is in them.
import assert from "node:assert/strict";
import { generateKeyPairSync, hash, sign } from "node:crypto";
import { test } from "node:test";
import { partLocks } from "@civicsmith/found-part-locks";
import { copyStatement, NS_COPY, NS_RATIFY } from "@civicsmith/found-signatures";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import {
  COPY_LACKS,
  type ExportCopy,
  type ExportManifest,
  lacksOf,
  readSourcePage,
  type SourcePageEntry,
} from "../contract.ts";
import { check, codes, type Draft, draft, found, MAKING, value, written } from "./support.ts";

type Loose = Record<string, JsonValue>;

// ---- what is signed, field by field as OpenSSH's PROTOCOL.sshsig has it ----

const u32 = (n: number): Buffer => {
  const written32 = Buffer.alloc(4);
  written32.writeUInt32BE(n);
  return written32;
};
const field = (of: string | Buffer): Buffer => Buffer.concat([u32(Buffer.byteLength(of)), Buffer.from(of)]);

const pair = generateKeyPairSync("ed25519");
const raw = Buffer.from(String(pair.publicKey.export({ format: "jwk" }).x), "base64url");
const wire = Buffer.concat([field("ssh-ed25519"), field(raw)]);

function signatureOver(text: string, namespace: string = NS_COPY): string {
  const meant = [field(namespace), field(""), field("sha512")];
  const over = Buffer.concat([Buffer.from("SSHSIG"), ...meant, field(hash("sha512", text, "buffer"))]);
  const signature = Buffer.concat([field("ssh-ed25519"), field(sign(null, over, pair.privateKey))]);
  const whole = Buffer.concat([Buffer.from("SSHSIG"), u32(1), field(wire), ...meant, field(signature)]);
  const lines = whole.toString("base64").match(/.{1,70}/g) ?? [];
  return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
}

const PERMITTED = { asking: 1, day: "2026-12-31", reason: "The team moves to a new host." };
function permission(): string {
  const statement = copyStatement({ team: "harbor-team", signer: "ann", ...PERMITTED });
  return statement.ok ? statement.text : assert.fail(statement.field);
}
const SIGNED: Loose = {
  ...PERMITTED,
  by: "ann",
  at: "2026-12-22T09:00:00.000Z",
  until: "2027-01-01T08:00:00.000Z",
  key: wire.toString("base64"),
  signature: signatureOver(permission()),
};

// ---- a complete copy ----

let drawn = 0;
const { drawn: lock } = partLocks({ fill: (bytes) => bytes.fill(++drawn) });
const LOCKS = [await lock(), await lock()];
const SOURCES: Loose = { making: MAKING, pages: 2, locks: LOCKS };
const LACKS = [...COPY_LACKS.complete];

/** A complete copy of two parts of two pages each, but for what a case changes. */
function complete(change: (from: Draft) => void = () => {}, manifest: (manifest: Loose) => JsonValue = (one) => one) {
  const from = draft();
  from.sources = [
    ["sealed a", "sealed"],
    ["sealed b", "closed"],
  ];
  from.manifest = (one) => manifest({ ...one, kind: "complete", lacks: LACKS, signed: SIGNED, sources: SOURCES });
  change(from);
  return written(from);
}
const stating = (more: Loose) =>
  complete(
    () => {},
    (one) => ({ ...one, ...more }),
  );
const listing = (entries: (sealed: Loose[], others: Loose[]) => Loose[]) =>
  complete((from) => {
    from.entries = (all) =>
      entries(
        all.filter((one) => one.entry === "source_page"),
        all.filter((one) => one.entry !== "source_page"),
      );
  });

// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("an honest complete copy is verified, and what no check can tell of it is said", async () => {
  const copy = complete();
  const verdict = await check(copy);
  assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", ["parts_sealed"]]);
  assert.deepEqual("counts" in verdict && verdict.counts.pages, 9, "the pages of the parts are not counted");
  const stranger = await check(copy, { fingerprint: null });
  assert.deepEqual(stranger.unchecked, ["fingerprint_unknown", "signer_unknown", "parts_sealed"]);
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("a complete copy's manifest has what was signed, its parts and what it lacks, and no other's has the first two", async () => {
  for (const wanting of ["signed", "sources", "lacks"]) {
    const without = complete(
      () => {},
      ({ [wanting]: _, ...one }) => one,
    );
    assert.deepEqual(codes(await check(without)), ["manifest_malformed"], wanting);
  }
  for (const [name, more] of Object.entries({
    "a lock that is none": { sources: { ...SOURCES, locks: [...LOCKS, "part-lock-1.x"] } },
    "parts of no page": { sources: { ...SOURCES, pages: 0 } },
    "a field more": { signed: { ...SIGNED, session: "s-1" } },
    "an instant that is none": { signed: { ...SIGNED, at: "yesterday" } },
    "what it lacks, in words": { lacks: ["The sources."] },
  } as Record<string, Loose>))
    assert.deepEqual(codes(await check(stating(more))), ["manifest_malformed"], name);
  for (const kind of [{ kind: "reduced" }, {}] as Loose[])
    for (const more of [{ signed: SIGNED }, { sources: SOURCES }] as Loose[]) {
      const from = draft();
      from.manifest = ({ kind: _, ...one }) => ({ ...one, ...kind, ...more });
      assert.deepEqual(codes(await check(written(from))), ["manifest_malformed"], JSON.stringify(Object.keys(more)));
    }
  const later = stating({ kind: "partial" });
  const verdict = await check(later);
  assert.deepEqual([codes(verdict), verdict.fingerprint], [["kind_unread"], later.fingerprint]);
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("what a copy lacks is told as it states it, and one from before copies did is a reduced one's", () => {
  const stated = { lacks: ["something_later"] } satisfies Pick<ExportManifest, "lacks">;
  assert.deepEqual([lacksOf(stated), lacksOf({})], [stated.lacks, COPY_LACKS.reduced]);
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
test("what was signed is held to the key stated, over the copy's own team, number, signer, day and reason", async () => {
  const other = generateKeyPairSync("ed25519").publicKey.export({ format: "jwk" }).x;
  const stranger = Buffer.concat([field("ssh-ed25519"), field(Buffer.from(String(other), "base64url"))]);
  for (const more of [
    { asking: 2 },
    { by: "bob" },
    { day: "2026-12-30" },
    { day: "soon" },
    { reason: "Another." },
    { key: stranger.toString("base64") },
    { key: "none" },
    { signature: "none" },
    { signature: signatureOver(permission(), NS_RATIFY) },
  ])
    assert.deepEqual(codes(await check(stating({ signed: { ...SIGNED, ...more } }))), ["signature_fault"]);
  for (const team of ["other-team", null]) assert.deepEqual(codes(await check(stating({ team }))), ["signature_fault"]);
  const later = { ...SIGNED, at: "2026-12-23T09:00:00.000Z" };
  assert.equal((await check(stating({ signed: later }))).verdict, "verified", "the instants are not signed");
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a machine that can't check such a signature says so, and doesn't blame the copy", async (t) => {
  const unable = async () => {
    throw new DOMException("no such algorithm", "NotSupportedError");
  };
  for (const name of ["importKey", "verify"] as const) t.mock.method(crypto.subtle, name, unable);
  const verdict = await check(complete());
  assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", ["signature_unjudged", "parts_sealed"]]);
});

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("the pages of the parts are listed once each, after all else and in order, all parts of one length", async () => {
  const misstated = (at: object) => ({ code: "sources_misstated", at });
  const faults = async (entries: Parameters<typeof listing>[0]) => found(await check(listing(entries)));
  const stray = { entry: "source_page", part: 2, page: 0, size: 6, fingerprint: sha256("sealed") };
  assert.deepEqual(await faults((sealed, others) => [...others, ...sealed, stray]), [misstated({ part: 2, page: 0 })]);
  assert.deepEqual(
    await faults((sealed, others) => [...others, ...sealed, ...sealed.slice(-1)]),
    [misstated({ part: 1, page: 1 })],
    "one listed twice",
  );
  assert.deepEqual(
    await faults((sealed, others) => [...others, ...sealed.slice(1), ...sealed.slice(0, 1)]),
    [misstated({ part: 0, page: 0 })],
    "one out of its order",
  );
  assert.deepEqual(
    await faults((sealed, others) => [...sealed.slice(0, 1), ...others, ...sealed.slice(1)]),
    [misstated({ part: 0, page: 0 })],
    "one before something else",
  );
  const longer = complete((from) => {
    from.sources = [
      ["sealed a", "sealed"],
      ["sealed b", "closed for long"],
    ];
  });
  assert.deepEqual(found(await check(longer)), [misstated({ part: 1 })]);
  const reduced = draft();
  reduced.sources = [["sealed"]];
  assert.deepEqual(found(await check(written(reduced))), [misstated({ part: 0, page: 0 })]);
});

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
test("a page of the parts not listed, not in the copy or with other bytes is found where it lies", async () => {
  const at = { part: 1, page: 0 };
  const isIt = ({ part, page }: Loose | Pick<SourcePageEntry, "part" | "page">) => part === at.part && page === at.page;
  const unlisted = listing((sealed, others) => [...others, ...sealed.filter((one) => !isIt(one))]);
  assert.deepEqual(found(await check(unlisted)), [{ code: "source_page_missing", at }]);
  const copy = complete();
  const sourcePage = (answer: Awaited<ReturnType<ExportCopy["sourcePage"]>>) =>
    check(copy, {
      copy: {
        sourcePage: async (making, entry) => (isIt(entry) ? answer : copy.copy.sourcePage(making, entry)),
      },
    });
  const absent = await sourcePage({ ok: false, code: "copy_lacks" });
  assert.deepEqual(found(absent), [{ code: "source_page_missing", at }]);
  const altered = await sourcePage({ ok: true, value: new Uint8Array(8) });
  assert.deepEqual(found(altered), [{ code: "source_page_altered", at }]);
  const endless = await check(stating({ sources: { ...SOURCES, pages: Number.MAX_SAFE_INTEGER } }));
  assert.ok("findings" in endless && endless.findings.total > 1e15, "however many it says there are");

  const entry: SourcePageEntry = { entry: "source_page", part: 0, page: 0, size: 6, fingerprint: sha256("sealed") };
  assert.deepEqual(value(readSourcePage(entry, btoa("sealed"))), new TextEncoder().encode("sealed"));
  for (const body of ["sealed", btoa("closed"), btoa("sealed "), "c2VhbGVk="])
    assert.deepEqual(readSourcePage(entry, body), { ok: false, code: "source_page_altered" });
});
