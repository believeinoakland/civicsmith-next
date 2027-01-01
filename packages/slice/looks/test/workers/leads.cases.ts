// Members' leads: written, shared and looked into by members in their own session, and read by those they reach alone.
import assert from "node:assert/strict";
import { serve } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  LEAD_TEXT_MAX,
  type Lead,
  type LeadId,
  LOOK_PART_MAX,
  type LookId,
  listLeads,
  readLead,
  readLook,
  recordLead,
  recordLeadLook,
  SHARE_REASON_MAX,
  shareLead,
  subjectsLooked,
} from "../../contract.ts";
import {
  ask,
  type CallerName,
  capture,
  DAY,
  instant,
  MINUTE,
  OPENED,
  OTHER,
  onPage,
  purgeDocument,
  refusedWith,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const WORDS = "a towing contract signed in March";

const write = async (w: World, words = WORDS, who: CallerName = "ann"): Promise<Lead> =>
  written(await ask(w, who, recordLead, { words, locator: "the clerk's basement" }));

const share = (w: World, lead: string, project: string = TIPS, reason = "it is ours", who: CallerName = "ann") =>
  ask(w, who, shareLead, { lead, project, reason });

type Said = Partial<{ at: string | null; state: string; result: unknown; words: string }>;
const look = (w: World, lead: string, given: Said = {}, who: CallerName = "ann") =>
  ask(w, who, recordLeadLook, {
    lead,
    at: null,
    state: "looked_absent",
    result: null,
    words: "asked the clerk",
    ...given,
  });

const read = (w: World, who: CallerName, lead: string, after: string | null = null, limit = 50) =>
  ask(w, who, readLead, { lead, after, limit });

const list = async (w: World, who: CallerName) => value(await ask(w, who, listLeads, { after: null, limit: 50 }));

export const Cases = casesObject({
  // canon:na9nn6 — Lead, as somewhere to look
  // canon:0jk819 — The frontier has two sources: derived and authored
  "a lead is kept in the member's own words, private to them, and records no look": async (s) => {
    const w = await world(s);
    const lead = await write(w);
    assert.deepEqual(lead, {
      lead: lead.lead,
      words: WORDS,
      locator: "the clerk's basement",
      expunged: false,
      by: "ann",
      at: instant(OPENED),
      sharedWith: [],
      state: null,
    });
    assert.match(lead.lead, /^LEAD-2026-/);
    assert.deepEqual(value(await read(w, "ann", lead.lead)), { lead, looks: { items: [], next: null } });
    // canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
    assert.equal(heldAndVisible(w.intake, w.ctx.ann, lead.lead).ok, false, "nothing a citation resolves to");
  },

  "blank words, a blank locator and either past the limit are refused": async (s) => {
    const w = await world(s);
    const long = "w".repeat(LEAD_TEXT_MAX + 1);
    for (const [words, locator] of [
      ["", null],
      [" \n", null],
      [long, null],
      [WORDS, ""],
      [WORDS, long],
    ] as const)
      refusedWith(await ask(w, "ann", recordLead, { words, locator }), "text_malformed");
    value(await ask(w, "ann", recordLead, { words: "𝒘".repeat(LEAD_TEXT_MAX), locator: null }));
  },

  // canon:cntv9f — A lead is readable by its author and those it was shared with
  // canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
  // canon:86wenk — An AI credential sees no more than the one it acts for
  "a lead reaches its author, those who joined a project it was shared with, and a run over that project": async (
    s,
  ) => {
    const w = await world(s);
    const { lead } = await write(w);
    const everyone = ["ann", "bo", "cy", "dee", "run1", "run2"] as const;
    const reading = async (): Promise<readonly CallerName[]> => {
      const seen: CallerName[] = [];
      for (const who of everyone) {
        const answer = await read(w, who, lead);
        const listed = (await list(w, who)).items.map((one) => one.lead);
        assert.deepEqual(listed, answer.ok ? [lead] : [], `${who}'s list agrees`);
        if (answer.ok) seen.push(who);
        else refusedWith(answer, "lead_unknown", who);
      }
      return seen;
    };
    assert.deepEqual(await reading(), ["ann"], "a run for its author is not");
    value(await share(w, lead));
    assert.deepEqual(await reading(), ["ann", "cy", "run1"], "an administrator who has not joined is not");
    w.joined.get("ann")?.delete(TIPS);
    w.joined.get("cy")?.delete(TIPS);
    assert.deepEqual(
      await reading(),
      ["ann", "run1"],
      "its author still reads it after leaving; another who left does not",
    );
    assert.deepEqual(await read(w, "bo", lead), await read(w, "bo", "LEAD-2026-aaaaaaaaaaaaaaaa"));
  },

  "only its author shares a lead, with a project they have joined, for a reason": async (s) => {
    const w = await world(s);
    const { lead } = await write(w);
    refusedWith(await share(w, lead, TIPS, "ours", "bo"), "lead_unknown");
    refusedWith(await share(w, "LEAD-2026-aaaaaaaaaaaaaaaa"), "lead_unknown");
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    refusedWith(await share(w, lead, OTHER), "project_not_joined");
    refusedWith(await share(w, lead, "PRJ-2026-9999"), "project_not_joined");
    for (const reason of ["", "  ", "r".repeat(SHARE_REASON_MAX + 1)])
      refusedWith(await share(w, lead, TIPS, reason), "text_malformed");
    const shared = [{ project: TIPS, reason: "it is ours", at: instant(OPENED) }];
    assert.deepEqual(written(await share(w, lead)).sharedWith, shared);
    w.clock.advance(MINUTE);
    assert.deepEqual(
      written(await share(w, lead, TIPS, "another reason")).sharedWith,
      shared,
      "it stands as first shared",
    );
    refusedWith(await share(w, lead, TIPS, "mine too", "cy"), "not_the_author");
    // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
    w.joined.get("ann")?.add(OTHER);
    value(await share(w, lead, OTHER));
    const projects = async (who: CallerName) =>
      value(await read(w, who, lead)).lead.sharedWith.map((one) => one.project);
    assert.deepEqual(await projects("cy"), [TIPS, OTHER]);
    assert.deepEqual(await projects("run1"), [TIPS], "a project the caller may not see is not named");
  },

  // canon:p206m9 — A member's lead is an authority
  // canon:arfq6z — What each level's looks record
  "a look on a lead that found nothing is a finding with the lead behind it, dated when they looked": async (s) => {
    const w = await world(s);
    const { lead } = await write(w);
    value(await share(w, lead));
    w.clock.advance(8 * DAY);
    const lastWeek = instant(OPENED + DAY);
    const made = written(await look(w, lead, { at: lastWeek }, "cy"));
    assert.deepEqual(made, {
      look: {
        id: made.look.id,
        at: lastWeek,
        by: "cy",
        class: "interface",
        level: "internet",
        authority: { kind: "lead", lead },
        subject: { kind: "lead", lead, words: WORDS },
        state: "looked_absent",
        governed: false,
        condition: null,
        bound: null,
        endsRun: false,
        result: null,
        change: null,
        detail: null,
        revisits: 0,
        lastSeen: null,
        purged: [],
      },
      words: "asked the clerk",
      recordedAt: instant(w.clock.now()),
    });
    const answer = value(await read(w, "ann", lead));
    assert.deepEqual([answer.lead.state, answer.looks.items], ["looked_absent", [made]]);
    assert.deepEqual(value(readLook(w.looks, w.ctx.ann, made.look.id)), made.look);
    const asked = [{ subject: { kind: "described", words: WORDS }, entered: null, trace: "none" }] as const;
    assert.equal(subjectsLooked(w.looks, w.ctx.ann, "internet", asked)[0]?.looked, false);
  },

  "each thing wrong with a look on a lead is refused by its own code": async (s) => {
    const w = await world(s);
    const { lead } = await write(w);
    value(await share(w, lead));
    const open = capture(w, "open");
    const shut = capture(w, "shut", OTHER);
    const named = (id: string) => ({ kind: "record", id });
    refusedWith(await look(w, lead, {}, "bo"), "lead_unknown");
    refusedWith(await look(w, lead, { at: "last week" }), "instant_malformed");
    refusedWith(await look(w, lead, { at: instant(OPENED + DAY) }), "look_ahead");
    refusedWith(await look(w, lead, { state: "never_looked" }), "state_unknown");
    for (const result of [
      "a contract",
      { kind: "folder", id: "x" },
      { kind: "address", address: "" },
      { kind: "address", address: "a".repeat(3_000_000) },
      {
        kind: "passage",
        passage: {
          document: open.document,
          extent: { kind: "doc-part", ref: "part", part: "p".repeat(LOOK_PART_MAX), element: "footnote 1" },
        },
      },
      named("DOC-2026-9999"),
      named(lead),
      named(shut.document),
      { kind: "capture", capture: shut.capture },
      { kind: "passage", passage: { document: shut.document, extent: onPage(1) } },
    ])
      refusedWith(
        await look(w, lead, { state: "present", result }),
        "result_unknown",
        JSON.stringify(result).slice(0, 200),
      );
    for (const words of ["", "w".repeat(LEAD_TEXT_MAX + 1)])
      refusedWith(await look(w, lead, { words }), "text_malformed");
    // canon:m8ym60 — A look recorded as present names what it found, or is refused
    refusedWith(await look(w, lead, { state: "present" }), "present_unnamed");
    refusedWith(await look(w, lead, { result: named(open.document) }), "absent_named");
    assert.equal(value(await read(w, "ann", lead)).lead.state, null, "nothing was written");
    w.held.set(open.document, { use: "held", code: "awaiting_verdict" as never });
    for (const result of [
      named(open.document),
      { kind: "capture", capture: open.capture },
      { kind: "passage", passage: { document: open.document, extent: onPage(1) } },
      { kind: "address", address: "https://clerk.example.gov/contract" },
    ])
      assert.deepEqual(written(await look(w, lead, { state: "present", result })).look.result, result);
    value(await look(w, lead, { state: "partial" }));
    value(await look(w, lead, { state: "looked_indeterminate" }));
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a lead's state is what the latest look the caller may see found": async (s) => {
    const w = await world(s);
    const { lead } = await write(w, WORDS, "cy");
    value(await share(w, lead, TIPS, "ours", "cy"));
    const shut = capture(w, "shut", OTHER);
    value(await look(w, lead, {}, "ann"));
    w.clock.advance(MINUTE);
    const result = { kind: "record", id: shut.document };
    const found = written(await look(w, lead, { state: "present", result }, "cy")).look.id;
    const state = async (who: CallerName) => value(await read(w, who, lead)).lead.state;
    assert.deepEqual([await state("ann"), await state("cy")], ["looked_absent", "present"]);
    refusedWith(readLook(w.looks, w.ctx.ann, found), "look_unknown");
    refusedWith(await read(w, "ann", lead, found), "position_malformed");
    await purgeDocument(w, shut);
    assert.equal(await state("cy"), "looked_absent");
  },

  "a lead's looks are read oldest first and leads newest first, a page at a time": async (s) => {
    const w = await world(s);
    const { lead } = await write(w);
    const looks: LookId[] = [];
    for (let n = 0; n < 3; n += 1) {
      w.clock.advance(MINUTE);
      looks.push(written(await look(w, lead)).look.id);
    }
    const first = value(await read(w, "ann", lead, null, 2)).looks;
    assert.deepEqual([first.items.map((one) => one.look.id), first.next], [looks.slice(0, 2), looks[1]]);
    const second = value(await read(w, "ann", lead, first.next, 2)).looks;
    assert.deepEqual([second.items.map((one) => one.look.id), second.next], [looks.slice(2), null]);
    refusedWith(await read(w, "ann", lead, "look-0"), "position_malformed");
    const leads: LeadId[] = [lead];
    for (const words of ["two", "three"]) leads.unshift((await write(w, words)).lead);
    await write(w, "another member's", "bo");
    const page = async (after: string | null, limit: number) => value(await ask(w, "ann", listLeads, { after, limit }));
    const top = await page(null, 2);
    assert.deepEqual([top.items.map((one) => one.lead), top.next], [leads.slice(0, 2), leads[1]]);
    const rest = await page(top.next, 2);
    assert.deepEqual([rest.items.map((one) => one.lead), rest.next], [leads.slice(2), null]);
    refusedWith(await ask(w, "bo", listLeads, { after: lead, limit: 2 }), "position_malformed");
    refusedWith(await ask(w, "ann", listLeads, { after: "", limit: 2 }), "position_malformed");
  },

  "arguments with a field missing, added or of another type are malformed": async (s) => {
    const w = await world(s);
    const page = { after: null, limit: 10 };
    const ground = { ground: "unlawful_to_hold" };
    const wrong: readonly (readonly [string, readonly unknown[]])[] = [
      [
        "record_lead",
        [null, { words: WORDS }, { words: 1, locator: null }, { words: WORDS, locator: null, by: "ann" }],
      ],
      ["share_lead", [{ lead: "LEAD-1", project: TIPS }]],
      ["record_lead_look", [{ lead: "LEAD-1", at: 5, state: "present", result: null, words: WORDS }]],
      ["read_lead", [{ ...page, lead: null }]],
      ["list_leads", [{ after: null, limit: "ten" }]],
      [
        "read_frontier",
        [
          { ...page, level: "documents" },
          { ...page, level: "documents", part: null },
        ],
      ],
      [
        "expunge_look_words",
        [
          { item: { lead: " " }, ground },
          { item: { lead: "LEAD-1", look: "look-1" }, ground },
          { item: { lead: "LEAD-1" }, ground: { ground: "tidiness" } },
          { item: { lead: "LEAD-1" }, ground: { ground: "court_order" } },
        ],
      ],
    ];
    for (const [op, inputs] of wrong)
      for (const args of inputs) {
        const request = { op, args, credential: "ann", dryRun: undefined, target: undefined };
        const answer = await serve(w.ops, request);
        assert.equal(answer.ok ? "taken" : answer.code, "arguments_malformed", `${op} ${JSON.stringify(args)}`);
      }
  },

  "no class but the interface writes, shares or looks into a lead": async (s) => {
    const w = await world(s);
    const { lead } = await write(w);
    value(await share(w, lead));
    refusedWith(await ask(w, "run1", recordLead, { words: WORDS, locator: null }), "assistant_fenced");
    refusedWith(await share(w, lead, TIPS, "ours", "run1"), "assistant_fenced");
    refusedWith(await look(w, lead, {}, "run1"), "assistant_fenced");
    for (const who of ["scheduler", "operator", "stranger"] as const) {
      refusedWith(await ask(w, who, recordLead, { words: WORDS, locator: null }), "class_refused");
      refusedWith(await read(w, who, lead), "class_refused");
      refusedWith(await ask(w, who, listLeads, { after: null, limit: 1 }), "class_refused");
    }
  },
});
