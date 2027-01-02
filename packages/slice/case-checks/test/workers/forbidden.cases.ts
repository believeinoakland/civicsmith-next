// What a case says of what an office may not do, where a finding cites it by a day: that it is forbidden to the office, and
// never that somebody owes it or that it was due; and that its law ended, where it did.
import assert from "node:assert/strict";
import { readCaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { dutyOf, occurrenceOf } from "./matched-duty.ts";
import { composed, drafted, finding, normIn, normOf, wants, worded } from "./support.ts";
import { world } from "./world.ts";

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
    const [chained = assert.fail("no finding")] = document.chain;
    assert.deepEqual(
      chained.legs.map((leg) => (leg as OnDuty).occurrence),
      [
        { ...its, forbidden: true },
        { ...its, forbidden: true, ended: { lastDay: "2026-11-15", exact: true, shownIn: heldIn } },
      ],
    );

    const text = writeCaseDocument(document);
    const count = (said: string): number => text.split(said).length - 1;
    assert.deepEqual(
      [
        "Forbidden to Port Office: Close a pier by night",
        "That it isn't done is owed to Harbor Board",
        "The law or the order behind it ended on 2026-11-15, so it was forbidden no more.",
      ].map(count),
      [2, 2, 1],
    );
    for (const never of ["Owed by", "No day is given on which it was due", "before this fell due"])
      assert.equal(count(never), 0, never);

    // It reads back as it was written, and with a day on which it was due it is no case.
    const read = readCaseDocument(text);
    assert.ok(read.ok && (read.value.chain[0]?.legs[0] as OnDuty).occurrence.forbidden === true);
    const [first = assert.fail("no leg"), ...rest] = chained.legs as readonly OnDuty[];
    const legs = [{ ...first, occurrence: { ...first.occurrence, due: day("2026-12-01") } }, ...rest];
    const wrong = readCaseDocument(writeCaseDocument({ ...document, chain: [{ ...chained, legs }] }));
    assert.ok(!wrong.ok && wrong.code === "case_malformed");
    assert.equal(wrong.at, "chain[0].legs[0].occurrence.due");
  },
});
