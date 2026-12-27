// What the evidence shows is read here as `slice/norm-answers` works it out: in every determination of one act alike, told
// to each once, and stated only while the determination stands. The rule is the bylaw on contracts of the place of tests.
import assert from "node:assert/strict";
import { ruleList } from "@civicsmith/found-jurisdictions";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { lay } from "@civicsmith/slice-norm-answers";
import { declareNorm } from "@civicsmith/substrate-norms";
import { holdEventFound } from "@civicsmith/substrate-time";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { beginDetermination, determinationsChangedAfter, statementOf, statementStands } from "../../contract.ts";
import { adopts, day, entity, finding, seenBy } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const CONTRACT = "Signed on 3 March 2026.\n\nThe total price is £48,000.\n\nThe Supplier is a private company.";

export const Cases = casesObject({
  "a determination of one act reads as another of it does, and each is told once of what was laid": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "City of Port Ellery");
    const list = ruleList("port-ellery-contracts-over-50000");
    const { rule } = list?.holds as unknown as { readonly rule: { readonly text: string; readonly citation: string } };
    const text = await bring(w, rule.text);
    const cites = { document: text.document, extent: paragraph(0) };
    const bound = (value: string) => ({ stated: true, date: day(value), cites });
    const { id: norm } = await w.done("ann", declareNorm, {
      ...{ citation: rule.citation, kind: "policy", issuer: { name: "The Selectboard" } },
      held: { state: "text", text: [cites] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: bound("2019-05-01"), end: bound("2027-12-31") },
      ...{ basis: null, supersedes: null, reason: "It is the bylaw.", inquiry: null, restrictedTo: null, detail: null },
    } as never);
    await adopts(w, { norm: String(norm), kind: "policy" }, office);
    const paper = await bring(w, CONTRACT);
    const its = { document: paper.document, extent: paragraph(0) };
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "signing", status: "scheduled", passage: its, directness: "direct", where: null, concerns: [] },
      ...{ within: null, date: { passage: its, kind: "signed", value: day("2026-03-03"), method: "read" } },
    } as never);
    const found = await finding(w);
    const at = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const shows = await passage(w, paper.document, 1);
    const asked = {
      act: { event: String(event), office, shownBy: [shows] },
      ...{ findings: [at], norms: [{ norm: String(norm), portion: null, rows: [] }], cause: null, comparison: null },
    };
    const one = (await w.done("ann", beginDetermination, { project: TIPS, ...asked })).determination;
    const other = (await w.done("ann", beginDetermination, { project: TIPS, ...asked })).determination;
    const before = await seenBy(w, one);
    assert.deepEqual([before.norms[0]?.reads, before.norms[0]?.called], ["undetermined", "unclear"]);
    assert.match(before.norms[0]?.says ?? "", /A signing of 2026-03-03/);
    await w.done("ann", lay, {
      ...{ project: TIPS, event: String(event), office, norm: String(norm), portion: null, question: "over_limit" },
      lays: {
        lays: "passage",
        of: {
          document: paper.document,
          as: "signed_contract",
          marks: [await passage(w, paper.document, 0)],
          dated: null,
        },
        ...{ shows, day: null, votes: null },
      },
      drafted: null,
    });
    await w.settle();
    for (const id of [one, other]) {
      const now = await seenBy(w, id);
      assert.deepEqual([now.norms[0]?.reads, now.norms[0]?.called], ["asked_nothing", null]);
      assert.ok(now.stirred.includes("outcome_moved"));
    }
    const told = determinationsChangedAfter(determinationsOf(w), null, 100).changes.filter(
      ({ did }) => did === "restated",
    );
    assert.deepEqual(told.map(({ determination }) => determination).sort(), [one, other].sort());
    const of = { norm: before.norms[0]?.norm as never, portion: null };
    const stated = statementOf(determinationsOf(w), await w.as("ann"), one, of, null);
    assert.ok(stated.ok);
    assert.equal(statementStands(determinationsOf(w), stated.value.mark), "same");
    await w.done("ann", expungeDocument, {
      ...{ document: paper.document, ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." },
    } as never);
    await w.settle();
    assert.notEqual(statementStands(determinationsOf(w), stated.value.mark), "same");
    const rows = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map((row) => String(row.name))
      .filter((name) => /determinations.*(determination|judged|stood|in_copy)$/.test(name));
    assert.ok(rows.length >= 4, rows.join());
    for (const name of rows)
      for (const row of state.storage.sql.exec(`SELECT * FROM "${name}"`))
        assert.ok(!JSON.stringify(row).includes(shows.address), name);
  },
});
