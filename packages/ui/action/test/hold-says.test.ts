// What Litigation hold says of what it covers, of a document that is gone and of a hold that was released; that its forms
// begin empty again; and what a packet calls the documents of its chronology. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { documentIn } from "../src/counsel-named.ts";
import type { More } from "../src/counsel-seen.ts";
import { litigationHold } from "../src/hold.ts";
import { EMPTY, formOf, type HoldView, nowSent } from "../src/hold-seen.ts";
import { disputeFrom } from "../src/hold-told.ts";
import { action, drawn, OWN, UNREAD, words, yes } from "./drawn.ts";

const AT = "2026-10-09T17:00:00.000Z";
const gone = (code: string) => ({ is: "refused", refusal: { code }, op: null }) as never;
const HOLD = {
  ...{ hold: "LHOLD-1", on: { action: "ACTN-1" }, why: words("A lawyer threatened to sue."), by: "mai", at: AT },
  ...{ from: null, noticesSent: [], released: null, withheld: false },
};
const listed = (more: object, ...items: readonly object[]) => yes({ given: { items, next: null, ...more }, more: {} });
const holds = (...items: readonly object[]) => listed({ unseen: [] }, ...items);
const MEMBERS = yes({ members: ["ana", "bo", "mai"], more: false });
const onAction = (readings: object = {}, memory: object = {}) =>
  drawn(litigationHold, {
    subject: "ACTN-1",
    readings: {
      ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), cases: yes({ cases: [], next: null }) },
      ...{ action: yes({ action: action({}) }), members: MEMBERS },
      ...{ holds: holds(), threats: listed({}), pressure: listed({}), ...readings },
    },
    memory,
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
test("the form says what of a document a hold covers, and isn't there for what the reader can't see", () => {
  const form = onAction();
  assert.ok(form.says("screen.hold.on-documents") && form.acts.includes("place_hold"));
  const nowhere = onAction({ holds: gone("action_unknown"), action: gone("action_unknown") });
  assert.ok(!nowhere.acts.includes("place_hold"));
  assert.ok(onAction({ holds: UNREAD }).acts.includes("place_hold"));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a form that was sent begins empty again, and another keeps what stands in it", () => {
  const first = { memory: EMPTY } as HoldView;
  const then = { memory: { ...EMPTY, ...nowSent(first, "hold") } } as HoldView;
  assert.deepEqual(
    [formOf(first, "hold"), formOf(then, "hold"), formOf(then, "press")],
    ["hold-0", "hold-1", "press-0"],
  );
  const { text } = onAction({}, { sent: then.memory.sent });
  assert.ok(text.includes('"hold-1-dispute"') && !text.includes('"hold-0-') && text.includes('"press-0-note"'));
});

test("nobody is asked whether they tell themselves, and nobody and somebody is no answer", () => {
  const { text } = onAction();
  assert.ok(text.includes('"value":"bo"') && !text.includes('"value":"ana"'));
  const given = (...ticks: readonly string[]) =>
    ({ typed: (name: string) => (name.endsWith("-dispute") ? "The lease." : ""), ticked: () => ticks }) as never;
  assert.deepEqual(disputeFrom("hold-0", given("bo", "nobody")), { missing: "screen.hold.tell-either" });
  assert.deepEqual((disputeFrom("hold-0", given("nobody")) as { readonly tell: unknown }).tell, []);
});

test("a hold that was released still says what its dispute was about and who was told, and takes no more", () => {
  const released = { ...HOLD, released: { by: "ana", at: AT, why: words("It was dropped.") } };
  const dispute = yes({
    dispute: words("Whether the lease was lawful."),
    told: [{ member: "bo", at: AT }],
    withheld: false,
  });
  const shown = onAction({ holds: holds(released), dispute }, { telling: "LHOLD-1" });
  assert.ok(shown.text.includes("Whether the lease was lawful.") && shown.says("screen.hold.told"));
  assert.ok(!shown.acts.includes("tell_of_hold") && !shown.acts.includes("release_litigation_hold"));
  assert.ok(onAction({ holds: holds(HOLD), dispute }, { telling: "LHOLD-1" }).acts.includes("tell_of_hold"));
});

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a document that was removed for good is said to be, and one that couldn't be read isn't", () => {
  const noticed = { ...HOLD, noticesSent: [{ by: "mai", on: "2026-10-08", held: { document: "INFO-1" } }] };
  const shown = (document: unknown) =>
    onAction({
      holds: yes({ given: { items: [noticed], next: null, unseen: [] }, more: { "document:INFO-1": document } }),
    });
  const [removed, unread] = [shown(gone("document_unknown")), shown(UNREAD)];
  const told = ({ says }: typeof removed) => [
    says("screen.action.document-removed"),
    says("screen.action.name-unread"),
  ];
  assert.deepEqual(
    [told(removed), told(unread)],
    [
      [true, false],
      [false, true],
    ],
  );
});

test("a document that shows a happening of a packet is called by its name, asked with the others", () => {
  const one = (document: string, here: string | null) => ({
    ...{ document, here, name: null, address: null, linkKept: false, leftOut: false },
  });
  const more = { "outside:0": yes([one("INFO-1", "minutes.pdf"), one("INFO-2", null)]) } as unknown as More;
  assert.ok(JSON.stringify(documentIn(more, "INFO-1")).includes("minutes.pdf"));
  assert.ok(JSON.stringify(documentIn(more, "INFO-2")).includes("screen.document.a-document"));
  const unread = { "outside:0": UNREAD } as unknown as More;
  assert.ok(JSON.stringify(documentIn(unread, "INFO-1")).includes("screen.action.name-unread"));
});
