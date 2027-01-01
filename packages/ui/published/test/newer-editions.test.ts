// Newer editions of a case, which stand in public before an owner has signed the docket's entry of them.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { editionAddress } from "../src/addresses.ts";
import { publicDocket } from "../src/docket.ts";

const CASE = "CASE-2026-0001-harbor-lease";
const standing = (withdrawn = false) => ({ newest: 3, withdrawn, stamps: [] });
const edition = (n: number, withdrawn?: boolean) => ({
  edition: n,
  document: "a".repeat(64),
  publishedAt: "2026-09-18T17:00:00.000Z",
  standing: standing(withdrawn),
});
const told = (newer: number, takenBack: object | null = null) => ({
  entry: 1,
  date: "2026-12-20",
  kind: "new_edition",
  sha256: "a".repeat(64),
  takenBack,
  copyDeleted: null,
  says: { entry: { edition: 1, body: { kind: "new_edition", shelf: "listed", newer, whatChanged: ["The day."] } } },
});
const drawn = (editions: readonly object[], entries: readonly object[] = []) => {
  const identity = {
    team: { slug: "harbor-watch", displayName: "Harbor Watch" },
    ...{ domain: null, logo: null, stake: null },
  };
  const docket = { identity, title: "The lease", editions, entries, matterStake: "stake_none", next: null };
  const view = publicDocket.draw({
    address: { subject: CASE, within: null, secret: null },
    readings: { docket: { is: "read", value: { ...docket, laterMissing: null } } },
    memory: publicDocket.memory,
    remember: () => {},
    offers: () => false,
  } as never);
  const keys: readonly string[] = keysIn(view);
  return { has: (key: string) => keys.includes(`screen.published.${key}`), text: JSON.stringify(view) };
};
const at = (n: number) => `"${editionAddress({ case: CASE, edition: n })}"`;

// canon:krb8v7 — A published case is revised only as a new edition
test("a docket tells of each newer edition that no entry of it tells of, and never that nothing was added", () => {
  const first = drawn([edition(1)]);
  assert.ok(first.has("corrections-none") && !first.has("superseded") && !first.has("superseded-several"));
  const all = drawn([edition(1), edition(2, true), edition(3)]);
  assert.ok(all.has("superseded-several") && all.has("corrections-none-else") && !all.has("corrections-none"));
  assert.ok(all.text.includes(at(2)) && all.text.includes(at(3)) && !all.text.includes(at(1)));
  assert.ok(all.text.includes("public-docket.withdrawn"));
  const one = drawn([edition(1), edition(2), edition(3)], [told(2)]);
  assert.ok(one.has("superseded") && !one.has("superseded-several"));
  assert.ok(drawn([edition(1), edition(2)], [told(2)]).has("superseded") === false);
  assert.ok(drawn([edition(1), edition(2)], [told(2, { by: 2 })]).has("superseded"));
});
