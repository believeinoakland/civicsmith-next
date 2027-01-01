// The team's public face as administrators set it, and as everyone and nobody sees it; the signing keys and the
// slug, copied so that no reader's question goes further; and what an export carries of it.
import assert from "node:assert/strict";
import { keyLine, normalizeKey } from "@civicsmith/found-signatures";
import { sha256 } from "@civicsmith/kernel-grammar";
import { readPublishedKeys } from "@civicsmith/tool-case-checker";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Key } from "@civicsmith/world-published/publishers";
import {
  displayNameOf,
  IDENTITY_LIMITS,
  type IdentitySettings,
  LOGO_MAX_BYTES,
  PUBLIC_READ_PACKAGE,
  PUBLIC_READ_READINGS,
  type PublicTarget,
  stampRendering,
  type TeamAccount,
  type TeamIdentity,
  teamIdentityOf,
} from "../../contract.ts";
import {
  ANA_M,
  act,
  ask,
  BO_M,
  CY_M,
  caseOf,
  file,
  keyOf,
  LEASE_Q,
  newCase,
  now,
  OTHER_PROJECT,
  open,
  opened,
  PREPARED,
  PROJECT,
  page,
  place,
  publish,
  ranOf,
  refused,
  response,
  settle,
  textOf,
  value,
  type World,
  world,
} from "./support.ts";

const code = async (w: World, op: string, args: object, who: string | null = "ana") => {
  const answer = await ask(w, op, args, who ?? undefined);
  return answer.ok ? "ok" : answer.code;
};

// A PNG of one grey pixel, with a text chunk that says who made it, its checksums made here.
const crc = (bytes: Uint8Array): number => {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c ^= byte;
    for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
};
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const chunk = (type: string, data: readonly number[]): number[] => {
  const body = [...new TextEncoder().encode(type), ...data];
  return [...u32(data.length), ...body, ...u32(crc(new Uint8Array(body)))];
};
async function png(
  text: string,
  { side = 1, interlaced = false, data }: { side?: number; interlaced?: boolean; data?: string } = {},
): Promise<Uint8Array> {
  const pixels = new Blob([new Uint8Array([0, 128])]).stream().pipeThrough(new CompressionStream("deflate"));
  const coded = [
    ...(data === undefined ? new Uint8Array(await new Response(pixels).arrayBuffer()) : new TextEncoder().encode(data)),
  ];
  return new Uint8Array([
    ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    ...chunk("IHDR", [...u32(side), ...u32(side), 8, 0, 0, 0, interlaced ? 1 : 0]),
    ...chunk("tEXt", [...new TextEncoder().encode(`Author\0${text}`)]),
    ...chunk("IDAT", coded),
    ...chunk("IEND", []),
  ]);
}

/** A baseline JPEG of one grey block, with a comment that says who made it; `coded` is its one scan's data. */
function jpeg(text: string, { frame = 0xc0, coded = [0x3f] }: { frame?: number; coded?: number[] } = {}): Uint8Array {
  const segment = (marker: number, body: readonly number[]) => {
    const length = body.length + 2;
    return [0xff, marker, length >> 8, length & 255, ...body];
  };
  // Each table has one code, of one bit, for nothing more: no difference, and the end of the block.
  const table = (its: number) => segment(0xc4, [its, 1, ...Array.from({ length: 15 }, () => 0), 0]);
  return new Uint8Array([
    ...[0xff, 0xd8],
    ...segment(0xfe, [...new TextEncoder().encode(text)]),
    ...segment(0xdb, [0, ...Array.from({ length: 64 }, () => 1)]),
    ...segment(frame, [8, 0, 8, 0, 8, 1, 1, 0x11, 0]),
    ...table(0x00),
    ...table(0x10),
    ...segment(0xda, [1, 1, 0, 0, 63, 0]),
    ...coded,
    ...[0xff, 0xd9],
  ]);
}
const base64 = (bytes: Uint8Array): string => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));

const ACCOUNT: TeamAccount = {
  kinds: ["professional", { inItsWords: "A reading group" }],
  focus: ["The port"],
  why: "We live beside it.\n\nIt was sold without a vote.",
};

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "only an administrator's own session sets the public face, and is judged before what it sends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const acts = [
      ["set_display_name", { name: "" }],
      ["declare_team_stake", { says: "" }],
      ["show_account", { account: ACCOUNT, warned: false }],
      ["take_account_off", {}],
      ["set_logo", { picture: "not base64" }],
      ["claim_domain", { host: "not a host" }],
      ["check_domain", {}],
    ] as const;
    for (const [op, args] of acts) {
      assert.equal(await code(w, op, args, null), "class_refused", op);
      assert.equal(await code(w, op, args, "scheduler"), "class_refused", op);
    }
    assert.equal(await code(w, "identity_settings", {}, null), "class_refused");
    w.now.administers = false;
    for (const [op, args] of acts) assert.equal(await code(w, op, args), "not_an_administrator", op);
    assert.equal(await code(w, "identity_settings", {}), "ok");
  },

  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  // canon:ezdzd5 — Everything public is the team's; its name heads every public page
  "the name heads every page from then on, always with the slug, and a case keeps the one it was published under":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      await place(w, of, response());
      await settle(w);
      assert.equal(displayNameOf(w.publicRead), null);
      assert.deepEqual((await page(w, { at: "team" })).identity.team, { slug: "harbor-watch", displayName: null });
      const written = await act<TeamIdentity>(w, "set_display_name", { name: "Harbor Watch of Oakland" });
      const team = { slug: "harbor-watch", displayName: "Harbor Watch of Oakland" };
      assert.deepEqual(written.team, team);
      assert.equal(displayNameOf(w.publicRead), team.displayName);
      for (const target of [
        { at: "team" },
        { at: "cases", after: null },
        { at: "case", case: of, edition: 1 },
        { at: "finding", question: LEASE_Q, after: null },
        { at: "docket", case: of, after: null },
        { at: "entry", case: of, entry: 1 },
        { at: "feed", case: of },
        { at: "seals", case: of, edition: 1, after: null },
        { at: "fingerprint", sha256: sha256("nothing") },
        { at: "checker" },
      ] as const)
        assert.deepEqual((await page(w, target)).identity.team, team, target.at);
      assert.equal(
        (await page(w, { at: "case", case: of, edition: 1 })).edition.displayName,
        "Harbor Watch, as it was",
      );
      await act(w, "set_display_name", { name: null });
      assert.deepEqual((await page(w, { at: "team" })).identity.team, { ...team, displayName: null });
    },

  // canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
  "a text is refused empty, past its bound, with a control character or, but for the stake and the reason, on two lines":
    async (state, env) => {
      const w = await world(state, env);
      const account = (over: object) => ({ account: { kinds: null, focus: null, why: null, ...over }, warned: true });
      const { displayName, stake, accountText, accountWhy, accountItems } = IDENTITY_LIMITS;
      const texts = [
        [(text: string) => ["set_display_name", { name: text }], displayName, false],
        [(text: string) => ["declare_team_stake", { says: text }], stake, true],
        [(text: string) => ["show_account", account({ focus: [text] })], accountText, false],
        [(text: string) => ["show_account", account({ kinds: [{ inItsWords: text }] })], accountText, false],
        [(text: string) => ["show_account", account({ why: text })], accountWhy, true],
      ] as [(text: string) => [string, object], number, boolean][];
      for (const [made, most, lines] of texts) {
        const tried = (text: string) => code(w, ...made(text));
        // A character outside the first plane is one character, though it is two code units.
        assert.equal(await tried("\u{1f30a}".repeat(most)), "ok");
        assert.equal(await tried("a".repeat(most + 1)), "text_refused");
        for (const bad of ["", "  ", "a\u0007b", "a\tb"]) assert.equal(await tried(bad), "text_refused");
        for (const two of ["one\ntwo", "one\r\n\r\ntwo"]) assert.equal(await tried(two), lines ? "ok" : "text_refused");
        assert.equal(await tried("half \ud83c"), "arguments_malformed");
      }
      // All of them at once, each at its bound, in characters that take the most room.
      const full = "\u{1f30a}".repeat(accountText);
      const most = {
        kinds: Array.from({ length: accountItems }, (_, i) => ({ inItsWords: full.slice(0, 2 * (accountText - i)) })),
        focus: Array.from({ length: accountItems }, () => full),
        why: "\u{1f30a}".repeat(accountWhy),
      };
      assert.equal(await code(w, "show_account", account(most)), "ok");
      assert.deepEqual((await page(w, { at: "team" })).account, most);
      await act(w, "set_display_name", { name: "Another name" });
      assert.deepEqual((await page(w, { at: "team" })).account, most);
      const many = Array.from({ length: accountItems + 1 }, () => "professional");
      assert.equal(await code(w, "show_account", account({ kinds: many })), "text_refused");
      assert.equal(await code(w, "show_account", account({ kinds: many.slice(1) })), "ok");
      for (const bad of [{ kinds: [] }, { kinds: ["club"] }, { focus: [] }, { focus: [1] }, { why: 1 }])
        assert.equal(await code(w, "show_account", account(bad)), "arguments_malformed", JSON.stringify(bad));
      for (const [op, args] of [
        ["set_display_name", {}],
        ["declare_team_stake", { says: 1 }],
        ["show_account", { account: null, warned: true }],
        ["set_logo", { picture: 1 }],
        ["claim_domain", null],
      ] as const)
        assert.equal(await code(w, op, args as object), "arguments_malformed", op);
    },

  // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
  "what a team says of itself is public only once shown, after the warning, exactly as shown, until it is taken off":
    async (state, env) => {
      const w = await world(state, env);
      assert.equal((await page(w, { at: "team" })).account, null);
      assert.equal(await code(w, "show_account", { account: ACCOUNT, warned: false }), "warning_unshown");
      assert.equal((await page(w, { at: "team" })).account, null);
      assert.deepEqual(await act(w, "show_account", { account: ACCOUNT, warned: true }), { account: ACCOUNT });
      assert.deepEqual((await page(w, { at: "team" })).account, ACCOUNT);
      const less = { kinds: null, focus: ["The port"], why: null };
      await act(w, "show_account", { account: less, warned: true });
      assert.deepEqual((await page(w, { at: "team" })).account, less);
      assert.deepEqual(await act(w, "take_account_off"), { account: null });
      assert.equal((await page(w, { at: "team" })).account, null);
    },

  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  // canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
  // canon:0bcsnr — In-band stamp
  "a declared stake is shown with its date, and goes with what is stamped, whose digest it does not change": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await settle(w);
    const rendering = {
      bytes: new TextEncoder().encode("Dear Port of Oakland"),
      date: PREPARED,
      author: { level: "name", name: "ana-ruiz" },
      bar: { capture: "B", connection: null },
      matterStake: null,
    } as const;
    const before = stampRendering(w.publicRead, rendering);
    const says = "We rent two berths.\nOur landlord is the Port.";
    const at = now(w);
    assert.deepEqual((await act<TeamIdentity>(w, "declare_team_stake", { says })).stake, { says, since: at });
    const matterStake = { says: "One of us has bid for the lease.", since: PREPARED };
    const after = stampRendering(w.publicRead, { ...rendering, matterStake });
    assert.deepEqual(after, {
      format: "civicsmith-stamp/1",
      sha256: sha256(rendering.bytes),
      bytes: rendering.bytes.length,
      date: PREPARED,
      author: rendering.author,
      bar: rendering.bar,
      identity: { ...before.identity, stake: { says, since: at } },
      matterStake,
    });
    assert.equal(after.sha256, before.sha256);
    await act(w, "declare_team_stake", { says: null });
    assert.equal(teamIdentityOf(w.publicRead).stake, null);
  },

  // canon:1s6rpv — An administrator may add the team's logo, always with the name in words beside it
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a logo is kept without what told of who made it, and is refused by why it cannot be one": async (state, env) => {
    const w = await world(state, env);
    refused(await open(w, { at: "logo" }), "logo_unset");
    const picture = await png("Ana Ruiz made this");
    const { logo } = await act<TeamIdentity>(w, "set_logo", { picture: base64(picture) });
    const served = await file(w, { at: "logo" });
    const bytes = value(await served.read({ offset: 0, length: served.size }));
    assert.deepEqual(logo, { sha256: sha256(bytes), media: "image/png" });
    assert.deepEqual([served.show, served.media, served.sha256], ["in_page", "image/png", logo?.sha256]);
    assert.equal(new TextDecoder("latin1").decode(bytes).includes("Ana"), false);
    assert.ok(bytes.length < picture.length);
    // The same picture again is the same logo.
    await act(w, "set_logo", { picture: base64(picture) });
    for (const [bad, why] of [
      ["not base64", "arguments_malformed"],
      ["", "arguments_malformed"],
      [base64(new TextEncoder().encode("GIF89a of nothing")), "logo_not_a_kind"],
      [base64(picture.slice(0, 40)), "logo_does_not_open"],
      // Each has a sound container, and no picture in it.
      [base64(await png("", { data: "<script>alert(1)</script>" })), "logo_does_not_open"],
      [base64(await png("", { side: 0 })), "logo_does_not_open"],
      [base64(await png("", { side: 0, interlaced: true })), "logo_does_not_open"],
      [base64(jpeg("", { coded: [] })), "logo_does_not_open"],
      [base64(new Uint8Array(LOGO_MAX_BYTES + 1)), "logo_too_large"],
      ["A".repeat(4 * LOGO_MAX_BYTES), "logo_too_large"],
    ] as const)
      assert.equal(await code(w, "set_logo", { picture: bad }), why);
    assert.equal((await file(w, { at: "logo" })).sha256, logo?.sha256);
    assert.equal((await act<TeamIdentity>(w, "set_logo", { picture: null })).logo, null);
    refused(await open(w, { at: "logo" }), "logo_unset");
    const photo = await act<TeamIdentity>(w, "set_logo", { picture: base64(jpeg("Ana Ruiz made this")) });
    const kept = await file(w, { at: "logo" });
    assert.deepEqual([photo.logo?.media, kept.media, kept.name], ["image/jpeg", "image/jpeg", "logo.jpg"]);
    assert.equal((await textOf(kept)).includes("Ana"), false);
    // A browser shows these, though no decoder here does.
    for (const other of [await png("", { interlaced: true }), jpeg("", { frame: 0xc2 })])
      assert.equal(await code(w, "set_logo", { picture: base64(other) }), "ok");
  },

  // canon:xx89t3 — Every authored act is attributed
  // canon:x7n3hk — Show the team's public identity
  "members see who set each and when, and no public answer holds a member's name or an earlier or unshown setting":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      await settle(w);
      const at = now(w);
      await act(w, "set_display_name", { name: "An earlier name" });
      await act(w, "set_display_name", { name: "Harbor Watch" });
      await act(w, "declare_team_stake", { says: "An earlier stake" });
      await act(w, "declare_team_stake", { says: null });
      await act(w, "show_account", { account: ACCOUNT, warned: true });
      await act(w, "take_account_off");
      await act(w, "claim_domain", { host: "unverified.example.org" });
      const settings = (await ask(w, "identity_settings", {}, "ana")) as { readonly value: unknown };
      const { history, domain, checks, shown } = settings.value as IdentitySettings;
      assert.deepEqual(history.displayName, [
        { to: "An earlier name", by: ANA_M, at },
        { to: "Harbor Watch", by: ANA_M, at },
      ]);
      assert.deepEqual(
        history.account.map(({ to, by }) => [to, by]),
        [
          [ACCOUNT, ANA_M],
          [null, ANA_M],
        ],
      );
      assert.deepEqual(
        [history.stake, history.logo, history.domain].map((all) => all.map(({ to }) => to)),
        [["An earlier stake", null], [], ["unverified.example.org"]],
      );
      assert.deepEqual(
        [domain?.host, domain?.by, checks.length, shown.domain],
        ["unverified.example.org", ANA_M, 1, null],
      );
      const targets: PublicTarget[] = [
        { at: "team" },
        { at: "keys" },
        { at: "logo" },
        { at: "cases", after: null },
        { at: "case", case: of, edition: 1 },
        { at: "docket", case: of, after: null },
        { at: "feed", case: of },
        { at: "checker" },
      ];
      for (const target of targets) {
        const answer = await open(w, target);
        const said = answer.ok && answer.value.as === "file" ? await textOf(answer.value.file) : JSON.stringify(answer);
        assert.doesNotMatch(said, /"ana"|earlier|unverified|A reading group/, target.at);
      }
    },

  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the keys listed are those that signed something here and those of owners of what is published, and no other's":
    async (state, env) => {
      const w = await world(state, env);
      // Keys are drawn at random, and may spell a member's name: Cy, who signs nothing here, has one that ends in it.
      const cys = normalizeKey("ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOUkVOVcZ4Ll3SOmbQL8jXaHfxKYsKf90RkQ6FsqM3Cy");
      assert.ok(cys !== null);
      (w.keys as Map<typeof CY_M, Key>).set(CY_M, { ...keyOf(w, CY_M), key: cys });
      const key = (member: typeof ANA_M) => keyOf(w, member).key;
      const listed = async () => (await page(w, { at: "team" })).keys.keys.map((one) => one.key as string);
      // Cy owns a project that has published nothing: neither that, nor its passing to Bo, is told.
      w.now.owners.set(OTHER_PROJECT, [CY_M]);
      refused(await open(w, { at: "keys" }), "keys_not_copied");
      await settle(w);
      assert.deepEqual(await listed(), []);
      const before = JSON.stringify(await page(w, { at: "team" }));
      w.now.owners.set(OTHER_PROJECT, [BO_M]);
      await settle(w);
      assert.equal(JSON.stringify(await page(w, { at: "team" })), before);
      w.now.owners.set(OTHER_PROJECT, [CY_M]);
      const of = newCase(w);
      await publish(w, caseOf(of));
      // The signer's own key is listed at once, before any copy is made again.
      assert.deepEqual(await listed(), [key(ANA_M)]);
      await settle(w);
      assert.deepEqual(await listed(), [key(ANA_M), key(BO_M)].sort());
      // A signer who no longer owns anything keeps their key on the list, and an owner who signed nothing does not.
      w.now.owners.set(PROJECT, [CY_M]);
      await settle(w);
      assert.deepEqual(await listed(), [key(ANA_M), key(CY_M)].sort());
      const text = await textOf(await file(w, { at: "keys" }));
      assert.deepEqual(
        value(readPublishedKeys(text)),
        [key(ANA_M), key(CY_M)].sort().map((one) => ({ key: normalizeKey(one), revoked: false })),
      );
      // Whole, so that nobody is named beside the keys.
      assert.equal(
        text,
        [
          `# civicsmith-keys team=harbor-watch owners=current ${now(w)}`,
          ...[key(ANA_M), key(CY_M)].sort().map(keyLine),
          "",
        ].join("\n"),
      );
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "the slug, the owners' keys and each revocation are told or untold each by itself": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const ana = keyOf(w, ANA_M).key;
    const bo = keyOf(w, BO_M).key;
    assert.equal((await page(w, { at: "team" })).identity.team, "team_untold");
    w.now.ownersKeys = () => null;
    await settle(w);
    const { identity, keys } = await page(w, { at: "team" });
    assert.deepEqual(identity.team, { slug: "harbor-watch", displayName: null });
    assert.deepEqual(keys, { keys: [{ key: ana, revoked: false }], owners: null });
    w.now.ownersKeys = null;
    w.now.revoked.set(ana, null);
    const copiedAt = now(w);
    await settle(w);
    const both = (await page(w, { at: "team" })).keys;
    assert.deepEqual(both.owners, { copiedAt, current: true });
    assert.deepEqual(
      new Map(both.keys.map((one) => [one.key, one.revoked])),
      new Map([ana, bo].sort().map((one) => [one, one === ana ? null : false])),
    );
    assert.match(await textOf(await file(w, { at: "keys" })), /# revocation=untold\nssh-ed25519 /);
    // A revoked key stays, marked, where it signed something here, and leaves where it did not, though whose keys the
    // owners' are can no longer be told.
    w.clock.advance(5_000);
    w.now.ownersKeys = () => {
      throw new Error("the members cannot be read");
    };
    w.now.revoked.set(ana, true).set(bo, true);
    await settle(w);
    const last = (await page(w, { at: "team" })).keys;
    assert.deepEqual(last, { keys: [{ key: ana, revoked: true }], owners: { copiedAt, current: false } });
    // A team once told stays told while it cannot be read.
    w.now.teamFails = true;
    await settle(w);
    assert.deepEqual((await page(w, { at: "team" })).identity.team, { slug: "harbor-watch", displayName: null });
  },

  "a copy with no team recorded says so, and not that it could not be told": async (state, env) => {
    const w = await world(state, env);
    w.now.team = null;
    await settle(w);
    assert.equal(teamIdentityOf(w.publicRead).team, "team_unrecorded");
  },

  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "the copies are made again only when something differs, and an idle copy wants no alarm": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.now.openings.push(opened(w, of, [LEASE_Q]));
    for (let i = 0; i < 6; i++) {
      await settle(w);
      w.clock.advance(1_000);
    }
    assert.equal(w.alarm.at, null);
    const { heal } = await import("@civicsmith/kernel-scheduler");
    assert.deepEqual(await ranOf(w), []);
    w.now.revoked.set(keyOf(w, BO_M).key, true);
    w.clock.advance(6_000);
    assert.notEqual(await heal(w.scheduler), null);
    assert.deepEqual(await ranOf(w), ["public-keys"]);
    w.now.openings.push(opened(w, of, [LEASE_Q], 2));
    assert.deepEqual(await ranOf(w), ["public-seals"]);
    assert.deepEqual(await ranOf(w), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every table whose rows travel has a reading, what names an administrator travels for administrators alone, and the store's record of commits names no member":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      w.now.openings.push(opened(w, of, [LEASE_Q]));
      await act(w, "set_display_name", { name: "Harbor Watch" });
      await act(w, "set_logo", { picture: base64(await png("Ana")) });
      await act(w, "claim_domain", { host: "harbor.example.org" });
      await settle(w);
      const travels = PUBLIC_READ_PACKAGE.tables.filter(({ derivedFrom }) => derivedFrom.length === 0);
      assert.deepEqual(
        Object.keys(PUBLIC_READ_READINGS.tables).sort(),
        travels.map(({ name }) => name as string).sort(),
      );
      const { sql } = state.storage;
      const named = sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%published%'")
        .toArray()
        .map(({ name }) => String(name))
        .filter((name) =>
          sql
            .exec(`SELECT * FROM "${name}"`)
            .toArray()
            .some((row) => Object.values(row).includes("ana")),
        );
      const classes = new Map(travels.map(({ name, exportClass }) => [name as string, exportClass as string]));
      assert.equal(named.length, 1, named.join());
      const [table] = [...classes].filter(([name]) => named[0]?.endsWith(name));
      assert.deepEqual(table, ["settings", "administrators_only"]);
      const opening = w.now.openings[0]?.text ?? "";
      const read = PUBLIC_READ_READINGS.tables["openings"]?.read;
      assert.deepEqual(read?.({ sha256: sha256(opening), text: opening }, "published")?.texts, [
        { sha256: sha256(opening), text: opening },
      ]);
      assert.equal(read?.({ sha256: "no", text: opening }, "published"), null);
    },
});
