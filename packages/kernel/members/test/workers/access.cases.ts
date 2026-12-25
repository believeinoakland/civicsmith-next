// The acts that give someone access, through their ops in workerd: that each asks for the password, and is told to
// the administrators and to nobody else.
import assert from "node:assert/strict";
import {
  bindItemPackage,
  createItemCatalog,
  itemReader,
  type ReadItem,
  readItems,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import { registerPasswordCheck } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ACCESS_ITEMS,
  type Cover,
  createWebsiteKey,
  deactivateMember,
  endorseAdministrator,
  inviteMember,
  MEMBERS_PACKAGE,
  reactivateMember,
  registerAccessItems,
  setCapabilities,
  setJoinLink,
  withdrawWebsiteKey,
} from "../../contract.ts";
import { actor, DAY, value, world } from "./support.ts";

const never = () => new Promise<never>(() => {});

export const Cases = casesObject({
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "each act that changes administrators or gives someone access asks for the password, and shutting a door asks nothing":
    async (state) => {
      const w = world(state);
      await w.founded();
      await w.member("ann");
      value(registerPasswordCheck(w.ops, async () => ({ ok: true, value: true })));
      const capabilities = ["contribute"];
      const [cover, doors] = ["C", { capabilities, dailyCap: 1, invitationDays: null }];
      const asked = async (op: string, args: unknown) => {
        const said = await w.door({ op, args, credential: "session:fay" });
        return !said.ok && said.code === "password_required";
      };
      for (const [op, args] of [
        ["invite_member", { cover, capabilities }],
        ["reactivate_member", { member: "ann" }],
        ["set_capabilities", { member: "ann", capabilities }],
        ["create_website_key", doors],
        ["set_join_link", { on: true, ...doors }],
        ["endorse_administrator", { candidate: { member: "ann" } }],
        ["vote_administrator_removal", { member: "ann", reason: "r" }],
        ["step_down", {}],
      ] as const)
        assert.equal(await asked(op, args), true, op);
      for (const [op, args] of [
        ["set_join_link", { on: false }],
        ["withdraw_website_key", {}],
        ["deactivate_member", { member: "ann", reason: null }],
      ] as const)
        assert.equal(await asked(op, args), false, op);
    },

  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "each act that gave someone access is told to every administrator, and to nobody else, for 30 days": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    for (const handle of ["ann", "bea"]) await w.member(handle);
    await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("ann") } });
    const reader = (() => {
      const catalog = createItemCatalog();
      value(registerAccessItems(w.root, value(bindItemPackage(catalog, MEMBERS_PACKAGE.name, ACCESS_ITEMS))));
      return itemReader(catalog);
    })();
    const told = async (by: string): Promise<readonly ReadItem[]> => {
      const [reading] = value(await readItems(reader, await w.admit(`session:${by}`), 20, never())).producers;
      return reading?.answered === true ? reading.items : assert.fail(JSON.stringify(reading));
    };
    w.clock.advance(31 * DAY);
    assert.deepEqual(await told("fay"), [], "what is older is told no more");

    const settings = { capabilities: ["contribute"], dailyCap: 1 } as const;
    const minutes = async (act: () => Promise<unknown>) => {
      await act();
      w.clock.advance(60_000);
    };
    await minutes(() => w.done("session:fay", inviteMember, { cover: "Green" as Cover, capabilities: ["publish"] }));
    await minutes(() => w.done("operator", inviteMember, { cover: "Blue" as Cover, capabilities: [] }));
    await minutes(() => w.done("session:ann", setCapabilities, { member: actor("bea"), capabilities: ["publish"] }));
    await minutes(() => w.done("operator", deactivateMember, { member: actor("bea"), reason: null }));
    await minutes(() => w.done("session:ann", reactivateMember, { member: actor("bea") }));
    await minutes(() => w.done("session:fay", createWebsiteKey, { ...settings, invitationDays: null }));
    await minutes(() => w.done("session:fay", withdrawWebsiteKey, {}));
    await minutes(() => w.done("session:fay", setJoinLink, { on: true, ...settings }));
    const items = await told("ann");
    assert.deepEqual(
      items.map(({ summary, options }) => [summary.code, summary.values.by, summary.values.who, options.length]),
      [
        ["join_link_opened", "fay", null, 1],
        ["website_key_created", "fay", null, 0],
        ["member_brought_back", "ann", "bea", 1],
        ["capabilities_set", "ann", "bea", 1],
        ["member_invited_by_operator", "operator", "Blue", 1],
        ["member_invited", "fay", "Green", 1],
      ],
    );
    assert.deepEqual(await told("fay"), items);
    assert.deepEqual(await told("bea"), []);
    const page = async (after: string | null) =>
      value(await readItemsAfter(reader, await w.admit("session:fay"), "access_given", after, 4, never()));
    const first = await page(null);
    const second = await page(first.answered ? first.next : "");
    assert.deepEqual(
      [first, second].flatMap((one) => (one.answered ? one.items : [])).map(({ id }) => id),
      items.map(({ id }) => id),
    );

    // An act is offered only while it could take the access back.
    const offered = async () =>
      (await told("ann")).filter(({ summary }) => summary.values.who === "bea").map(({ options }) => options.length);
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    assert.deepEqual(await offered(), [0, 1], "one who has left again isn't deactivated twice");
    await w.done("session:fay", reactivateMember, { member: actor("bea") });
    for (const by of ["session:fay", "session:ann"])
      await w.done(by, endorseAdministrator, { candidate: { member: actor("bea") } });
    assert.deepEqual(await offered(), [0, 0, 0], "an administrator is neither deactivated nor given capabilities so");
  },
});
