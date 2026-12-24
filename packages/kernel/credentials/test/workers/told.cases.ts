// What members are told of who can get in: a browser their account was used from for the first time, told to them alone;
// and signing keys approved, told to the administrators.
import assert from "node:assert/strict";
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BrowserMark,
  CREDENTIALS_PACKAGE,
  endSignIn,
  registerOwnKey,
  registerSecurityItems,
  SECURITY_ITEMS,
  setKeyStatus,
  signIn,
} from "../../contract.ts";
import { actor, DAY, keyFor, PASSWORD, value, world } from "./support.ts";

type W = ReturnType<typeof world>;

/** What reads the items one producer puts before the member of a session. */
function reading(w: W, producer: string) {
  const catalog = createItemCatalog();
  value(
    registerSecurityItems(w.started.root, value(bindItemPackage(catalog, CREDENTIALS_PACKAGE.name, SECURITY_ITEMS))),
  );
  const reader = itemReader(catalog);
  return async (session: string): Promise<readonly ReadItem[]> => {
    const { producers } = value(await readItems(reader, await w.admit(session), 10, new Promise<never>(() => {})));
    const read = producers.find((one) => one.producer.name === producer);
    return read?.answered === true ? read.items : assert.fail(JSON.stringify(producers));
  };
}

export const Cases = casesObject({
  // canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
  "a member alone is told once of a browser they never signed in from, by when and never where": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const told = reading(w, "browsers_not_seen_before");
    await w.member("ann", fay);
    const entering = async (handle: string, browser?: unknown) =>
      w.done(undefined, signIn, { handle, password: PASSWORD, computer: "own", browser });
    assert.deepEqual(await told(fay), [], "the first browser of all is not told");

    const first = await entering("ann", "chosen by its holder");
    const [item, ...none] = await told(first.session);
    assert.deepEqual(none, []);
    assert.deepEqual(
      [item?.summary, item?.addressed, item?.raised, item?.options.map(({ op }) => op.name)],
      [
        { code: "new_browser", values: {} },
        [{ to: "member", member: "ann" }],
        { at: new Date(w.clock.now()).toISOString() },
        ["end_sign_in", "change_password"],
      ],
    );
    assert.deepEqual(await told(fay), [], "not even an administrator is told of another's");

    const again = await entering("ann", first.browser);
    assert.equal(again.browser, first.browser, "a browser keeps what it holds");
    assert.deepEqual(
      (await told(again.session)).map(({ id }) => id),
      [item?.id],
      "nor is it told again",
    );
    const forged = `csb_${"0".repeat(64)}` as BrowserMark;
    assert.notEqual((await entering("ann", forged)).browser, forged, "nobody chooses one");
    const fays = await entering("fay", first.browser);
    assert.equal((await told(fays.session)).length, 1, "a browser another member used is new to this one");

    await w.done(again.session, endSignIn, { session: first.id });
    const ended = (await told(again.session)).find(({ id }) => id === item?.id);
    assert.deepEqual(
      ended?.options.map(({ op }) => op.name),
      ["change_password"],
    );
    w.clock.advance(31 * DAY);
    assert.deepEqual(
      await told((await entering("ann", first.browser)).session),
      [],
      "after 30 days it is told no more",
    );
    assert.ok(!w.everything().includes(first.browser.slice(4)), "only its digest is kept");
    w.clock.advance(401 * DAY);
    assert.equal((await told((await entering("ann")).session)).length, 1, "nor is one after years away their first");
  },

  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "every administrator is told of a signing key approved, though it is revoked at once": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const told = reading(w, "signing_keys_approved");
    const key = { member: actor("ann"), key: keyFor(1) };
    await w.done(ann, registerOwnKey, { key: key.key });
    assert.deepEqual(await told(fay), [], "waiting is the roster's to say");
    await w.done(fay, setKeyStatus, { ...key, status: "approved" });
    const [item] = await told(fay);
    assert.deepEqual(item?.summary, { code: "key_approved", values: { by: "fay", member: "ann" } });
    assert.deepEqual(item?.addressed, [{ to: "administrators" }]);
    assert.deepEqual(await told(ann), []);
    await w.done(fay, setKeyStatus, { ...key, status: "revoked" });
    const [after, ...more] = await told(fay);
    assert.deepEqual([after?.id, after?.options, more], [item?.id, [], []], "with nothing left to take back");
    w.clock.advance(31 * DAY);
    const later = await w.done(undefined, signIn, { handle: "fay", password: PASSWORD });
    assert.deepEqual(await told(later.session), []);
  },
});
