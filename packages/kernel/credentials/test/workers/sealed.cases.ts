// Outside secrets kept sealed: what is held of one, who may open it and when, what ends it, and what no key refuses.
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { deactivateMember, reactivateMember } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, bindOpsPackage, type CallerClass, createOps } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awayCredentials,
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  closeRun,
  declareSecretPurpose,
  destroySecret,
  keepSecret,
  liveToken,
  openSecret,
  parseSealedSecretId,
  replaceSecret,
  revokeAiCredential,
  type SealedSecretId,
  type SecretPurpose,
  type SecretsHold,
  sealedSecrets,
} from "../../contract.ts";
import { startJudgingTokens } from "../../src/start.ts";
import { SEALED_SECRETS, SESSIONS } from "../../src/tables.ts";
import { actor, DAY, OPERATOR_TOKEN, refusedWith, SEAL_KEY, tamper, value, world } from "./support.ts";

type W = ReturnType<typeof world>;

const SECRET = "user=ann&password=mañana 🗝 \ufeffplanted";
const FETCH = value(parsePackageName("@civicsmith/intake-fetch"));
const SAFETY = value(parsePackageName("@civicsmith/intake-file-safety"));

const purpose = (owner: PackageName, name: string, ...classes: CallerClass[]): SecretPurpose =>
  value(declareSecretPurpose(owner, name, classes));

/** A package bound to keep logins, opened in a member's session or the assistant's, and tool keys, opened in every
 *  class. */
function keeper(w: W, owner = FETCH) {
  const login = purpose(owner, "source_login", "interface", "assistant");
  const tool = purpose(owner, "tool_key", "interface", "assistant", "scheduler", "stranger", "operator");
  const hold = value(bindSecretsPackage(w.started.sealed, owner, [login, tool]));
  return { hold, login, tool };
}

/** The founder `fay` and the member `ann` signed in, a keeping package bound, and ann's own login kept. */
async function kept(state: DurableObjectState) {
  const w = world(state);
  const fay = await w.founded();
  const ann = await w.member("ann", fay);
  const k = keeper(w);
  const entry = value(
    await keepSecret(k.hold, await w.admit(ann), {
      purpose: k.login,
      member: actor("ann"),
      subject: "records.example.gov",
      secret: SECRET,
    }),
  );
  return { w, fay, ann, ...k, entry };
}

const revealed = async (w: W, hold: SecretsHold, credential: unknown, id: SealedSecretId): Promise<string> =>
  value(await openSecret(hold, await w.admit(credential), id)).reveal();

/** The encryption held of a secret. */
const held = (w: W, id: SealedSecretId) =>
  w.rows(sql`SELECT nonce, sealed FROM ${SEALED_SECRETS} WHERE secret = ${id}`)[0];

const hexOf = (text: string) =>
  [...new TextEncoder().encode(text)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

export const Cases = casesObject({
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a member's own secret is kept encrypted, listed without it, and opened whole in their session": async (state) => {
    const { w, ann, hold, entry } = await kept(state);
    assert.deepEqual(
      { ...entry, id: null },
      {
        id: null,
        purpose: "source_login",
        member: "ann",
        subject: "records.example.gov",
        keptBy: "ann",
        kept: new Date(w.clock.now()).toISOString(),
        replaced: null,
        replacedBy: null,
        destroyed: null,
        destroyedBy: null,
      },
    );
    assert.deepEqual(sealedSecrets(hold), [entry]);
    const rows = wholeObject(state);
    assert.ok(rows.includes("records.example.gov"), "the scan reaches the entry's own row");
    for (const form of ["planted", hexOf(SECRET), btoa("planted"), sha256(SECRET), SEAL_KEY])
      assert.ok(!rows.includes(form), `no row holds ${form}`);
    const opened = value(await openSecret(hold, await w.admit(ann), entry.id));
    assert.equal(opened.reveal(), SECRET);
    assert.equal(JSON.stringify({ opened }), '{"opened":{}}');
    assert.ok(!String(opened).includes("planted"));
    // No inspection shows the secret or the key, hidden properties included.
    for (const shown of [opened, entry, hold, w.started])
      for (const form of ["planted", SEAL_KEY])
        assert.ok(!inspect(shown, { showHidden: true, depth: null }).includes(form), `nothing shown holds ${form}`);
  },

  "a package's hold shows it nothing of credentials, of the key or of another package's hold": async (state) => {
    const { w, hold } = await kept(state);
    for (const held of [hold, w.started.sealed] as object[]) {
      assert.deepEqual(Reflect.ownKeys(held), []);
      assert.deepEqual(Reflect.ownKeys(Reflect.get(held, "constructor")).sort(), ["length", "name", "prototype"]);
    }
    const forged = Object.create(Object.getPrototypeOf(hold)) as SecretsHold;
    assert.throws(() => sealedSecrets(forged), TypeError);
  },

  "the same secret kept twice is held as two unlike encryptions, each under its own nonce": async (state) => {
    const { w, ann, hold, login, entry } = await kept(state);
    const again = value(
      await keepSecret(hold, await w.admit(ann), {
        purpose: login,
        member: actor("ann"),
        subject: entry.subject,
        secret: SECRET,
      }),
    );
    const [one, two] = [held(w, entry.id), held(w, again.id)];
    assert.notEqual(one?.nonce, two?.nonce);
    assert.notEqual(one?.sealed, two?.sealed);
    assert.deepEqual(
      sealedSecrets(hold).map((s) => s.id),
      [entry.id, again.id],
      "listed in the order kept",
    );
  },

  "a secret is reached only by the package that owns its purpose": async (state) => {
    const { w, ann, hold, entry, login } = await kept(state);
    const other = keeper(w, SAFETY);
    const ctx = await w.admit(ann);
    refusedWith(await openSecret(other.hold, ctx, entry.id), "secret_absent");
    refusedWith(destroySecret(other.hold, ctx, entry.id), "secret_absent");
    assert.deepEqual(sealedSecrets(other.hold), []);
    const given = { member: actor("ann"), subject: "x", secret: SECRET };
    refusedWith(await keepSecret(other.hold, ctx, { ...given, purpose: login }), "secret_purpose_not_owned");
    refusedWith(
      await keepSecret(hold, ctx, { ...given, purpose: purpose(FETCH, "undeclared", "interface") }),
      "secret_purpose_not_owned",
    );
    refusedWith(
      await keepSecret(hold, ctx, { ...given, purpose: purpose(FETCH, "source_login", "interface", "stranger") }),
      "secret_purpose_not_owned",
      "a wider purpose of a name the hold has",
    );
    refusedWith(await openSecret(hold, ctx, `sealed_${"0".repeat(32)}` as SealedSecretId), "secret_absent");
    assert.equal(await revealed(w, hold, ann, entry.id), SECRET, "nothing of it was touched");
  },

  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  "a member's own secret opens only for that member: their session, or an AI credential minted for them": async (
    state,
  ) => {
    const { w, fay, ann, hold, login, tool, entry } = await kept(state);
    const mint = async (session: string, principal: "self" | "team") =>
      (await w.assistant(session, undefined, principal)).bearer;
    assert.equal(await revealed(w, hold, await mint(ann, "self"), entry.id), SECRET);
    for (const credential of [fay, await mint(fay, "self"), await mint(fay, "team")])
      refusedWith(await openSecret(hold, await w.admit(credential), entry.id), "secret_not_callers");

    // Kept for a member only in that member's own session, an administrator's and their own AI's included.
    const given = { purpose: login, member: actor("ann"), subject: "x", secret: SECRET };
    for (const credential of [fay, await mint(ann, "self"), undefined, OPERATOR_TOKEN, w.started.scheduler])
      refusedWith(await keepSecret(hold, await w.admit(credential), given), "secret_not_callers");

    // A purpose open to every class still opens a member's own to nobody who acts for no member, but to the scheduler.
    const own = value(await keepSecret(hold, await w.admit(ann), { ...given, purpose: tool }));
    for (const credential of [undefined, OPERATOR_TOKEN])
      refusedWith(await openSecret(hold, await w.admit(credential), own.id), "secret_not_callers");
    assert.equal(await revealed(w, hold, w.started.scheduler, own.id), SECRET);
  },

  "a secret opens only in a call of a class its purpose names": async (state) => {
    const { w, fay, hold, login, tool } = await kept(state);
    const given = { member: null, subject: "records.example.gov", secret: SECRET };
    const teams = value(await keepSecret(hold, await w.admit(fay), { ...given, purpose: login }));
    for (const credential of [undefined, OPERATOR_TOKEN, w.started.scheduler])
      refusedWith(await openSecret(hold, await w.admit(credential), teams.id), "secret_class_refused");
    assert.equal(teams.member, null);
    assert.equal(await revealed(w, hold, fay, teams.id), SECRET);
    // The team's may be kept in a call that acts for no member, as a package that draws a key of its own does.
    const drawn = value(await keepSecret(hold, await w.admit(undefined), { ...given, purpose: tool }));
    assert.equal(drawn.keptBy, "class:stranger");
    for (const credential of [undefined, OPERATOR_TOKEN, w.started.scheduler, fay])
      assert.equal(await revealed(w, hold, credential, drawn.id), SECRET);

    const members = purpose(SAFETY, "members_only", "interface");
    const safety = value(bindSecretsPackage(w.started.sealed, SAFETY, [members]));
    const own = value(
      await keepSecret(safety, await w.admit(fay), { ...given, purpose: members, member: actor("fay") }),
    );
    const { bearer } = await w.assistant(fay);
    refusedWith(await openSecret(safety, await w.admit(bearer), own.id), "secret_class_refused");
  },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  "a call made for a member who is away keeps, opens, replaces and destroys no secret, the team's included": async (
    state,
  ) => {
    const { w, ann, fay, hold, login } = await kept(state);
    const team = { purpose: login, member: null, subject: "records.example.gov", secret: SECRET };
    const { id } = value(await keepSecret(hold, await w.admit(fay), team));
    const opened = value(await openSecret(hold, await w.admit(ann), id));
    const before = sealedSecrets(hold);
    const away = value(await admitPackageCaller(w.desk, awayCredentials(w.started.root)(actor("ann"))));
    await assert.rejects(keepSecret(hold, away, team), /away/);
    await assert.rejects(openSecret(hold, away, id), /away/);
    await assert.rejects(replaceSecret(hold, away, opened, "another"), /away/);
    assert.throws(() => destroySecret(hold, away, id), /away/);
    assert.deepEqual(sealedSecrets(hold), before);
    assert.equal(await revealed(w, hold, ann, id), SECRET);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a destroyed secret leaves its entry and nothing of the encryption, and never opens again": async (state) => {
    const { w, ann, hold, entry } = await kept(state);
    w.clock.advance(5000);
    const ctx = await w.admit(ann);
    const destroyed = value(destroySecret(hold, ctx, entry.id));
    assert.deepEqual(destroyed, {
      ...entry,
      destroyed: new Date(w.clock.now()).toISOString(),
      destroyedBy: "ann",
    });
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });
    refusedWith(await openSecret(hold, ctx, entry.id), "secret_destroyed");
    w.clock.advance(5000);
    assert.deepEqual(value(destroySecret(hold, ctx, entry.id)), destroyed, "a second destruction changes nothing");
    assert.deepEqual(sealedSecrets(hold), [destroyed]);
  },

  // canon:xx89t3 — Every authored act is attributed
  "whose call destroyed a secret is stated, whoever's own it was": async (state) => {
    const { w, fay, hold, entry } = await kept(state);
    const destroyed = value(destroySecret(hold, await w.admit(fay), entry.id));
    assert.deepEqual([destroyed.keptBy, destroyed.destroyedBy], ["ann", "fay"]);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "secrets of a purpose the package no longer names open to no one, and are still listed and destroyed": async (
    state,
  ) => {
    const { w, ann, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const later = purpose(FETCH, "renamed_login", "interface", "assistant");
    const hold = value(bindSecretsPackage(restarted(w, SEAL_KEY).started.sealed, FETCH, [later]));
    assert.deepEqual(sealedSecrets(hold), [entry]);
    refusedWith(await openSecret(hold, ctx, entry.id), "secret_class_refused");
    assert.notEqual(value(destroySecret(hold, ctx, entry.id)).destroyed, null);
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });
  },

  "a secret destroyed while it is being opened is not handed over": async (state) => {
    const { w, ann, hold, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const opening = openSecret(hold, ctx, entry.id);
    value(destroySecret(hold, ctx, entry.id));
    refusedWith(await opening, "secret_destroyed");
  },

  // canon:szpcqh — A member is never deleted
  "a member's own secret is neither opened nor kept in a call whose session or AI credential ended since it began":
    async (state) => {
      const { w, ann, hold, login, entry } = await kept(state);
      const first = await w.assistant(ann);
      const second = await w.assistant(ann, undefined, "self", 1);
      const third = await w.assistant(ann);
      const asFirst = await w.admit(first.bearer);
      await w.done(ann, revokeAiCredential, { credential: first.credential.id });
      refusedWith(await openSecret(hold, asFirst, entry.id), "secret_not_callers");

      const asSecond = await w.admit(second.bearer);
      const asThird = await w.admit(third.bearer);
      await w.look(ann, closeRun, { run: third.run.id });
      refusedWith(await openSecret(hold, asThird, entry.id), "secret_not_callers", "its run closed");

      const ctx = await w.admit(ann);
      const given = { purpose: login, member: actor("ann"), subject: "x", secret: SECRET };
      const begun = [openSecret(hold, ctx, entry.id), keepSecret(hold, ctx, given)];
      // Her session ends while each awaits its cryptography.
      tamper(w.own, sql`UPDATE ${SESSIONS} SET ended_at = ${entry.kept} WHERE member = 'ann'`);
      for (const outcome of await Promise.all(begun))
        refusedWith<unknown, string, object>(outcome, "secret_not_callers");
      refusedWith(await openSecret(hold, ctx, entry.id), "secret_not_callers");
      assert.deepEqual(sealedSecrets(hold), [entry], "the entry itself is untouched");
      w.clock.advance(DAY);
      refusedWith(await openSecret(hold, asSecond, entry.id), "secret_not_callers", "its term over");
    },

  // canon:szpcqh — A member is never deleted
  "a deactivated member's own secrets are destroyed and stay so once they return; the team's stay": async (state) => {
    const { w, fay, ann, hold, login, entry } = await kept(state);
    const given = { purpose: login, subject: "records.example.gov", secret: SECRET };
    const teams = value(await keepSecret(hold, await w.admit(ann), { ...given, member: null }));
    w.clock.advance(1000);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    w.clock.advance(1000);
    // Nothing of ann's is met while she is away.
    await w.done(fay, reactivateMember, { member: actor("ann") });
    w.clock.advance(1000);
    const again = await w.signedIn("ann");
    refusedWith(await openSecret(hold, await w.admit(again), entry.id), "secret_destroyed");
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });
    const ended = sealedSecrets(hold)[0];
    assert.deepEqual([ended?.destroyed !== null, ended?.destroyedBy], [true, null], "by no one's act");
    assert.equal(await revealed(w, hold, again, teams.id), SECRET);

    const fresh = value(await keepSecret(hold, await w.admit(again), { ...given, member: actor("ann") }));
    assert.equal(await revealed(w, hold, again, fresh.id), SECRET);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    const listed = sealedSecrets(hold).find((secret) => secret.id === fresh.id);
    assert.notEqual(listed?.destroyed, null, "listing meets it while she is away");
    assert.equal(listed?.destroyedBy, null);
    // canon:mva30j — A write names its author: the deciding member, or the mechanical writer
    assert.ok(wholeObject(state).includes('"actor":"package:credentials"'), "the write is credentials' own, not ann's");
    assert.deepEqual(held(w, fresh.id), { nonce: null, sealed: null });
  },

  // canon:szpcqh — A member is never deleted
  "a member deactivated since their call was admitted keeps nothing": async (state) => {
    const { w, fay, ann, hold, login, entry } = await kept(state);
    const ctx = await w.admit(ann);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    const given = { purpose: login, member: actor("ann"), subject: "x", secret: SECRET };
    refusedWith(await keepSecret(hold, ctx, given), "secret_not_callers");
    assert.deepEqual(
      sealedSecrets(hold).map((secret) => secret.id),
      [entry.id],
    );
  },

  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  // canon:xx89t3 — Every authored act is attributed
  "a member's own secret is replaced in their assistant's call or the scheduler's, and stays theirs under the same id":
    async (state) => {
      const { w, fay, ann, hold, tool } = await kept(state);
      const given = { purpose: tool, member: actor("ann"), subject: "provider.example", secret: "token one" };
      const own = value(await keepSecret(hold, await w.admit(ann), given));
      const run = await w.admit((await w.assistant(ann)).bearer);
      const clock = await w.admit(w.started.scheduler);
      const before = held(w, own.id);
      w.clock.advance(1000);
      const once = value(await replaceSecret(hold, run, value(await openSecret(hold, run, own.id)), "token two"));
      assert.deepEqual(once, { ...own, replaced: new Date(w.clock.now()).toISOString(), replacedBy: run.caller });
      assert.notEqual(held(w, own.id)?.nonce, before?.nonce);
      assert.equal(await revealed(w, hold, ann, own.id), "token two");
      w.clock.advance(1000);
      const twice = value(
        await replaceSecret(hold, clock, value(await openSecret(hold, clock, own.id)), "token three"),
      );
      assert.equal(twice.replacedBy, clock.caller);
      assert.deepEqual(
        sealedSecrets(hold).find((each) => each.id === own.id),
        twice,
      );
      assert.equal(await revealed(w, hold, ann, own.id), "token three");
      refusedWith(await openSecret(hold, await w.admit(fay), own.id), "secret_not_callers");
      const rows = wholeObject(state);
      for (const token of ["token one", "token two", "token three"])
        for (const form of [token, hexOf(token)]) assert.ok(!rows.includes(form), `no row holds ${form}`);
      assert.ok(!rows.includes(String(before?.sealed)), "nothing is kept of the one replaced");
    },

  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  "a secret is replaced only by the package and in the calls that may open it": async (state) => {
    const { w, fay, ann, hold, entry } = await kept(state);
    const other = keeper(w, SAFETY);
    const ctx = await w.admit(ann);
    const opened = value(await openSecret(hold, ctx, entry.id));
    refusedWith(await replaceSecret(other.hold, ctx, opened, "next"), "secret_absent");
    refusedWith(await replaceSecret(hold, await w.admit(fay), opened, "next"), "secret_not_callers");
    refusedWith(await replaceSecret(hold, await w.admit(w.started.scheduler), opened, "next"), "secret_class_refused");
    for (const secret of [undefined, 7, "", "\ud800", "s".repeat(16_385)])
      refusedWith(await replaceSecret(hold, ctx, opened, secret), "secret_malformed");
    const keyless = keeper(restarted(w, undefined)).hold;
    refusedWith(await replaceSecret(keyless, ctx, opened, "next"), "seal_key_missing");
    await assert.rejects(replaceSecret(hold, ctx, { reveal: () => SECRET }, "next"), TypeError);
    assert.deepEqual(sealedSecrets(hold), [entry]);
    value(destroySecret(hold, ctx, entry.id));
    refusedWith(await replaceSecret(hold, ctx, opened, "next"), "secret_destroyed");
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });
  },

  "of two calls that opened one secret the first to replace it stands, and the other is told": async (state) => {
    const { w, ann, hold, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const run = await w.admit((await w.assistant(ann)).bearer);
    const [one, two] = [value(await openSecret(hold, ctx, entry.id)), value(await openSecret(hold, run, entry.id))];
    // Both begin before either has written.
    const outcomes = await Promise.all([replaceSecret(hold, ctx, one, "one"), replaceSecret(hold, run, two, "two")]);
    const stands = outcomes.map((outcome) => outcome.ok);
    assert.deepEqual([...stands].sort(), [false, true]);
    for (const outcome of outcomes) if (!outcome.ok) refusedWith(outcome, "secret_replaced");
    assert.equal(await revealed(w, hold, ann, entry.id), stands[0] ? "one" : "two");
    refusedWith(await replaceSecret(hold, ctx, one, "late"), "secret_replaced", "though the clock has not moved");
    value(await replaceSecret(hold, ctx, value(await openSecret(hold, ctx, entry.id)), "opened again"));
    assert.equal(await revealed(w, hold, ann, entry.id), "opened again");
  },

  "a secret replaced while it is being opened is opened as what replaced it": async (state) => {
    const { w, ann, hold, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const run = await w.admit((await w.assistant(ann)).bearer);
    const opened = value(await openSecret(hold, ctx, entry.id));
    let answered = false;
    const replacing = replaceSecret(hold, ctx, opened, "next").then((outcome) => {
      answered = true;
      return outcome;
    });
    // Begun before the replacement is written, and finished after it has answered.
    const late = value(await openSecret(hold, run, entry.id));
    assert.ok(answered, "the replacement answered before the opening did");
    value(await replacing);
    assert.equal(late.reveal(), "next");
    value(await replaceSecret(hold, run, late, "after"));
    assert.equal(await revealed(w, hold, ann, entry.id), "after");
  },

  // canon:szpcqh — A member is never deleted
  "a secret destroyed, or whose caller's session ended, while it is being replaced stays as that left it": async (
    state,
  ) => {
    const { w, ann, hold, login, entry } = await kept(state);
    const given = { purpose: login, member: actor("ann"), subject: "x", secret: SECRET };
    const ctx = await w.admit(ann);
    const other = value(await keepSecret(hold, ctx, given));
    const [first, second] = [
      value(await openSecret(hold, ctx, entry.id)),
      value(await openSecret(hold, ctx, other.id)),
    ];
    const replacing = replaceSecret(hold, ctx, first, "next");
    value(destroySecret(hold, ctx, entry.id));
    refusedWith(await replacing, "secret_destroyed");
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });
    const before = held(w, other.id);
    const ending = replaceSecret(hold, ctx, second, "next");
    tamper(w.own, sql`UPDATE ${SESSIONS} SET ended_at = ${entry.kept} WHERE member = 'ann'`);
    refusedWith(await ending, "secret_not_callers");
    assert.deepEqual(held(w, other.id), before);
  },

  "with no live key set nothing is sealed or opened, while listing and destroying go on": async (state) => {
    const { w, ann, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const published = "a seal key that was published, long enough";
    const live = (key: unknown) => liveToken(key) && key !== published;
    for (const sealKey of [undefined, null, "", 7, SEAL_KEY.slice(0, 31), published]) {
      const { hold, login } = keeper(restarted(w, sealKey, live));
      const given = { purpose: login, member: null, subject: "x", secret: SECRET };
      const before = w.everything();
      refusedWith(await keepSecret(hold, ctx, given), "seal_key_missing", String(sealKey));
      refusedWith(await openSecret(hold, ctx, entry.id), "seal_key_missing", String(sealKey));
      assert.equal(w.everything(), before);
      assert.deepEqual(sealedSecrets(hold), [entry]);
    }
    const { hold } = keeper(restarted(w, undefined, live));
    assert.notEqual(value(destroySecret(hold, ctx, entry.id)).destroyed, null);
    assert.deepEqual(held(w, entry.id), { nonce: null, sealed: null });

    const least = keeper(restarted(w, SEAL_KEY.slice(0, 32), live));
    const given = { purpose: least.login, member: null, subject: "x", secret: SECRET };
    const own = value(await keepSecret(least.hold, ctx, given));
    assert.equal(value(await openSecret(least.hold, ctx, own.id)).reveal(), SECRET, "32 characters are enough");
  },

  // canon:49xw68 — An update never restates a held key that seals members' account references
  "what was sealed opens after a restart under the same key, and under no other": async (state) => {
    const { w, ann, entry } = await kept(state);
    const ctx = await w.admit(ann);
    const same = keeper(restarted(w, SEAL_KEY)).hold;
    assert.equal(value(await openSecret(same, ctx, entry.id)).reveal(), SECRET);
    const other = keeper(restarted(w, `${SEAL_KEY}.`)).hold;
    refusedWith(await openSecret(other, ctx, entry.id), "secret_unreadable");
  },

  "an encryption that was altered, or moved to another row, package or member, does not open": async (state) => {
    const { w, fay, ann, hold, login, entry } = await kept(state);
    const other = keeper(w, SAFETY);
    const [asFay, asAnn] = [await w.admit(fay), await w.admit(ann)];
    const given = { purpose: login, subject: entry.subject, secret: "fay's own" };
    const fays = value(await keepSecret(hold, asFay, { ...given, member: actor("fay") }));
    const theirs = value(await keepSecret(other.hold, asAnn, { ...given, purpose: other.login, member: actor("ann") }));
    const { nonce, sealed } = held(w, entry.id) as { nonce: string; sealed: string };

    // Ann's encryption in fay's row, and in another package's.
    for (const id of [fays.id, theirs.id])
      tamper(w.own, sql`UPDATE ${SEALED_SECRETS} SET nonce = ${nonce}, sealed = ${sealed} WHERE secret = ${id}`);
    refusedWith(await openSecret(hold, asFay, fays.id), "secret_unreadable");
    refusedWith(await openSecret(other.hold, asAnn, theirs.id), "secret_unreadable");

    const whole = async (change: Parameters<W["rows"]>[0], back: Parameters<W["rows"]>[0], ctx = asAnn) => {
      tamper(w.own, change);
      refusedWith(await openSecret(hold, ctx, entry.id), "secret_unreadable");
      tamper(w.own, back);
      assert.equal(value(await openSecret(hold, asAnn, entry.id)).reveal(), SECRET);
    };
    const flipped = `${sealed.slice(0, -1)}${sealed.endsWith("0") ? "1" : "0"}`;
    const at = (id: string) => ({
      sealed: (text: string) => sql`UPDATE ${SEALED_SECRETS} SET sealed = ${text} WHERE secret = ${id}`,
      member: (name: string) => sql`UPDATE ${SEALED_SECRETS} SET member = ${name} WHERE secret = ${id}`,
      subject: (text: string) => sql`UPDATE ${SEALED_SECRETS} SET subject = ${text} WHERE secret = ${id}`,
      purpose: (name: string) => sql`UPDATE ${SEALED_SECRETS} SET purpose = ${name} WHERE secret = ${id}`,
      keptBy: (name: string) => sql`UPDATE ${SEALED_SECRETS} SET kept_by = ${name} WHERE secret = ${id}`,
      kept: (at: string) => sql`UPDATE ${SEALED_SECRETS} SET kept_at = ${at} WHERE secret = ${id}`,
      replaced: (at: string | null) => sql`UPDATE ${SEALED_SECRETS} SET replaced_at = ${at} WHERE secret = ${id}`,
      replacedBy: (name: string | null) => sql`UPDATE ${SEALED_SECRETS} SET replaced_by = ${name} WHERE secret = ${id}`,
    });
    const row = at(entry.id);
    await whole(row.sealed(flipped), row.sealed(sealed));
    await whole(row.member("fay"), row.member("ann"), asFay);
    await whole(row.subject("evil.example"), row.subject(entry.subject));
    await whole(row.purpose("tool_key"), row.purpose("source_login"));
    await whole(row.keptBy("fay"), row.keptBy("ann"));
    await whole(row.replaced(entry.kept), row.replaced(null));
    await whole(row.replacedBy("fay"), row.replacedBy(null));
    await whole(row.kept("2026-12-21T09:29:59.000Z"), row.kept(entry.kept));
  },

  "a secret, or what it is for, that is no text within its bounds is refused and nothing is kept": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const { hold, login } = keeper(w);
    const ctx = await w.admit(fay);
    const given = { purpose: login, member: null, subject: "x", secret: SECRET as unknown };
    for (const secret of [undefined, null, 7, "", {}, "\ud800", "s".repeat(16_385), "🗝".repeat(16_385)])
      refusedWith(await keepSecret(hold, ctx, { ...given, secret }), "secret_malformed");
    for (const subject of [undefined, 7, "", "s".repeat(501), "🗝".repeat(501)])
      refusedWith(await keepSecret(hold, ctx, { ...given, subject: subject as string }), "arguments_malformed");
    const { member: _unsaid, ...noMember } = given;
    refusedWith(await keepSecret(hold, ctx, noMember as unknown as typeof given), "arguments_malformed");
    assert.deepEqual(sealedSecrets(hold), []);
    // Characters are counted, not the units a text is held in: a key emoji is two.
    for (const letter of ["s", "🗝"]) {
      const [subject, longest] = [letter.repeat(500), letter.repeat(16_384)];
      const entry = value(await keepSecret(hold, ctx, { ...given, subject, secret: longest }));
      assert.equal(entry.subject, subject);
      assert.equal(await revealed(w, hold, fay, entry.id), longest);
    }
  },

  "a package is bound once, with purposes of its own, each named once and well": async (state) => {
    const w = world(state);
    const bind = (owner: PackageName, ...purposes: SecretPurpose[]) =>
      bindSecretsPackage(w.started.sealed, owner, purposes);
    const login = purpose(FETCH, "source_login", "interface");
    refusedWith(bind(SAFETY, login), "secret_purpose_not_owned");
    refusedWith(bind(FETCH, login, purpose(FETCH, "source_login", "scheduler")), "secret_purpose_duplicated");
    value(bind(FETCH, login));
    refusedWith(bind(FETCH, login), "secrets_package_bound");
    for (const name of ["", "Source", "source login", "source__login", "_x"])
      refusedWith(declareSecretPurpose(FETCH, name, ["interface"]), "secret_purpose_malformed", name);
    for (const classes of [[], ["wizard"], ["interface", "toString"]])
      refusedWith(declareSecretPurpose(FETCH, "source_login", classes as CallerClass[]), "secret_purpose_malformed");
    const made = { owner: SAFETY, name: "Bad Name", opensFor: ["stranger"] } as unknown as SecretPurpose;
    for (const forged of [made, Object.assign(Object.create(Object.getPrototypeOf(login)), made)])
      assert.throws(() => bind(SAFETY, forged), TypeError, "a purpose declareSecretPurpose did not make");
  },

  "a secret's id is read back from outside in the form it was made, and in no other": async (state) => {
    const { entry } = await kept(state);
    assert.equal(value(parseSealedSecretId(entry.id)), entry.id);
    for (const id of ["", 7, null, `${entry.id}0`, entry.id.toUpperCase(), entry.id.slice(7)])
      refusedWith(parseSealedSecretId(id), "sealed_secret_id_malformed", String(id));
  },
});

/** Everything any table of the case's object holds, every package's and the store's own, as text. */
function wholeObject(state: DurableObjectState): string {
  const { sql } = state.storage;
  const names = [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT GLOB '_cf_*'")];
  return JSON.stringify(names.map(({ name }) => [name, [...sql.exec(`SELECT * FROM "${name}"`)]]));
}

/** The world with credentials started again over the same tables, under the seal key given. */
function restarted(w: W, sealKey: unknown, live = liveToken): W {
  const hold = value(bindOpsPackage(createOps(w.clock), CREDENTIALS_PACKAGE));
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  return { ...w, started: value(startJudgingTokens(w.own, hold, w.clock, randomness, OPERATOR_TOKEN, live, sealKey)) };
}
