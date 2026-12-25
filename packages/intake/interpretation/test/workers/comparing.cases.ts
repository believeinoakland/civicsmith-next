import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { compareCaptures } from "../../contract.ts";
import type { Format, How } from "./pieces.ts";
import { DAY, type World, world } from "./world.ts";

const AT = "https://www.oaklandca.gov/agenda";
const HEAD = "CITY COUNCIL\nMeeting Agenda";
const item = (subject: string, number: string) => `Subject: ${subject}\nRecommendation: Receive\n${number}`;
const PAVING = item("Street paving", "25-0457");
const TREES = item("Trees", "25-0458");
const DIRECTORY = (phone: string) => [
  [
    "Staff Directory",
    ..."Doe Lee Young Marsh Holt".split(" ").map((name) => `Jane ${name}, ${phone}, ${name}@oaklandca.gov`),
  ].join("\n"),
];

type Read = { readonly words: readonly string[]; readonly how?: How } | null;
/** Two captures of one address, each of bytes of its own, read as documents of pages, or not at all. */
async function two(w: World, before: Read, after: Read, format: Format = "pdf", at = AT) {
  const captured = async (file: string, read: Read) => {
    const document = await w.capture(at, `${file} of ${at}`, "application/pdf");
    if (read !== null) await w.read(document, format, read.words, read.how);
    w.clock.advance(DAY);
    return document;
  };
  const [earlier, later] = [await captured("file 1", before), await captured("file 2", after)];
  const compare = () => w.ask("ann", compareCaptures, { before: earlier, after: later });
  const shown = async () => {
    const answer = await compare();
    return answer.ok ? answer.value : assert.fail(`refused with ${JSON.stringify(answer)}`);
  };
  return { earlier, later, compare, shown };
}

export const Cases = casesObject({
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  // canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
  "the same bytes are confirmed before anything is read of them, and other bytes wait": async (state, env) => {
    const w = await world(state, env, { text: true });
    const { earlier, later, compare } = await two(w, null, null);
    const same = await w.done("scheduler", compareCaptures, { before: earlier, after: earlier });
    assert.deepEqual([same.verdict, same.why, same.stoppedAt], ["identical", "same_bytes", "bytes"]);
    assert.equal(same.confirmed?.kind, "identical_bytes");
    assert.equal((same.confirmed?.detail as { hash?: string }).hash, w.digests.get(earlier));
    assert.deepEqual(
      same.trail.map(({ layer }) => layer),
      ["stack", "bytes"],
    );
    assert.deepEqual(await compare(), { ok: false, code: "text_waiting", items: [earlier] });
    await w.read(earlier, "pdf", [HEAD, PAVING]);
    assert.deepEqual(await compare(), { ok: false, code: "text_waiting", items: [later] });
  },
  // canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
  // canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
  "a list's changes are told by its kind, with what did not move, the pages that differ and whose readers read them":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const { shown } = await two(w, { words: [HEAD, PAVING] }, { words: [HEAD, PAVING, TREES], how: { build: "b2" } });
      const change = await shown();
      assert.deepEqual([change.verdict, change.type, change.why], ["routine", "meeting_agenda", "type_assessed"]);
      assert.deepEqual(change.changes, [
        { type: "item_added", significance: "routine", detail: { key: "25-0458", label: "Trees" } },
      ]);
      assert.deepEqual([change.confirmed?.kind, change.pages, change.readersDiffer], ["type_confirmed", [2], true]);
    },
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "a change in a telephone number alone is told without it": async (state, env) => {
    const w = await world(state, env, { text: true });
    const calling = (phone: string) => ({ words: [HEAD, item(`Paving, call ${phone}`, "25-0457")] });
    const listed = await (await two(w, calling("(510) 555-1234"), calling("(510) 555-9999"))).shown();
    assert.deepEqual([listed.changes[0]?.type, listed.changes[0]?.detail.leftOut], ["item_changed", ["phone"]]);
    assert.doesNotMatch(JSON.stringify(listed), /555/);
  },
  "a directory's numbers that alone differ are a change of an entry": async (state, env) => {
    const w = await world(state, env, { text: true });
    const { shown } = await two(w, { words: DIRECTORY("(510) 555-1234") }, { words: DIRECTORY("(510) 555-9999") });
    const change = await shown();
    assert.equal(change.type, "staff_directory");
    assert.deepEqual(change.changes, [
      { type: "item_changed", significance: "notice", detail: { leftOut: ["phone"] } },
    ]);
  },
  // canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
  "two that read alike are unchanged only where no text of either is missing": async (state, env) => {
    const w = await world(state, env, { text: true });
    const words = [HEAD, PAVING, "Adjournment"];
    const change = await (await two(w, { words }, { words })).shown();
    assert.deepEqual([change.verdict, change.meaningful, change.pages], ["unchanged", false, []]);
    assert.equal(change.confirmed?.kind, "type_confirmed");
    const read = { words, how: { missing: [2] } };
    const missing = await (await two(w, read, read, "pdf", `${AT}/part`)).shown();
    assert.deepEqual([missing.verdict, missing.meaningful, missing.pages], ["undetermined", null, null]);
    assert.equal(missing.trail.at(-1)?.note, "reader_undecided");
  },
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  "of a list read in part no entry is told as gone": async (state, env) => {
    const w = await world(state, env, { text: true });
    const words = [HEAD, PAVING, TREES];
    const { shown } = await two(w, { words }, { words, how: { missing: [2] } });
    const change = await shown();
    assert.deepEqual(
      [change.verdict, change.meaningful, change.changes, change.typeWhy, change.pages],
      ["changed", null, [], "agenda_unread", null],
    );
    assert.equal(change.trail.at(-1)?.detail.textMissing, true);
  },
  // canon:cjsybp — The contracts are substance, membership and unmonitorable
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "of a record any change of its words is told, and none where a page of it was only not read": async (state, env) => {
    const w = await world(state, env, { text: true });
    const report = (cost: string) => [
      "AGENDA REPORT\n\nTO: City Administrator\nFROM: Jane Doe\nSUBJECT: Paving contract\nDATE: January 6, 2026\nCity Administrator Approval\nDate: Jan 6, 2026\n\nRECOMMENDATION\nStaff Recommends That The City Council Adopt A Resolution Awarding.\n\nBACKGROUND\nx",
      `FISCAL IMPACT\nThe cost is ${cost}. See Resolution No. 89123 C.M.S.`,
    ];
    const before = { words: report("$100,000") };
    const change = await (await two(w, before, { words: report("$900,000") })).shown();
    assert.deepEqual([change.type, change.verdict, change.meaningful], ["staff_report", "changed", true]);
    assert.deepEqual(change.changes, [{ type: "substance_changed", significance: "significant", detail: {} }]);
    const missing = await (await two(w, before, { ...before, how: { missing: [1] } }, "pdf", `${AT}/part`)).shown();
    assert.deepEqual([missing.verdict, missing.meaningful, missing.changes], ["changed", null, []]);
    assert.equal(missing.trail.at(-1)?.detail.textMissing, true);
  },
  // canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
  "words that differ outside a list's entries are told, and no kind is said to have judged what none did": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const at = (hour: string) => ({ words: [`${HEAD}\n${hour}`, PAVING] });
    const moved = await (await two(w, at("1:00 PM City Hall"), at("6:00 PM Library"))).shown();
    assert.deepEqual([moved.verdict, moved.changes, moved.pages], ["routine", [], [0]]);
    assert.equal(moved.trail.at(-1)?.detail.wordsDiffer, true);
    const words = ["Nothing in particular is written here."];
    const plain = await (await two(w, { words }, { words }, "pdf", `${AT}/plain`)).shown();
    assert.deepEqual([plain.verdict, plain.type, plain.why], ["unchanged", null, "type_undecided"]);
  },
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a change that may rest on words a machine read says so": async (state, env) => {
    const w = await world(state, env, { text: true });
    const { shown } = await two(w, { words: [HEAD, PAVING] }, { words: [HEAD, PAVING, TREES], how: { machine: [2] } });
    const change = await shown();
    assert.equal(change.changes[0]?.detail.machineRead, true);
    assert.equal((change.confirmed?.detail as { machineRead?: boolean }).machineRead, true);
    assert.equal(change.readersDiffer, true);
  },
  "a document whose reading was refused is compared by its bytes, and one nothing recognized by its substance": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const refused = await two(
      w,
      { words: ["Any words."] },
      { words: ["Any."], how: { refused: { why: "encrypted" } } },
    );
    const change = await refused.shown();
    assert.deepEqual([change.verdict, change.meaningful, change.why], ["changed", null, "reader_failed"]);
    assert.deepEqual([change.type, change.readersDiffer], [null, false]);
    const { digests } = w;
    const differ = change.trail.find(({ note }) => note === "bytes_differ")?.detail;
    assert.deepEqual(differ, {
      before: digests.get(refused.earlier)?.slice(0, 12),
      after: digests.get(refused.later)?.slice(0, 12),
    });
    await w.read(refused.later, "pdf", ["Other words."]);
    const read = await refused.shown();
    assert.deepEqual([read.verdict, read.type, read.changes[0]?.type], ["changed", null, "substance_changed"]);
  },
  // canon:yf46t8 — Two captures are compared by evidentiary digest only when both normalize under the same handler, key and version, with certainty
  // canon:gan5m1 — An unrecognized document gets the conservative handler, which reports any difference
  "two web pages are compared by their markup, and two addresses not at all": async (state, env) => {
    const w = await world(state, env, { text: true });
    const page = (link: string) => `<html><body><p>See <a href="${link}">the plan</a>.</p></body></html>`;
    const documents = [];
    for (const [address, link] of [
      [AT, "/a"],
      [AT, "/b"],
      [`${AT}/2`, "/c"],
    ] as const) {
      const document = await w.capture(address, page(link));
      await w.read(document, "html", "See the plan.");
      documents.push(document);
    }
    const [before = "", after = "", elsewhere = ""] = documents;
    const change = await w.done("ann", compareCaptures, { before, after });
    assert.deepEqual([change.verdict, change.pages], ["changed", null]);
    const other = await w.ask("ann", compareCaptures, { before, after: elsewhere });
    assert.deepEqual(other, { ok: false, code: "addresses_differ" });
  },
  // canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
  "a picture read in one is no change, and pictures whose words differ leave it undetermined": async (state, env) => {
    const w = await world(state, env, { text: true });
    const read = { words: [HEAD, PAVING], how: { pictures: [0] } };
    const { earlier, later, shown } = await two(w, read, read);
    w.picture(earlier, 0, "the seal of the city");
    const one = await shown();
    assert.deepEqual([one.verdict, one.changes, one.pages], ["undetermined", [], []]);
    w.picture(later, 0, "the seal of the city");
    assert.equal((await shown()).verdict, "unchanged");
    w.picture(later, 0, "the seal of the port");
    const differ = await shown();
    assert.deepEqual([differ.verdict, differ.trail.at(-1)?.detail], ["undetermined", { picturesDiffer: true }]);
  },
});
