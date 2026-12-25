import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgeKind } from "../../contract.ts";
import { world } from "./world.ts";

const AGENDA = [
  "CITY OF OAKLAND",
  "CITY COUNCIL",
  "Meeting Agenda",
  "Tuesday, January 6, 2026",
  "Subject: Appeal by Jane Doe, 1234 Elm Street",
  "Recommendation: Adopt a Resolution; call (510) 555-1234",
  "25-0456",
  "Subject: Street paving",
  "Recommendation: Receive",
  "25-0457",
].join("\n");
const CALENDAR =
  '<html><body><table><tr><th>Name</th><th>Meeting Date</th><th>Agenda</th><th>Minutes</th></tr><tr><td><a href="DepartmentDetail.aspx?ID=1&amp;GUID=A">City Council</a></td><td>1/6/2026</td><td>1:30 PM</td><td><a href="MeetingDetail.aspx?ID=1234567&amp;GUID=AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE">Meeting details</a></td></tr></table></body></html>';
const CALENDAR_AT = "https://oakland.legistar.com/Calendar.aspx";

export const Cases = casesObject({
  // canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
  "a document is judged by its words, with the recognizer that judged it": async (state, env) => {
    const w = await world(state, env, { text: false });
    const document = await w.bring(AGENDA);
    const { kind, format, stack, at } = await w.judge(document, "text", AGENDA);
    assert.equal(kind.type, "meeting_agenda");
    assert.equal(typeof kind.version, "number");
    assert.equal(kind.watching, "membership");
    assert.equal(kind.why, null);
    assert.ok(kind.signals.length > 0);
    assert.equal(format.format, "text");
    assert.equal(stack, null);
    assert.equal(at, new Date(w.clock.now()).toISOString());
  },
  // canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
  "a web page's calendar is told by its file and its address, which its words alone don't tell": async (state, env) => {
    const w = await world(state, env, { text: false });
    const page = await w.capture(CALENDAR_AT, CALENDAR);
    const words = "City Council\t1/6/2026\t1:30 PM\tMeeting details";
    const { kind, stack } = await w.judge(page, "html", words);
    assert.equal(kind.type, "meeting_calendar");
    assert.equal(typeof stack?.handler, "string");
    const file = await w.bring(words);
    assert.equal((await w.judge(file, "text", words)).kind.type, null);
  },
  "a roster, a budget's lines and a legislative system's records are kinds of their own": async (state, env) => {
    const w = await world(state, env, { text: false });
    const roster = ["Staff Roster", ..."Doe Lee Young Marsh Holt".split(" ").map((one) => `Jane ${one}, City Clerk`)];
    const budget = "fund\torg\taccount\tamount\n1010\t40111\t51111\t1000";
    const records = '[{"BodyId":1,"BodyName":"City Council"}]';
    const typeOf = async (document: Parameters<typeof w.judge>[0], ...given: [Parameters<typeof w.judge>[1], string]) =>
      (await w.judge(document, ...given)).kind.type;
    assert.equal(await typeOf(await w.bring("roster"), "text", roster.join("\n")), "staff_roster");
    assert.equal(await typeOf(await w.bring("budget"), "delimited", budget), "budget_table");
    const api = "https://webapi.legistar.com/v1/oakland/bodies";
    const body = await w.capture(api, records, "application/json");
    assert.equal(await typeOf(body, "text", records), "legislative_records");
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what nothing recognized, and what holds no words, says why": async (state, env) => {
    const w = await world(state, env, { text: false });
    const document = await w.bring("words");
    const plain = await w.judge(document, "text", "Nothing in particular is written here.");
    assert.deepEqual([plain.kind.type, plain.kind.why, plain.kind.watching], [null, "no_type_recognised", "substance"]);
    assert.equal((await w.judge(document, "text", "")).kind.why, "no_text");
  },
  "what isn't known yet stands as it was judged before": async (state, env) => {
    const w = await world(state, env, { text: false });
    const document = await w.bring(AGENDA);
    const nothing = { detected: null, classify: null };
    const first = await judgeKind(w.kinds, w.whole, document, nothing, null);
    assert.deepEqual([first.format.format, first.kind.type, first.kind.why], [null, null, "no_text"]);
    const judged = await w.judge(document, "text", AGENDA);
    const { at: _, ...again } = await judgeKind(w.kinds, w.whole, document, nothing, judged);
    const { at: _at, ...before } = judged;
    assert.deepEqual(again, before);
  },
});
