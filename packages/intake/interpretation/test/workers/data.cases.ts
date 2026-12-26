import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptReading,
  type DataState,
  type DataStated,
  laterAmong,
  openReadingProposals,
  proposeReading,
  standingOfData,
  statedReadings,
  stateReading,
  statesOfData,
  statesOfDocuments,
  withdrawStated,
} from "../../contract.ts";
import { MINUTE, TIPS, value, type Who, type World, world } from "./world.ts";

const line = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
const CITY = "City of Harborview";
const DAY = { unit: "day", start: "2026-11-03", end: "2026-11-03" } as const;
/** A report of an election's count: its heading says how settled the count is. */
const report = (heading: string) => [CITY, heading, "Election of November 3, 2026", "Votes cast: 151,220"].join("\n");
const told = (heading: string, is: "partial" | "preliminary" | "final" | "amended" | null): DataStated => ({
  part: null,
  measures: { what: "votes cast", of: [{ name: CITY }], place: line(3), quote: "Votes cast" },
  period: { ...DAY, place: line(2), quote: "November 3, 2026" },
  standing: is === null ? null : { is, place: line(1), quote: heading },
});
const described = (is: "preliminary" | "final" | "undetermined") => ({
  described: { measures: { what: "Votes  Cast", of: [{ name: "city of harborview" }] }, period: DAY, standing: is },
});

const read = async (w: World, heading: string, limitedTo: readonly Id<string>[] | null = null) => {
  // No two enter the record at one instant.
  w.clock.advance(MINUTE);
  const document = await w.bring(`${report(heading)}\n`, { limitedTo });
  await w.read(document, "text", report(heading));
  return document;
};
const state = (w: World, document: Id<string>, data: DataStated, who: Who = "ann") =>
  w.done(who, stateReading, { document, data: [data], justification: "I read it." });
const held = async (
  w: World,
  heading: string,
  is: Parameters<typeof told>[1],
  limitedTo: readonly Id<string>[] | null = null,
) => {
  const document = await read(w, heading, limitedTo);
  await state(w, document, told(heading, is));
  return document;
};
const dated = (w: World, document: Id<string>, day: string) =>
  w.done("ann", askForDate, {
    passage: { document, extent: line(1) },
    kind: "issued",
    value: day,
    method: "read by a member",
  });
/** The states of the same data, as a call is told of them. */
const states = async (w: World, who: Who, asked: Parameters<typeof statesOfData>[2]) =>
  value(statesOfData(w.interpreting, await w.as(who), asked)).flatMap((one) => one.states);
const brief = (found: readonly DataState[]) => found.map(({ document, state: is, dated: by }) => [document, is, by]);

/** A world whose store is watched: how many statements were run and rows read since the last time it was asked. */
async function watched(durable: DurableObjectState, env: Parameters<typeof world>[1]) {
  let ran: SqlStorageCursor<Record<string, SqlStorageValue>>[] = [];
  const over = <T extends object>(target: T, others: object): T =>
    new Proxy(target, {
      get: (_, key) => {
        if (key in others) return Reflect.get(others, key) as unknown;
        const member = Reflect.get(target, key) as unknown;
        return typeof member === "function" ? (member.bind(target) as unknown) : member;
      },
    });
  const exec = (...given: Parameters<SqlStorage["exec"]>) => {
    const cursor = durable.storage.sql.exec(...given);
    ran.push(cursor);
    return cursor;
  };
  const storage = over(durable.storage, { sql: over(durable.storage.sql, { exec }) });
  const w = await world({ id: durable.id, storage } as DurableObjectState, env, { text: true });
  const spent = () => {
    const [statements, rows] = [ran.length, ran.reduce((sum, { rowsRead }) => sum + rowsRead, 0)];
    ran = [];
    return { statements, rows };
  };
  return { w, spent };
}

export const Cases = casesObject({
  // canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "what a member states of a document's data is held to its words, until those go or it is withdrawn": async (
    durable,
    env,
  ) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    const heading = "Certified Statement of the Vote";
    const document = await read(w, heading);
    const asked = async () => value(standingOfData(w.interpreting, await w.as("ann"), document));
    assert.equal(await asked(), "not_read");
    const wrong = async (data: DataStated) => {
      const answer = await w.ask("ann", stateReading, { document, data: [data], justification: "I read it." });
      if (answer.ok) return assert.fail("it was taken");
      const facts = (answer.facts ?? []).map((fact) => ("value" in fact ? fact.value : fact.code));
      return [answer.code, ...facts];
    };
    const good = told(heading, "final");
    const { standing, period, measures } = good;
    assert.ok(standing !== null && period !== null && measures !== null);
    assert.deepEqual(await wrong({ ...good, standing: { ...standing, quote: "Final results" } }), [
      "quote_not_there",
      1,
      "standing",
    ]);
    assert.deepEqual(await wrong({ ...good, period: { ...period, unit: "month" } }), ["data_malformed", 1, "period"]);
    for (const [unit, end] of [
      ["week", "2026-11-10"],
      ["fiscal_year", "2026-11-04"],
    ] as const)
      assert.deepEqual(await wrong({ ...good, period: { ...period, unit, end } }), ["data_malformed", 1, "period"]);
    assert.deepEqual(await wrong({ ...good, measures: { ...measures, of: [{ entity: "ENT-9" }] } }), [
      "entity_unknown",
      1,
      "measures",
      "of",
    ]);
    // Who found nothing said gives way to who found the words.
    await state(w, document, told(heading, null));
    assert.equal(await asked(), "not_stated");
    const stated = await state(w, document, good);
    assert.deepEqual(stated.holds, { of: "data", data: [{ ...good, stands: { on: "member" }, still: true }] });
    const words = { is: "final", place: line(1), quote: heading, reading: stated.stated };
    assert.deepEqual(await asked(), words);
    await w.read(document, "text", report("Statement of the Vote"), { build: "b2" });
    // What found nothing said has all its words still.
    assert.equal(await asked(), "not_stated");
    const [now] = (await w.done("ann", statedReadings, { document, after: null, limit: 1 })).items;
    assert.ok(now?.holds.of === "data" && now.holds.data[0]?.still === false);
    await w.read(document, "text", report(heading), { build: "b3" });
    assert.deepEqual(await asked(), words);
    // Of other data nobody found it said, so the document isn't as settled as this count is.
    const other = await state(w, document, { ...good, measures: { ...measures, what: "turnout" }, standing: null });
    assert.equal(await asked(), "several");
    await w.done("ann", withdrawStated, { stated: other.stated, reason: "It is no turnout." });
    assert.deepEqual(await asked(), words);
    await w.done("ann", withdrawStated, { stated: stated.stated, reason: "It is another count." });
    assert.equal(await asked(), "not_stated");
  },
  // canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  "what a machine proposes of a document's data counts for nothing until a member takes it up": async (
    durable,
    env,
  ) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    const heading = "Certified Statement of the Vote";
    const document = await read(w, heading);
    const machine = { function: "a-model", version: "4" };
    const { proposal } = await w.done("assistant", proposeReading, {
      request: null,
      proposal: { document, machine, proposes: { of: "data", data: [told(heading, "final")] } },
    });
    assert.equal(
      (await w.done("ann", openReadingProposals, { request: null, document, after: null, limit: 9 })).items.length,
      1,
    );
    assert.deepEqual(await states(w, "ann", described("preliminary")), []);
    assert.equal(value(standingOfData(w.interpreting, await w.as("ann"), document)), "not_read");
    const taken = await w.done("bo", acceptReading, {
      proposal: proposal as WorkProposalId,
      taken: { uptake: "as_proposed" },
    });
    assert.ok(taken.taken === "stated" && taken.reading.holds.of === "data");
    assert.deepEqual(
      taken.reading.holds.data.map(({ stands }) => stands),
      [{ on: "text", cap: { letter: null, undetermined: "unmeasured_step", step: "layer" } }],
    );
    assert.deepEqual(brief(await states(w, "ann", described("preliminary"))), [[document, "later", "undetermined"]]);
  },
  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "two states of the same data are told apart by their documents' dates and by how settled each is": async (
    durable,
    env,
  ) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    // Brought in the other way round than they were given out.
    const certified = await held(w, "Certified Statement of the Vote", "final");
    const first = await held(w, "Unofficial results", "preliminary");
    // By how settled each is alone, where no date is told.
    assert.deepEqual(brief(await states(w, "ann", { document: first })), [[certified, "later", "undetermined"]]);
    await dated(w, certified, "2026-12-01");
    await dated(w, first, "2026-11-04");
    const [one, ...more] = await states(w, "ann", { document: first });
    assert.ok(one !== undefined && more.length === 0 && typeof one.standing === "object");
    assert.deepEqual(
      [one.document, one.state, one.dated, one.standing.quote],
      [certified, "later", "later", "Certified Statement of the Vote"],
    );
    assert.deepEqual(brief(await states(w, "ann", { document: certified })), [[first, "earlier", "earlier"]]);
    // Of words kept inside the team the assistant is told how settled they say the data is, and not the words.
    w.keptIn.set(certified, () => true);
    const run = await w.as("assistant");
    const { reading } = one.standing;
    const kept = { is: "final", reading, place: null, quote: null, membersOnly: true };
    assert.deepEqual(value(standingOfData(w.interpreting, run, certified)), kept);
    const [among] = statesOfDocuments(w.interpreting, run, [first]);
    const later = laterAmong(among?.ok ? among.value.states : [])?.later;
    assert.deepEqual(later, [{ document: certified, standing: "final", words: null }]);
    // The later state leads, though the other entered the record last; and so in a copy put back.
    const both = [
      [certified, "later", "undetermined"],
      [first, "undetermined", "undetermined"],
    ];
    assert.deepEqual(brief(await states(w, "ann", described("preliminary"))), both);
    w.putBack();
    assert.deepEqual(brief(await states(w, "ann", described("preliminary"))), both);
  },
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  "the more final of two is the later whatever their dates, which isn't told where a standing is lacking, nor that two measure the same":
    async (durable, env) => {
      const w = await world(durable, env, { text: true });
      await w.entity("institution", CITY);
      const certified = await held(w, "Certified Statement of the Vote", "final");
      const partial = await held(w, "First precincts", "partial");
      const silent = await held(w, "Statement of the Vote", null);
      await dated(w, certified, "2026-12-01");
      await dated(w, silent, "2026-12-02");
      const undated = brief(await states(w, "ann", { document: certified }));
      assert.deepEqual(undated, [
        [silent, "undetermined", "later"],
        [partial, "earlier", "undetermined"],
      ]);
      await dated(w, partial, "2026-12-03");
      assert.deepEqual(brief(await states(w, "ann", { document: certified })), [
        [silent, "undetermined", "later"],
        [partial, "earlier", "later"],
      ]);
      assert.deepEqual(brief(await states(w, "ann", { document: partial })), [
        [certified, "later", "earlier"],
        [silent, "undetermined", "earlier"],
      ]);
      const { measures, period, standing } = described("preliminary").described;
      const none = async (other: object) => states(w, "ann", { described: { measures, period, standing, ...other } });
      assert.deepEqual(await none({ measures: { ...measures, what: "votes cast (%)" } }), []);
      assert.deepEqual(await none({ measures: { ...measures, what: "ᵛotes cast" } }), []);
      assert.deepEqual(await none({ measures: { ...measures, of: [{ name: "Harborview Port" }] } }), []);
      assert.deepEqual(await none({ period: { unit: "month", start: "2026-11-01", end: "2026-11-30" } }), []);
      assert.deepEqual(await none({ period: null }), []);
      // A name that two go by stands for neither.
      await w.entity("body", CITY);
      assert.deepEqual(await none({}), []);
    },
  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  "a title stands for the data it names whole, and is as settled as the one standing it says": async (durable, env) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    await w.entity("body", `${CITY} Schools`);
    const certified = await held(w, "Certified Statement of the Vote", "final");
    const partial = await held(w, "First precincts", "partial");
    const rest = `votes cast in the ${CITY}, November 3, 2026`;
    const found = (one: DataState["state"], other: DataState["state"]) => [
      [certified, one, "undetermined"],
      [partial, other, "undetermined"],
    ];
    const none = found("undetermined", "undetermined").reverse();
    for (const [titled, expected] of [
      [`Unofficial ${rest}`, found("later", "undetermined")],
      ["UNOFFICIAL RESULTS: Votes  Cast (city of harborview) november 3, 2026", found("later", "undetermined")],
      [`Not yet certified: ${rest}`, found("later", "undetermined")],
      [`Certified ${rest}`, found("undetermined", "earlier").reverse()],
      // No standing, and two.
      [rest, none],
      [`Final unofficial ${rest}`, none],
      // Each part lacking, or another in its place.
      [`Unofficial ballots in the ${CITY}, November 3, 2026`, []],
      ["Unofficial votes cast, November 3, 2026", []],
      [`Unofficial votes cast in the ${CITY}`, []],
      [`Unofficial votes cast in the ${CITY} Schools, November 3, 2026`, []],
      [`Unofficial votes cast in the ${CITY}, November 3, 2026-27`, []],
      [`Unofficial ${rest}, District 4`, []],
      [`Unofficial ${rest} (%)`, []],
      // Anything more that they say: a part of it, a share, the contrary, another period, another body or party.
      [`Unofficial votes cast by mail in the ${CITY}, November 3, 2026`, []],
      [`Unofficial percentage of ${rest}`, []],
      [`Results of ${rest}, are never preliminary`, []],
      [`Unofficial ${rest}, fiscal year`, []],
      [`Unofficial votes cast in the ${CITY} Library, November 3, 2026`, []],
      [`Unofficial votes cast, Jane Doe, ${CITY}, November 3, 2026`, []],
      // A kind of what is counted is no standing, and a word that stands before the figures is.
      [`Provisional ${rest}`, []],
      [`Provisional results: ${rest}`, found("later", "undetermined")],
    ] as const)
      assert.deepEqual(brief(await states(w, "ann", { titled })), expected, titled);
    // Nor is a word within the measure a standing, or one within a body's name the measure.
    const words = "Final count of provisional ballots, November 3, 2026";
    const document = await read(w, words);
    const measures = { what: "provisional ballots", of: [{ name: CITY }], place: line(1), quote: words };
    await state(w, document, { ...told(words, "final"), measures });
    const ballots = await states(w, "ann", { titled: `Provisional ballots, ${CITY}, November 3, 2026` });
    assert.deepEqual(brief(ballots), [[document, "undetermined", "undetermined"]]);
    await w.entity("body", "Votes Cast Institute");
    const within = `Unofficial Votes Cast Institute, ${CITY}, November 3, 2026`;
    assert.deepEqual(await states(w, "ann", { titled: within }), []);
  },
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "of two settled states, and of two unsettled ones, the later is told by the documents' dates alone": async (
    durable,
    env,
  ) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    const preliminary = await held(w, "Unofficial results", "preliminary");
    const partial = await held(w, "First precincts", "partial");
    const amended = await held(w, "Amended Statement of the Vote", "amended");
    const certified = await held(w, "Certified Statement of the Vote", "final");
    const told = async () => {
      const [ofAmended, ofPreliminary] = [
        brief(await states(w, "ann", { document: amended })),
        brief(await states(w, "ann", { document: preliminary })),
      ];
      const about = (list: typeof ofAmended, one: string) => list.find(([document]) => document === one)?.[1];
      return [about(ofAmended, certified), about(ofPreliminary, partial)];
    };
    assert.deepEqual(await told(), ["undetermined", "undetermined"]);
    await dated(w, preliminary, "2026-11-04");
    await dated(w, partial, "2026-11-10");
    await dated(w, amended, "2026-11-20");
    await dated(w, certified, "2026-12-01");
    assert.deepEqual(await told(), ["later", "later"]);
  },
  // canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
  // canon:m3nb22 — A count is a disclosure
  "a later state that the call may not see changes nothing in what it is told": async (durable, env) => {
    const w = await world(durable, env, { text: true });
    await w.entity("institution", CITY);
    const first = await held(w, "Unofficial results", "preliminary");
    await dated(w, first, "2026-11-04");
    const cy = await w.as("cy");
    const titled = `Unofficial votes cast, ${CITY}, November 3, 2026`;
    const asked = [{ document: first }, described("preliminary"), { titled }] as const;
    const before = asked.map((one) => statesOfData(w.interpreting, cy, one));
    const hidden = await held(w, "Certified Statement of the Vote", "final", [TIPS]);
    await dated(w, hidden, "2026-12-01");
    assert.deepEqual(brief(await states(w, "bo", { document: first })), [[hidden, "later", "later"]]);
    assert.deepEqual(
      asked.map((one) => statesOfData(w.interpreting, cy, one)),
      before,
    );
    const unseen = { ok: false, code: "document_unknown" };
    assert.deepEqual(statesOfData(w.interpreting, cy, { document: hidden }), unseen);
    assert.deepEqual(standingOfData(w.interpreting, cy, hidden), unseen);
    assert.throws(() => statesOfData(w.interpreting, w.whole, { document: first }), /every project/);
  },
  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  // canon:m3nb22 — A count is a disclosure
  "documents asked about together are answered as each alone, and twice as many cost no square of it": async (
    durable,
    env,
  ) => {
    const { w, spent } = await watched(durable, env);
    await w.entity("institution", CITY);
    const documents: Id<string>[] = [];
    /** Six more that hold the count: two of them final, one limited to a project, one out of use, the first three dated. */
    const sixMore = async () => {
      const round = documents.length / 6 + 1;
      const added = [
        await held(w, `Certified results, copy ${round}`, "final"),
        await held(w, `Unofficial results, copy ${round}`, "preliminary"),
        await held(w, `First precincts, copy ${round}`, "partial"),
        await held(w, `Statement of the Vote, copy ${round}`, null),
        await held(w, `Certified for the project, copy ${round}`, "final", [TIPS]),
        await held(w, `Late results, copy ${round}`, "preliminary"),
      ] as const;
      for (const [n, one] of added.slice(0, 3).entries()) await dated(w, one, `2026-12-0${3 * round - n}`);
      await w.alter(added[5]);
      documents.push(...added);
    };
    /** What asking about all of them together costs, once each is found to be answered as it is alone. */
    const cost = async (who: Who) => {
      const ctx = await w.as(who);
      spent();
      const together = statesOfDocuments(w.interpreting, ctx, documents);
      const { statements } = spent();
      const alone = documents.map((document) => {
        const [standing, of] = [
          standingOfData(w.interpreting, ctx, document),
          statesOfData(w.interpreting, ctx, { document }),
        ];
        return standing.ok && of.ok ? { ok: true, value: { standing: standing.value, states: of.value } } : of;
      });
      assert.deepEqual(together, alone);
      return { together, statements };
    };
    await sixMore();
    const six = await cost("cy");
    await sixMore();
    const twelve = await cost("cy");
    await cost("bo");
    const [, night, , , limited, away] = twelve.together;
    assert.ok(night?.ok && limited?.ok === false && away?.ok === false);
    assert.deepEqual([limited.code, away.code], ["document_unknown", "document_not_in_use"]);
    const { later = [], more } = laterAmong(night.value.states) ?? {};
    assert.deepEqual(
      later.map(({ document, standing }) => [documents.indexOf(document), standing]),
      [
        [8, "partial"],
        [7, "preliminary"],
        [6, "final"],
        [0, "final"],
      ],
    );
    assert.equal(more, false);
    const [n, twice] = [six.statements, twelve.statements];
    assert.ok(twice < 2.5 * n, `${n} statements for six, ${twice} for twelve`);
  },
  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "documents that measure the same of others over the same days don't each read what the others hold": async (
    durable,
    env,
  ) => {
    const { w, spent } = await watched(durable, env);
    const documents: Id<string>[] = [];
    /** Three more, each with a count of ten towns that no other has. */
    const threeMore = async () => {
      for (const _ of Array(3).keys()) {
        const heading = `Certified results, copy ${documents.length + 1}`;
        const document = await read(w, heading);
        const { measures, ...rest } = told(heading, "final");
        const data: DataStated[] = [];
        for (const n of Array(10).keys()) {
          const name = `Town ${documents.length * 10 + n + 1}`;
          await w.entity("institution", name);
          data.push({ ...rest, measures: measures && { ...measures, of: [{ name }] } });
        }
        await w.done("ann", stateReading, { document, data, justification: "I read them." });
        documents.push(document);
      }
    };
    const cost = async () => {
      const ctx = await w.as("ann");
      spent();
      const answers = statesOfDocuments(w.interpreting, ctx, documents);
      const { rows } = spent();
      for (const answer of answers) {
        const { standing, states: of } = value(answer);
        assert.ok(standing !== "not_read" && of.length === 10 && of.every(({ states: others }) => others.length === 0));
      }
      return rows;
    };
    await threeMore();
    const three = await cost();
    await threeMore();
    const six = await cost();
    assert.ok(six < 2.5 * three, `${three} rows read for three, ${six} for six`);
  },
});
