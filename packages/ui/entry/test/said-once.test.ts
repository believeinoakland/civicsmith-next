// What joining and setting up say of a handle that can't be had, of a link that no longer works, and of offices entered
// before a place is chosen: each once, and as what it is. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { HandleCheck, InvitationOffer } from "@civicsmith/kernel-authority";
import { actsIn, type Given, keysIn, type Reading, type View } from "@civicsmith/ui-shell";
import { join } from "../src/join.ts";
import { OFFICE_MEMORY, type OfficeMemory, offices } from "../src/offices.ts";
import { OPS } from "../src/ops.ts";

type Checked = Reading<HandleCheck>;
type Offer = Reading<InvitationOffer>;
const WAITING = { is: "waiting" } as const;
const refused = (code: string) => ({ is: "refused", refusal: { code }, op: null }) as const;
const OFFER: Offer = {
  is: "read",
  value: {
    administrator: false,
    capabilities: [],
    expiresAt: "2027-01-07T00:00:00.000Z" as InvitationOffer["expiresAt"],
  },
};
const given = (typed: Readonly<Record<string, string>> = {}): Given => ({
  typed: (field) => typed[field] ?? "",
  chosen: () => null,
  ticked: () => [],
  file: () => null,
  picked: () => [],
  reason: "",
  password: "",
});

/** What the act of an op sends, or says is missing. */
function sent(view: View, op: string, typed?: Readonly<Record<string, string>>): unknown {
  const acts = new Map<string, { readonly args: (given: Given) => unknown }>();
  JSON.stringify(view, (_, at) => {
    if (at?.is === "act") acts.set(at.op, at.options);
    return at;
  });
  return (acts.get(op) ?? assert.fail("not offered")).args(given(typed));
}
/** An invitation opened, with what came of asking for it, and of asking whether a handle can be had. */
const opened = (offer: Offer, handle: Checked = WAITING, asked = ""): View =>
  join.draw({
    address: { subject: null, within: null, secret: "s" },
    beside: null,
    me: null,
    readings: { offer, handle },
    memory: { ...join.memory, asked },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => 0,
  });

// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
test("a handle that the field says can't be had isn't sent, and its reason isn't said again at the button", () => {
  const pressed = (handle: Checked, typed: string): unknown =>
    sent(opened(OFFER, handle, "admin"), OPS.signIn.name, { handle: typed });
  const [other, goesOn] = [{ missing: "screen.join.handle-other" }, { missing: "screen.entry.password-short" }];
  const found = (handle: HandleCheck["handle"]): Checked => ({ is: "read", value: { handle, suggestions: [] } });
  assert.deepEqual(pressed(refused("handle_reserved"), "admin"), other);
  assert.deepEqual(pressed(refused("handle_malformed"), " Admin "), other);
  assert.deepEqual(pressed(found("taken"), "admin"), other);
  // What is known is of the handle asked about alone; while it isn't known, the program judges.
  assert.deepEqual(pressed(refused("handle_reserved"), "ben"), goesOn);
  assert.deepEqual(pressed(found("free"), "admin"), goesOn);
  assert.deepEqual(pressed(WAITING, "admin"), goesOn);
});

// canon:f726xp — A used or leaked invitation link reveals nothing
test("a link that no longer works is told so, and not as something that could not be read", () => {
  const says = (offer: Offer) => {
    const keys: readonly string[] = keysIn(opened(offer));
    return ["screen.join.no-link", "screen.shell.could-not-read"].map((key) => keys.includes(key));
  };
  assert.deepEqual(says(refused("invitation_unusable")), [true, false]);
  assert.deepEqual(says(refused("failed")), [false, true]);
  assert.deepEqual(actsIn(opened(refused("invitation_unusable"))), []);
});

// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
test("offices aren't entered before a place is chosen, and places that have none are told so", () => {
  const shown = (places: number | null, filled: OfficeMemory["filled"] = null): View =>
    offices(
      {
        readings: {},
        memory: { ...OFFICE_MEMORY, filled },
        remember: () => {},
        now: () => 0,
        liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
      },
      places,
    );
  assert.deepEqual(
    [0, 1, null].map((places) => sent(shown(places), OPS.seedOffices.name)),
    [{ missing: "screen.setup.no-place-yet" }, {}, {}],
  );
  const says = (held: number) => {
    const keys: readonly string[] = keysIn(shown(1, { created: 0, held }));
    return ["screen.setup.no-offices-held", "screen.setup.offices-entered"].map((key) => keys.includes(key));
  };
  assert.deepEqual(says(0), [true, false]);
  assert.deepEqual(says(3), [false, true]);
});
