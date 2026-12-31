// What a member is told of the things they are signed in on, and administrators of whether two of them hold recovery
// codes.
import assert from "node:assert/strict";
import { deactivateMember, endorseAdministrator } from "@civicsmith/kernel-authority";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CREDENTIALS_PACKAGE,
  issueRecoveryCodes,
  registerSecurityItems,
  SECURITY_ITEMS,
  signIn,
  signIns,
  twoHoldRecoveryCodes,
} from "../../contract.ts";
import { actor, PASSWORD, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
  "a member tells a phone from a computer they are signed in on, and nothing finer is kept": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const on = (device?: unknown) =>
      w.act(undefined, signIn, { handle: "ann", password: PASSWORD, computer: "own", device });
    for (const device of ["Pixel 9", "", 7]) refusedWith(await on(device), "arguments_malformed", String(device));
    const { session } = await w.done(undefined, signIn, {
      handle: "ann",
      password: PASSWORD,
      computer: "own",
      device: "phone",
    });
    for (const device of ["tablet", "computer", null]) assert.equal((await on(device)).ok, true, String(device));
    // The first is that of joining, which told nothing.
    const kinds = (await w.look(session, signIns, {})).map(({ device }) => String(device)).toSorted();
    assert.deepEqual(kinds, ["computer", "null", "null", "phone", "tablet"]);

    const catalog = createItemCatalog();
    value(
      registerSecurityItems(w.started.root, value(bindItemPackage(catalog, CREDENTIALS_PACKAGE.name, SECURITY_ITEMS))),
    );
    const { producers } = value(
      await readItems(itemReader(catalog), await w.admit(session), 10, new Promise<never>(() => {})),
    );
    const read = producers.find((one) => one.producer.name === "browsers_not_seen_before");
    assert.ok(read?.answered === true);
    assert.deepEqual(read.items.map(({ summary }) => summary.code).toSorted(), [
      "new_browser",
      "new_computer",
      "new_phone",
      "new_tablet",
    ]);
  },

  // canon:btggfk — Recovery codes
  "administrators alone are told whether two of them hold recovery codes, and never who": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const bob = await w.member("bob", fay);
    const two = async () => w.look(fay, twoHoldRecoveryCodes, {});
    assert.deepEqual(await two(), { two: false });
    await w.done(fay, issueRecoveryCodes, {});
    await w.done(bob, issueRecoveryCodes, {});
    assert.deepEqual(await two(), { two: false }, "a member who doesn't administer isn't counted");
    await w.done(fay, endorseAdministrator, { candidate: { member: actor("ann") } });
    assert.deepEqual(await two(), { two: false }, "nor an administrator with none");
    await w.done(await w.signedIn("ann"), issueRecoveryCodes, {});
    assert.deepEqual(await two(), { two: true });
    refusedWith(await w.act(bob, twoHoldRecoveryCodes, {}), "not_an_administrator");
    refusedWith(await w.act(undefined, twoHoldRecoveryCodes, {}), "class_refused");
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    assert.deepEqual(await two(), { two: true });
  },
});
