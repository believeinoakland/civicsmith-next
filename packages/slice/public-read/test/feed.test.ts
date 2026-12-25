// The feed's text and the keys' text, each written from a page and nothing else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceKeyOf, type SshPublicKey } from "@civicsmith/found-signatures";
import { type Id, type Instant, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import type { PublishedEntry } from "@civicsmith/slice-public-docket";
import { readPublishedKeys } from "@civicsmith/tool-case-checker";
import { type FeedPage, type FeedWords, writeFeed, writePublishedKeys } from "../contract.ts";

const of = "CASE-2026-abcdefgh12345678" as Id<"CASE">;
const other = "CASE-2026-zzzzzzzz12345678" as Id<"CASE">;
const at = (time: string) => `2026-12-21T${time}Z` as Instant;
const ORIGIN = "https://harbor.example.org/watch";
const FEED = `${ORIGIN}/public/cases/${of}/feed`;

// Each word is its own key with what fills it, so a test reads which was printed and never its English.
const FILLED =
  "{team} {slug} {case} {title} {stake} {since} {entry} {date} {what} {by} {byDate} {orderCase} {orderEntry}";
const KEYS = [
  "feed.title",
  "feed.title_withheld",
  "feed.title_deleted",
  "feed.stake",
  "feed.matter_stake",
  "feed.matter_stake_untold",
  "feed.later_missing",
  "entry.withheld",
  "entry.taken_back",
  "entry.response",
  "entry.statement",
  "entry.reaction",
  "entry.receipt",
  "entry.new_edition",
  "entry.disclosure",
  "entry.outcome",
  "entry.withdrawal",
  "entry.deletion",
  "entry.document_deletion",
  "entry.copy_deletion",
  "entry.standing_granted",
  "entry.standing_withdrawn",
  "entry.take_back",
  "entry.court_order",
] as const satisfies readonly (keyof FeedWords)[];
const WORDS = Object.fromEntries(KEYS.map((key) => [key, `${key}: ${FILLED}`])) as FeedWords;

const entry = (n: number, over: Partial<PublishedEntry> = {}): FeedPage["entries"][number] => ({
  address: `${ORIGIN}/public/cases/${of}/docket/${n}`,
  updated: at(`11:00:0${n}`),
  entry: {
    entry: n,
    date: "2026-12-21",
    kind: "response",
    sha256: sha256(`entry ${n}`),
    key: "AAAA" as SshPublicKey,
    publishedAt: at(`10:00:0${n}`),
    delivered: "by_signer",
    takenBack: null,
    copyDeleted: null,
    says: { text: `{"entry":${n}}`, entry: {} as never, signature: "" },
    ...over,
  },
});
const feed = (over: Partial<FeedPage> = {}): FeedPage => ({
  format: "civicsmith-public/1",
  address: FEED,
  identity: {
    team: { slug: "harbor-watch" as TeamSlug, displayName: "Harbor & Watch" },
    domain: null,
    logo: null,
    stake: null,
  },
  at: "feed",
  case: of,
  firstEdition: sha256("the first edition"),
  title: "The lease",
  matterStake: "stake_none",
  laterMissing: null,
  updated: at("10:00:02"),
  entries: [entry(2), entry(1)],
  ...over,
});
const written = (page: FeedPage, words = WORDS): string => {
  const text = writeFeed(page, words);
  assert.ok(text.ok);
  return text.value;
};
const named = (text: string, name: string): string[] =>
  [...text.matchAll(new RegExp(`<${name}(?: [^>]*)?>([^<]*)</${name}>`, "g"))].map((found) => found[1] ?? "");

/** What a digest is named by, taken apart by the runtime's own coder. */
const digestOf = (id: string): string => {
  assert.match(id, /^ni:\/\/\/sha-256;[A-Za-z0-9_-]{43}$/);
  return Buffer.from(id.slice("ni:///sha-256;".length), "base64url").toString("hex");
};

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
test("an entry is named by its text's digest and the feed by the first edition's, wherever the copy is", () => {
  const text = written(feed());
  assert.deepEqual(named(text, "id").map(digestOf), [
    sha256("the first edition"),
    sha256("entry 2"),
    sha256("entry 1"),
  ]);
  const moved = feed({
    address: `https://moved.example.org/public/cases/${of}/feed`,
    entries: [entry(2), entry(1)].map((one) => ({ ...one, address: "https://moved.example.org/x" })),
  });
  assert.deepEqual(named(written(moved), "id"), named(text, "id"));
  const withheld = entry(1, { says: { withheld: { case: other, entry: 9 } } });
  assert.deepEqual(named(written(feed({ entries: [entry(2), withheld] })), "id"), named(text, "id"));
  assert.equal(written(feed()), text);
  assert.match(text, new RegExp(`<link rel="self" type="application/atom\\+xml" href="${FEED}"/>`));
  assert.match(text, new RegExp(`<link rel="alternate" href="${ORIGIN}/public/cases/${of}/docket"/>`));
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("each word is the edge's, filled from the page, and what an order withholds or was taken back is said", () => {
  const taken = entry(1, { kind: "outcome", takenBack: { by: 2, date: "2026-12-22" } });
  const withheld = entry(3, { says: { withheld: { case: other, entry: 9 } } });
  const [title, third, second, first] = named(
    written(feed({ entries: [withheld, entry(2, { kind: "take_back" }), taken] })),
    "title",
  );
  assert.match(title ?? "", new RegExp(`^feed.title: Harbor &amp; Watch harbor-watch ${of} The lease \\{stake\\}`));
  assert.match(third ?? "", /^entry.response: .* 3 2026-12-21 \{what\}/);
  assert.match(second ?? "", /^entry.take_back: .* 2 2026-12-21/);
  assert.match(first ?? "", /^entry.taken_back: .* 1 2026-12-21 entry.outcome: .* 2 2026-12-22 \{orderCase\}/);
  const text = written(feed({ title: { withheld: { case: other, entry: 9 } }, entries: [withheld] }));
  assert.match(named(text, "title")[0] ?? "", new RegExp(`^feed.title_withheld: .*${other} 9$`));
  const gone = written(feed({ title: { deleted: { case: of, entry: 4 } } }));
  assert.match(named(gone, "title")[0] ?? "", new RegExp(`^feed.title_deleted: .*${of} 4$`));
  assert.match(named(text, "content")[0] ?? "", new RegExp(`^entry.withheld: .*${other} 9$`));
  // When each last changed is the page's to say, beside when it was placed.
  assert.deepEqual(named(written(feed()), "updated"), [at("10:00:02"), at("11:00:02"), at("11:00:01")]);
  assert.deepEqual(named(written(feed()), "published"), [at("10:00:02"), at("10:00:01")]);
});

// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
test("the feed says the team's stake and the matter's, and that the matter's was never told", () => {
  const stake = { says: "We rent {team} a berth", since: at("09:00:00") };
  assert.deepEqual(named(written(feed()), "subtitle"), []);
  const identity = { ...feed().identity, stake };
  const [both] = named(written(feed({ identity, matterStake: { ...stake, says: "One of us bid" } })), "subtitle");
  const lines = (both ?? "").split("\n");
  // What fills a word is never read as a word to be filled.
  assert.match(lines[0] ?? "", /^feed.stake: .* We rent \{team\} a berth 2026-12-21T09:00:00Z/);
  assert.match(lines[1] ?? "", /^feed.matter_stake: .* One of us bid /);
  assert.match(
    named(written(feed({ matterStake: "stake_untold" })), "subtitle")[0] ?? "",
    /^feed.matter_stake_untold: /,
  );
  const lacking = { numbers: "to_compare", since: at("09:00:00") } as const;
  assert.match(named(written(feed({ laterMissing: lacking })), "subtitle")[0] ?? "", /^feed.later_missing: /);
});

test("no text of the page's is ever markup, and what no feed can hold is marked as lost", () => {
  const hostile = `</title><script src="x">&amp;'\u0000\u000b\ud800]]>`;
  const says = { text: hostile, entry: {} as never, signature: "" };
  const identity = {
    ...feed().identity,
    team: { slug: "harbor-watch" as TeamSlug, displayName: hostile },
    stake: { says: hostile, since: at("09:00:00") },
  };
  const page = feed({ title: hostile, identity, entries: [entry(1, { says })] });
  const text = written(page, { ...WORDS, "entry.response": "<b>{team}</b>" });
  assert.equal(/<(?:script|b)\b/.test(text), false);
  assert.equal(
    [...text].some((one) => one < "\t" || one === "\u000b" || /\p{Cs}/u.test(one)),
    false,
  );
  const escaped = `&lt;/title&gt;&lt;script src=&quot;x&quot;&gt;&amp;amp;'\ufffd\ufffd\ufffd]]&gt;`;
  assert.deepEqual(named(text, "content"), [escaped]);
  assert.equal((text.match(/<title/g) ?? []).length, 2);
});

test("a feed is not written without the copy's address, and says that address where the team cannot be told", () => {
  assert.deepEqual(writeFeed(feed({ address: null }), WORDS), { ok: false, code: "origin_unknown" });
  const untold = feed({ identity: { ...feed().identity, team: "team_untold" } });
  assert.deepEqual(named(written(untold), "name"), ["harbor.example.org"]);
  assert.deepEqual(named(written(feed()), "name"), ["Harbor &amp; Watch (harbor-watch)"]);
});

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
test("the keys' text is read by the checker, with each key's standing, and what cannot be told said in codes", () => {
  const [one, two] = ["1", "2"].map((n) => {
    const wire = Buffer.concat([
      Buffer.from([0, 0, 0, 11]),
      Buffer.from("ssh-ed25519"),
      Buffer.from([0, 0, 0, 32]),
      Buffer.alloc(32, n),
    ]);
    return wire.toString("base64") as SshPublicKey;
  }) as [SshPublicKey, SshPublicKey];
  const spki = Buffer.from("3059301306072a8648ce3d020106082a8648ce3d03010703420004".padEnd(182, "0"), "hex");
  const three = deviceKeyOf(spki, "harbor.example.org");
  assert.ok(three);
  const keys = [
    { key: one, revoked: false },
    { key: two, revoked: true },
    { key: three, revoked: null },
  ];
  const copiedAt = at("10:00:00");
  const text = writePublishedKeys("harbor-watch" as TeamSlug, { keys, owners: { copiedAt, current: true } });
  assert.deepEqual(text.split("\n"), [
    `# civicsmith-keys team=harbor-watch owners=current ${copiedAt}`,
    `ssh-ed25519 ${one}`,
    `revoked ssh-ed25519 ${two}`,
    "# revocation=untold",
    `sk-ecdsa-sha2-nistp256@openssh.com ${three}`,
    "",
  ]);
  assert.deepEqual(readPublishedKeys(text), {
    ok: true,
    value: keys.map(({ key, revoked }) => ({ key, revoked: revoked === true })),
  });
  const first = (owners: Parameters<typeof writePublishedKeys>[1]["owners"]) =>
    writePublishedKeys(null, { keys, owners }).split("\n")[0];
  assert.equal(first({ copiedAt, current: false }), `# civicsmith-keys team=untold owners=untold_since ${copiedAt}`);
  assert.equal(first(null), "# civicsmith-keys team=untold owners=untold");
});
