// The docket entry's text: every kind written and read back, and every way a text from outside is not one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import {
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  readDocketEntry,
  WITHDRAWN_RESPONSE,
  writeDocketEntry,
} from "../contract.ts";

const copy = {
  sha256: sha256("a copy"),
  sealed: false,
  copy: null,
  origin: "a letter",
  grade: null,
  archived: null,
  carried: true,
} as const;
const cleaned = { as: "cleaned_copy", copy: sha256("a cleaned copy"), nothingToClean: false } as const;
const subject = { who: "subject", name: "The Port of Oakland" } as const;
const listed = { shelf: "listed" } as const;
const BODIES: { readonly [K in EntryBody["kind"]]: readonly Extract<EntryBody, { kind: K }>[] } = {
  response: [
    { kind: "response", ...listed, from: subject, received: "2026-12-20", captured: copy },
    {
      kind: "response",
      ...listed,
      from: { who: "holder", name: "Bo Chen", grant: 1 },
      received: "2024-02-29",
      captured: { ...copy, grade: "B", archived: "https://archive.example/1" },
    },
    { kind: "response", ...listed, from: { who: "other", name: "Dee Park" }, received: "2026-12-20", captured: copy },
  ],
  statement: [
    { kind: "statement", ...listed, from: subject, received: "2026-12-20", captured: copy },
    // A member supplied the file of it, so it goes as a cleaned copy.
    {
      kind: "statement",
      ...listed,
      from: subject,
      received: "2026-12-20",
      captured: { ...copy, sealed: true, copy: cleaned },
    },
  ],
  reaction: [
    {
      kind: "reaction",
      shelf: "reactions",
      from: { who: "other", name: "The Gazette" },
      received: "2026-12-20",
      captured: { ...copy, archived: "https://archive.example/1", carried: false },
      summary: "It reported the case",
    },
  ],
  receipt: [{ kind: "receipt", ...listed, from: subject, received: "2026-12-20", reason: "It names a private person" }],
  response_withdrawn: [{ kind: "response_withdrawn", ...listed, withdrawn: "2026-12-20", says: WITHDRAWN_RESPONSE }],
  new_edition: [{ kind: "new_edition", ...listed, newer: 2, whatChanged: ["One thing.", "Another."] }],
  disclosure: [
    { kind: "disclosure", ...listed, says: "We learned more", captured: null },
    { kind: "disclosure", ...listed, says: "We learned more", captured: { ...copy, carried: false } },
    { kind: "disclosure", ...listed, says: "We learned more", captured: { ...copy, sealed: true, carried: false } },
    { kind: "disclosure", ...listed, says: "We learned more", captured: { ...copy, sealed: true, copy: cleaned } },
    {
      kind: "disclosure",
      ...listed,
      says: "We learned more",
      captured: { ...copy, copy: { ...cleaned, copy: copy.sha256, nothingToClean: true } },
    },
    {
      kind: "disclosure",
      ...listed,
      says: "We learned more",
      captured: {
        ...copy,
        sealed: true,
        copy: { as: "photo_copy", copy: cleaned.copy, pixels: sha256("pixels"), covered: true },
      },
    },
  ],
  outcome: [
    {
      kind: "outcome",
      ...listed,
      outcome: "harm_addressed",
      on: "2026-12-20",
      says: "It was put right",
      captured: copy,
    },
  ],
  withdrawal: [{ kind: "withdrawal", ...listed, reason: "We were wrong" }],
  document_deletion: [
    {
      kind: "document_deletion",
      ...listed,
      material: sha256("a letter"),
      ground: { is: "unlawful_to_hold" },
      reason: "It showed a child",
    },
  ],
  deletion: [
    {
      kind: "deletion",
      ...listed,
      ground: { is: "court_order", order: { case: "CASE-2026-0b1b2c3d4e5f6a7b" as Id<"CASE">, entry: 2 } },
      reason: "A judge ordered it",
    },
  ],
  copy_deletion: [
    { kind: "copy_deletion", ...listed, entry: 2, ground: { is: "unlawful_to_hold" }, reason: "It showed a child" },
  ],
  standing_granted: [{ kind: "standing_granted", ...listed, holder: "Bo Chen", reason: "It is about his berth" }],
  standing_withdrawn: [{ kind: "standing_withdrawn", ...listed, grant: 1, reason: "The berth is gone" }],
  take_back: [{ kind: "take_back", ...listed, entry: 1, reason: "It was a slip" }],
  court_order: [
    {
      kind: "court_order",
      ...listed,
      captured: copy,
      order: {
        effect: "seal",
        parts: [
          { part: "edition" },
          { part: "material", material: sha256("m") },
          { part: "file", edition: 1, path: "case.md" },
          { part: "field", edition: 1, at: "chain[0].claim" },
          { part: "entry", entry: 1 },
        ],
      },
      says: "A judge ordered it",
    },
    {
      kind: "court_order",
      ...listed,
      captured: copy,
      order: { effect: "delete", parts: [{ part: "edition" }] },
      says: "A judge ordered it deleted",
    },
    {
      kind: "court_order",
      ...listed,
      captured: copy,
      order: { effect: "unseal", order: 1, parts: null },
      says: "Ended",
    },
  ],
};
const entry = (body: EntryBody, over: object = {}): DocketEntry =>
  ({
    format: DOCKET_FORMAT,
    team: "harbor-watch",
    case: "CASE-2026-0a1b2c3d4e5f6a7b",
    entry: 3,
    previous: sha256("the entry before"),
    date: "2026-12-21",
    edition: 1,
    body,
    ...over,
  }) as unknown as DocketEntry;

// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
test("every kind of entry reads back as it was written, and the same entry gives the same bytes", () => {
  for (const body of Object.values(BODIES).flat()) {
    const text = writeDocketEntry(entry(body));
    assert.deepEqual(readDocketEntry(text), { ok: true, value: entry(body) });
    const turned = Object.fromEntries(Object.entries(entry(body)).reverse()) as unknown as DocketEntry;
    assert.equal(writeDocketEntry(turned), text);
  }
  const [withdrawal] = BODIES.withdrawal;
  assert.ok(withdrawal !== undefined);
  assert.ok(readDocketEntry(writeDocketEntry(entry(withdrawal, { edition: { through: 4 } }))).ok);
  assert.ok(readDocketEntry(writeDocketEntry(entry(withdrawal, { entry: 1, previous: null }))).ok);
});

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
test("a text that is not an entry is refused at the first field that is not as it must be", () => {
  const at = (changed: unknown, expected: string | null): void =>
    assert.deepEqual(
      readDocketEntry(typeof changed === "string" ? changed : canonicalJson(changed as JsonValue)),
      { ok: false, code: "entry_malformed", at: expected },
      JSON.stringify(changed).slice(0, 300),
    );
  const [response] = BODIES.response;
  const [order] = BODIES.court_order;
  const [reaction] = BODIES.reaction;
  assert.ok(response !== undefined && order !== undefined && reaction !== undefined);
  const good = entry(response);
  for (const text of ["", "null", "[]", "{", "a page", `${writeDocketEntry(good)}\n`, ` ${writeDocketEntry(good)}`])
    at(text, null);
  at(JSON.stringify({ ...good }), null);
  at({ ...good, format: "civicsmith-docket/2" }, "format");
  at({ ...good, team: "Harbor Watch" }, "team");
  at({ ...good, case: "DOC-2026-0a1b2c3d4e5f6a7b" }, "case");
  at({ ...good, entry: 0 }, "entry");
  at({ ...good, entry: 1 }, "previous");
  at({ ...good, previous: null }, "previous");
  for (const date of ["2026-02-30", "2026-1-2", "today", "2026-12-21T00:00:00Z"]) at({ ...good, date }, "date");
  at({ ...good, edition: { through: 1 } }, "edition");
  at({ ...good, edition: { through: 0 } }, "edition.through");
  at({ ...good, note: "more" }, "note");
  const body = (over: object, expected: string, of: EntryBody = response): void =>
    at(entry({ ...of, ...over } as EntryBody), expected);
  body({ kind: "rumour" }, "body.kind");
  body({ shelf: "reactions" }, "body.shelf");
  body({ from: { who: "subject", name: "  " } }, "body.from.name");
  body({ from: { who: "holder", name: "Bo" } }, "body.from.grant");
  body({ received: "2023-02-29" }, "body.received");
  body({ captured: { ...copy, carried: false } }, "body.captured.carried");
  body({ captured: { ...copy, grade: "E" } }, "body.captured.grade");
  body({ captured: null }, "body.captured");
  body({ captured: { ...copy, sealed: true, copy: cleaned } }, "body.captured.sealed");
  const disclosed = (over: object, expected: string): void =>
    body({ captured: { ...copy, ...over } }, `body.captured.${expected}`, BODIES.disclosure[0]);
  disclosed({ sealed: true }, "sealed");
  disclosed({ copy: cleaned }, "sealed");
  disclosed({ copy: { ...cleaned, nothingToClean: true }, sealed: true }, "copy.copy");
  disclosed({ copy: { ...cleaned, copy: copy.sha256 }, sealed: true }, "copy.copy");
  disclosed({ copy: cleaned, sealed: true, carried: false }, "carried");
  body({ captured: { ...reaction.captured, archived: null } }, "body.captured.archived", reaction);
  body({ from: { who: "other", name: "Dee" } }, "body.from.who", { ...response, kind: "statement" } as EntryBody);
  const [withdrawn] = BODIES.response_withdrawn;
  body({ says: "Bo Chen took his letter back." }, "body.says", withdrawn);
  body({ from: { who: "subject", name: "The Port of Oakland" } }, "body.from", withdrawn);
  body({ newer: 1 }, "body.newer", BODIES.new_edition[0]);
  body({ whatChanged: [] }, "body.whatChanged", BODIES.new_edition[0]);
  body({ ground: { is: "confidential" } }, "body.ground.is", BODIES.document_deletion[0]);
  body({ ground: { is: "unlawful_to_hold" } }, "body.ground.is", BODIES.deletion[0]);
  body({ ground: { is: "court_order" } }, "body.ground.order", BODIES.deletion[0]);
  body({ reason: " " }, "body.reason", BODIES.deletion[0]);
  at(entry(BODIES.deletion[0] as EntryBody, { edition: { through: 2 } }), "edition");
  body({ outcome: "won" }, "body.outcome", BODIES.outcome[0]);
  const uncarried = { ...copy, carried: false, archived: "https://archive.example/1" };
  body({ captured: uncarried }, "body.captured.archived", order);
  body({ order: { effect: "seal", parts: [] } }, "body.order.parts", order);
  body({ order: { effect: "seal", parts: [{ part: "file", edition: 1 }] } }, "body.order.parts[0].path", order);
  body({ order: { effect: "unseal", parts: null } }, "body.order.order", order);
});

test("an entry of the longest length is read, and one byte more is not", () => {
  const long = (letters: string) => {
    const made = entry({ kind: "withdrawal", shelf: "listed", reason: letters });
    return { made, bytes: new TextEncoder().encode(writeDocketEntry(made)).length };
  };
  const room = DOCKET_ENTRY_MAX - long("").bytes;
  const most = long(`${"é".repeat(Math.floor(room / 2))}${room % 2 === 1 ? "e" : ""}`);
  assert.equal(most.bytes, DOCKET_ENTRY_MAX);
  assert.ok(readDocketEntry(writeDocketEntry(most.made)).ok);
  const { made } = long(`e${most.made.body.kind === "withdrawal" ? most.made.body.reason : ""}`);
  assert.deepEqual(readDocketEntry(writeDocketEntry(made)), { ok: false, code: "entry_malformed", at: null });
  assert.ok(!readDocketEntry("[".repeat(DOCKET_ENTRY_MAX)).ok);
});
