// Where the rules of a case are chosen, the office whose act it was is told from another of its name; and what an owner
// reads of an act that an edition states and whose event was withdrawn since.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import type { Reading } from "@civicsmith/ui-shell";
import { docket } from "../src/docket.ts";
import { toldOf } from "../src/docket-sign.ts";
import { at, beside, CHOSEN, draft, RULES, standing } from "./a-draft.ts";
import { AT, drawn, yes } from "./drawn.ts";

const CLERK: Entity = {
  ...{ id: "ENT-1" as Entity["id"], kind: "office", label: "City Clerk", aliases: [], identifiers: [] },
  ...{ registered: "2026-12-30T10:00:00.000Z" as Entity["registered"], removed: [] },
};
const WAITING: Reading<never> = { is: "waiting" };
const others = (shared: boolean): Chosen["others"] => ({ is: "read", value: { shared, who: null } });

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("an act offered for a case says what tells its office from another of the name, and that this is still being read", () => {
  const offered = (its: Chosen["others"]) => {
    const given = {
      ...{ determination: "DETR-1", act: { event: "EVT-1", office: "ENT-1" }, standing: { is: "live" } },
      ...{ supersedes: null, rests: [], withheld: false },
      norms: [{ norm: "NORM-1", portion: null, reads: null, says: null, shows: { by: {}, part: null }, answers: [] }],
    };
    const apart = { of: "apart", is: { entity: CLERK, others: its } satisfies Chosen };
    const acts = [{ determination: CHOSEN.determination, act: yes({ given, each: [yes(apart)] }) }];
    const found = beside(draft({ rules: RULES }), [{ acts, stated: [], isPart: false }]);
    return at({
      ...{ standing: standing("owner"), draft: yes(draft({ rules: RULES })) },
      ruled: yes({ given: { position: "owner" }, each: [found] }),
    });
  };
  const [added, waits] = ["screen.subject.added-on", "screen.subject.who-waiting"];
  assert.deepEqual(
    [others(true), others(false), WAITING].map((its) => [offered(its).says(added), offered(its).says(waits)]),
    [
      [true, false],
      [false, false],
      [false, true],
    ],
  );
});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("an act that an edition states without its event is told to an owner with the way to the act and what they can do", () => {
  const [CASE, ACT] = ["CASE-2026-2k7m2p9qa3xtn6bw", "DETR-2026-2k7m2p9qa3xtn6bw"];
  const facts = JSON.stringify({ title: "The lease", chain: [], materials: [] });
  const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${facts}` } };
  const values = { is: "act", says: null, why: "event_withdrawn", determination: ACT };
  const late = { key: `act_withdrawn ${ACT}`, code: "act_withdrawn", values, since: AT };
  const owed = { case: CASE, since: AT, owes: "late", edition: 1, mayBeDisclosed: false, late };
  const own = yes({ name: "The lease", position: "owner" });
  const told = drawn(docket, {
    subject: CASE,
    readings: {
      page: yes({ given: { editions: [], laterMissing: null, edition }, each: [own] }),
      owes: yes({ items: [owed], next: null, untold: [] }),
    },
  });
  for (const key of [
    codeWord("case-checks", "act_withdrawn"),
    codeWord("case-checks.over-is", "act"),
    codeWord("case-checks.over-why", "event_withdrawn"),
    "screen.case.rule-to-act",
    "screen.docket.event-over",
    "screen.docket.outcome-over",
  ])
    assert.ok(told.says(key), key);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("that no machine could read a document, or a part of it, is said of it before an entry is signed", () => {
  const unreadOf = (unread: "all" | "part" | null) => {
    const told: Parameters<typeof toldOf>[1]["told"] = {
      ...{ stamps: [], final: true, lacksTarget: false, otherLimited: false, senderUntold: false },
      ...{
        withdrawnOnce: false,
        messages: [],
        mayBeListedAs: [],
        notAllNamed: false,
        before: null,
        persons: [],
        truncated: false,
      },
      ...{ contacts: { found: [], readsStreets: true }, pointsToOriginal: false, otherForms: [] },
      copy: { signedIn: false, supplied: true, cleaned: null, holds: null, publicBy: null, printed: null, unread },
    };
    const address = { subject: "CASE-1", within: null, secret: null };
    const shown = JSON.stringify(toldOf({ address, readings: { filing: WAITING } }, { told }));
    return ["all", "part"].filter((one) => shown.includes(`screen.docket.contacts-unread-${one}`));
  };
  assert.deepEqual([unreadOf("all"), unreadOf("part"), unreadOf(null)], [["all"], ["part"], []]);
});
