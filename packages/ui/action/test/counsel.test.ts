// What Brief counsel says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord, say } from "@civicsmith/edge-words";
import { briefCounsel } from "../src/counsel.ts";
import { packetFile } from "../src/counsel-file.ts";
import { begun as beginning, nextOf } from "../src/counsel-making.ts";
import { EMPTY, fieldIn, type Holds, NEW, type Packet } from "../src/counsel-seen.ts";
import { action, drawn, OWN, page, UNREAD, WENT, words, yes } from "./drawn.ts";

const AT = "2026-10-09T17:00:00.000Z";
const HOLDS = {
  matters: [
    {
      ...{ question: "INQ-1", open: true },
      strength: {
        capture: { state: "graded", letter: "B", sourceWithheld: false },
        connection: { state: "unrated", letter: null },
        testimony: { state: "unrated", letter: null },
      },
    },
    {
      ...{ determination: "DET-1", standing: { is: "live" }, rests: [], norms: ["NORM-1"] },
      states: [{ norm: "NORM-1", portion: null, says: null, from: [], why: "not_stated" }],
    },
  ],
  ...{ challenged: [], pressure: [], exhibits: [], standard: null, norms: [], stake: null, discloses: [], brief: null },
  chronology: { whatTheyDid: [], whatWeDid: [], refused: [], cut: false },
  theories: [
    {
      says: words("The notice may have come late."),
      remedy: null,
      norms: [],
      by: "ana",
      machine: true,
      proposal: "WORK-1",
    },
  ],
  deadlines: [{ rule: "government_claim", citation: "Gov. Code § 911.2", of: null, due: null }],
  ...{ organizations: [], removed: [], gone: false, withheld: false },
};
const PACKET = {
  ...{ packet: "BRIEF-1", version: 1, action: null, project: OWN.project, for: "claim", tier: "undetermined" },
  marked: ["for_counsels_review", "no_legal_advice", "not_for_filing"],
  ...{
    counsel: null,
    why: words("They threatened to sue."),
    by: "mai",
    at: AT,
    moved: false,
    seen: "s1",
    holds: HOLDS,
  },
};
const stamp = {
  ...{ identity: { team: "undetermined", domain: null, stake: null }, matterStake: null, bar: null },
  ...{ author: { level: "team" }, date: AT, sha256: "9f", bytes: 2 },
};
const COMMON = {
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), cases: yes({ cases: [], next: null }) },
};
const onPacket = (more: object = {}, memory: object = {}) =>
  drawn(briefCounsel, {
    subject: "BRIEF-1",
    readings: {
      ...COMMON,
      one: yes({ given: { packet: { ...PACKET, ...more }, versions: 1, otherwise: [] }, more: {} }),
    },
    memory,
  });

// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
test("a packet can be put together with nothing determined, and at the third tier a lawyer has to be named", () => {
  const at = (governs: string) =>
    drawn(briefCounsel, {
      subject: "ACTN-1",
      readings: {
        ...{ ...COMMON, listed: yes(page()) },
        action: yes({ action: action({ tier: { ofKind: governs, stated: governs, governs } }) }),
      },
    });
  const third = at("not_without_counsel");
  assert.ok(third.acts.includes("assemble_packet"));
  assert.ok(third.says("screen.brief-counsel.counsel-must"));
  assert.ok(at("file_freely").says("screen.brief-counsel.counsel-may"));
});

// canon:n7d7y9 — Brief counsel
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
test("every part of a packet and of its file carries its marks, and a deadline whose day isn't known is said", () => {
  const { keys, says } = onPacket();
  const parts = keys.filter((key) => key === "counsel-packets.not_for_filing").length;
  // Its head, and its eight parts.
  assert.equal(parts, 9);
  assert.ok(says("screen.brief-counsel.candidate"));
  assert.ok(says("screen.brief-counsel.day-untold"));
  const file = packetFile({ text: "{}", stamp } as never, PACKET as unknown as Packet, HOLDS as unknown as Holds, {});
  const sections = file.split("\n").flatMap((line, nth, all) => (line.startsWith("== ") ? [all[nth + 1] ?? ""] : []));
  assert.equal(sections.length, 8);
  for (const marks of sections)
    assert.ok(marks.includes(say({ key: codeWord("counsel-packets", "no_legal_advice") } as never)), marks);
  assert.ok(file.includes(say({ key: "screen.brief-counsel.file-day-untold" })));
});

// canon:tnxf4b — The removal of cited material is never silent
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
test("what went is told to whoever reads the packet and stays out of its file, which names no member and no reason why nothing stands", () => {
  const holds = {
    ...HOLDS,
    removed: [WENT],
    matters: [{ ...HOLDS.matters[1], states: [{ norm: "NORM-1", portion: null, says: null, why: "not_publishable" }] }],
    theories: [{ ...HOLDS.theories[0], by: "rosa-the-writer", machine: false }],
    brief: { template: "TMPL-1", version: 1, words: "To", blanks: [{ name: "venue", value: null, why: "expunged" }] },
  };
  assert.ok(onPacket({ holds }).says("screen.subject.removed-from-letter"));
  const packet = { ...PACKET, holds } as unknown as Packet;
  const file = packetFile({ text: "{}", stamp } as never, packet, holds as unknown as Holds, {});
  assert.ok(file.includes(say({ key: codeWord("action", "not_stated") })));
  assert.ok(file.includes(say({ key: "screen.brief-counsel.file-blank" })));
  for (const inside of ["INFO-9", "rosa-the-writer", say({ key: codeWord("action", "not_publishable") })])
    assert.ok(!file.includes(inside), inside);
});

test("a reader who may not see all of a packet takes no file of it, and writes no next version of one whose parts are kept from them", () => {
  const whole = onPacket();
  assert.ok(whole.says("screen.brief-counsel.save"));
  assert.ok(whole.says("screen.brief-counsel.next"));
  const part = onPacket({ holds: { ...HOLDS, withheld: true } });
  assert.ok(part.says("screen.brief-counsel.file-withheld"));
  assert.ok(!part.says("screen.brief-counsel.save"));
  const head = onPacket({ holds: null });
  assert.ok(head.says("screen.brief-counsel.holds-withheld"));
  for (const key of ["save", "next"]) assert.ok(!head.says(`screen.brief-counsel.${key}`), key);
});

// canon:343836 — A write over a stale base is never silently applied
test("a packet whose ground moved says so, and a next version begun before another was made is begun again", () => {
  assert.ok(onPacket({ moved: true }).says("screen.brief-counsel.moved"));
  const begun = (seen: string) => onPacket({}, { draft: { ...NEW, of: { packet: "BRIEF-1", seen, action: null } } });
  assert.ok(!begun("s1").says("screen.brief-counsel.next-stale"));
  assert.ok(begun("s0").says("screen.brief-counsel.next-stale"));
  assert.ok(begun("s0").says("screen.brief-counsel.begin-anew"));
});

test("nothing typed for one version of a packet stands in the next, which begins with what the last holds", () => {
  const of = nextOf(PACKET as unknown as Packet, {});
  // The mark that the assistant proposed a theory is read from its proposal, which the next version names again.
  assert.equal(of?.theories[0]?.proposal, "WORK-1");
  const first = beginning({ memory: EMPTY }, of);
  const second = beginning({ memory: { ...EMPTY, ...first } }, of);
  assert.equal(second.draft?.theories[0]?.says.words, "The notice may have come late.");
  assert.notEqual(fieldIn(first.draft ?? NEW, "theory-0"), fieldIn(second.draft ?? NEW, "theory-0"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the file says which name could not be read, how to reach the lawyer, the act a deadline is counted from, and a template's version", () => {
  const holds = {
    ...HOLDS,
    deadlines: [{ rule: "government_claim", citation: "Gov. Code § 911.2", of: "DETR-1", due: null }],
    brief: { template: "TMPL-1", version: 3, words: "To {{addressee_role}}", blanks: [] },
  };
  const packet = {
    ...PACKET,
    counsel: { name: "Priya Shah", of: "Tenant Law Center", contact: "510-555-0142" },
    holds,
  };
  const more = { "question:INQ-1": UNREAD, "determination:DETR-1": UNREAD };
  const file = packetFile({ text: "{}", stamp } as never, packet as unknown as Packet, holds as unknown as Holds, more);
  const unread = say({ key: "screen.brief-counsel.name-unread" });
  assert.ok(file.includes(`INQ-1 (${unread})`));
  assert.ok(file.includes(`${say({ key: "screen.brief-counsel.counted-from" })} `));
  assert.ok(file.includes(`DETR-1 (${unread})`));
  assert.ok(file.includes("510-555-0142"));
  assert.ok(file.includes(say({ key: "screen.send.version-n", values: { version: 3 } })));
});
