// What a case says of what an office may not do, where a finding cites it by a day: that it is forbidden to the office, and
// never that somebody owes it or that it was due; what sets that off; that its law ended, where it did; and that
// an exception excused it, as of what was owed.
import assert from "node:assert/strict";
import { readCaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { matchOccurrence } from "@civicsmith/substrate-obligations";
import { holdEventFound, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { dutyOf, occurrenceOf } from "./matched-duty.ts";
import { composed, drafted, finding, kept, normIn, normOf, wants, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

type OnDuty = Extract<ChainFinding["legs"][number], { readonly occurrence: unknown }>;
const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" }) as const;

export const Cases = casesObject({
  // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "what an office may not do reads as forbidden to it, with no day on which it was due, and that its law ended": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] });
    const { entity: board } = await w.done("ann", createEntity, { kind: "body", label: "Harbor Board", aliases: [] });
    const { document: code, norm } = await normOf(w, {});
    const bound = (on: string) => ({ stated: true, date: day(on), cites: { document: code, extent: paragraph(0) } });
    const period = { start: bound("2020-01-01"), end: bound("2026-11-15") };
    const over = await normIn(w, code, { citation: "Port Ellery Municipal Code 1.02", period });
    const targets: object[] = [];
    for (const law of [norm, over]) {
      const obligation = await dutyOf(w, port, law, {
        ...{ modality: "prohibition", obligee: board, source: { kind: "norm", norm: law, path: null } },
        performance: { act: "Close a pier by night", moneyFacts: [], reaches: [] },
      });
      targets.push({ kind: "occurrence", obligation, occurrence: await occurrenceOf(w, obligation) });
    }
    const question = await finding(
      w,
      targets.map((target) => ({ target }) as never),
    );
    const draft = await drafted(w, [question], [code]);
    await w.pass(SECOND);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    const made = await composed(w, draft, { as }, "ann", worded(question));
    const document = made.document ?? assert.fail(wants(made).join(", "));
    const heldIn = [document.materials[0]?.sha256];
    const its = { duty: "Close a pier by night", owedBy: "Port Office", owedTo: "Harbor Board", due: null, heldIn };
    const forbidden = { setOff: "2026-11-01" };
    const [chained = assert.fail("no finding")] = document.chain;
    assert.deepEqual(
      chained.legs.map((leg) => (leg as OnDuty).occurrence),
      [
        { ...its, forbidden },
        { ...its, forbidden, ended: { lastDay: "2026-11-15", exact: true, shownIn: heldIn } },
      ],
    );

    const text = writeCaseDocument(document);
    const count = (said: string): number => text.split(said).length - 1;
    assert.deepEqual(
      [
        "Forbidden to Port Office: Close a pier by night",
        "That it isn't done is owed to Harbor Board",
        "What sets it off: 2026-11-01",
        "The law or the order behind it ended on 2026-11-15, so it was forbidden no more.",
      ].map(count),
      [2, 2, 2, 1],
    );
    for (const never of ["Owed by", "No day is given on which it was due", "before this fell due"])
      assert.equal(count(never), 0, never);

    // It reads back as it was written, and with a day on which it was due it is no case.
    const read = readCaseDocument(text);
    assert.ok(read.ok && (read.value.chain[0]?.legs[0] as OnDuty).occurrence.forbidden?.setOff === forbidden.setOff);
    const [first = assert.fail("no leg"), ...rest] = chained.legs as readonly OnDuty[];
    const legs = [{ ...first, occurrence: { ...first.occurrence, due: day("2026-12-01") } }, ...rest];
    const wrong = readCaseDocument(writeCaseDocument({ ...document, chain: [{ ...chained, legs }] }));
    assert.ok(!wrong.ok && wrong.code === "case_malformed");
    assert.equal(wrong.at, "chain[0].legs[0].occurrence.due");
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "what sets off what an office may not do is told, and that it was canceled": async (state, env) => {
    const w = world(state, env);
    const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] });
    const { document: code, norm } = await normOf(w, {});
    const { document } = await capture(w, "https://port.example.gov/visit", "The piers were inspected.\n\nVisit.");
    const passage = { document, extent: paragraph(0) };
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "inspection", status: "scheduled", passage, directness: "direct" },
      date: { passage, kind: "meeting", value: day("2026-11-01"), method: "read" },
      ...{ where: null, concerns: [port], within: null },
    } as never);
    const obligation = await dutyOf(w, port, norm, {
      ...{ modality: "prohibition", source: { kind: "norm", norm, path: null } },
      performance: { act: "Close a pier by night", moneyFacts: [], reaches: [] },
      trigger: { kind: "event", eventKind: "inspection", entity: port },
    });
    const target = { kind: "occurrence", obligation, occurrence: await occurrenceOf(w, obligation) };
    const draft = await drafted(w, [await finding(w, [{ target } as never])], [code, document]);
    const said = async () => {
      await w.pass(SECOND);
      const made = await composed(w, draft);
      const [leg = assert.fail(wants(made).join(", "))] = made.evidence.facts.chain?.[0]?.legs ?? [];
      const { due, forbidden } = (leg as OnDuty).occurrence;
      return [due, forbidden?.setOff];
    };
    assert.deepEqual(await said(), [null, "an inspection of 2026-11-01, concerning Port Office"]);
    const attestation = { testimony: { basis: "It was called off." } };
    await w.done("ann", setStatus, { event, status: "canceled", attestation } as never);
    assert.deepEqual(await said(), [
      null,
      "an inspection on a day not known, concerning Port Office, canceled, and so it isn't known to have been set off",
    ]);
  },

  // canon:qv9g37 — An exception that lawfully discharges a duty is held with it
  "what a member says an exception excused is told so, owed or forbidden, and the exception where the case shows it":
    async (state, env) => {
      const w = world(state, env);
      const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] });
      const { document: code, norm } = await normOf(w, {});
      const { document: notice } = await capture(w, "https://port.example.gov/notice", "A closed pier needs no visit.");
      const words = "a pier closed for the year";
      const source = { kind: "norm", norm, path: null };
      const targets: object[] = [];
      for (const [modality, document] of [
        ["duty", code],
        ["prohibition", code],
        ["duty", notice],
      ] as const) {
        const exceptions = [{ words, cites: { document, extent: paragraph(0) } }];
        const obligation = await dutyOf(w, port, norm, { modality, source, exceptions });
        const occurrence = await occurrenceOf(w, obligation);
        const why = { event: null, exception: 0, payment: null, reason: "It was closed all year." };
        await w.done("ann", matchOccurrence, { obligation, occurrence, ...why });
        targets.push({ kind: "occurrence", obligation, occurrence });
      }
      const question = await finding(
        w,
        targets.map((target) => ({ target }) as never),
      );
      const draft = await drafted(w, [question], [code]);
      await w.pass(SECOND);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const made = await composed(w, draft, { as }, "ann", worded(question));
      const document = made.document ?? assert.fail(wants(made).join(", "));
      const shown = { exception: words, shownIn: [document.materials[0]?.sha256] };
      const due = day("2026-12-01");
      assert.deepEqual(
        document.chain[0]?.legs.map((leg) => {
          const { occurrence } = leg as OnDuty;
          return [occurrence.due, occurrence.excused];
        }),
        [
          [due, shown],
          [null, shown],
          [due, { exception: null, shownIn: [] }],
        ],
      );
      const text = writeCaseDocument(document);
      const count = (said: string) => text.split(said).length - 1;
      const says = "A member of the team says that an exception excused this";
      assert.deepEqual(
        [`${says}: ${words}`, `${says}. No document of the case shows that exception.`].map(count),
        [2, 1],
      );
      assert.ok(readCaseDocument(text).ok);

      // Once a member takes one of them back, what was prepared stands no more.
      const moved = () => C.whatMoved(checksOf(w), kept(made), null).causes;
      assert.deepEqual(moved(), []);
      const { obligation, occurrence } = targets[0] as { readonly obligation: string; readonly occurrence: string };
      const back = { event: null, exception: null, payment: null, reason: "It was open in May." };
      await w.done("ann", matchOccurrence, { obligation, occurrence, ...back });
      await w.pass(SECOND);
      await w.settle();
      assert.deepEqual(moved(), ["finding_moved"]);
    },
});
