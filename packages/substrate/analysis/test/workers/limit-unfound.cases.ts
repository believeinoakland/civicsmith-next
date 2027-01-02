// A calculation held to a norm's limit that was found not to stand in the passage cited for it says of no duty that it was
// met, and is marked as one that counts a figure which wasn't found; so is what takes in that limit through it. One held to a
// limit of which that can't be told says of no duty that it was met either, and isn't marked.
import assert from "node:assert/strict";
import { registerLimitReader } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence, readCalculation } from "../../contract.ts";
import {
  column,
  day,
  entity,
  heldDuty,
  looked,
  occurrenceOf,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

/** A limit that the reader given finds in its passage, one that it finds isn't there, and one of which it can't tell. */
const [FOUND, LACKING, UNTOLD] = ["0.2", "0.1", "0.15"];

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty isn't told as met by a limit that its passage doesn't have, and what counts that limit is marked for whoever reads it":
    async (s) => {
      const w = await world(s, {
        before: (_analysis, { norms }) =>
          void value(
            registerLimitReader(norms, async (_ctx, _passage, figure) =>
              "value" in figure && figure.value !== UNTOLD ? figure.value === FOUND : null,
            ),
          ),
      });
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const counted = async (csv: string) => ({
        table: value(await table(w, csv, [column("office")])).written.key,
      });
      const [one, four] = [await counted("office\r\nClerk\r\n"), await counted("office\r\nA\r\nB\r\nC\r\nD\r\n")];
      const atLeast = async (least: string) =>
        (await targetPolicy(w, harbour, "at_least", { value: least, sign: "+", precision: "exact" })).id;
      const [found, lacking, untold] = [await atLeast(FOUND), await atLeast(LACKING), await atLeast(UNTOLD)];

      /** A share held to a norm's limit: a table's rows, or a calculation's result, over the four; or, with none, the rows
       *  over the limit itself. */
      const share = async (norm: string, part: object, over: object | null = four) => {
        const isTable = "table" in part;
        const { id } = await wrote(w, createCalculation, {
          question: "What share was paid?",
          terms: { counts: "payments", population: "offices", definition: "paid", measuresOn: day("2026-02-20") },
          ...{ period: YEAR, kind: "target", threshold: { norm, path: null }, methodNote: null, focus: null },
          evidenceOf: [{ obligation, occurrence }],
          inputs: [{ name: "part", ref: part }, ...(over === null ? [] : [{ name: "all", ref: over }])],
          recipe: {
            method: "bio-calc/1",
            inputs: [
              { name: "part", kind: isTable ? "table" : "figure" },
              over === null ? { name: "threshold", kind: "figure" } : { name: "all", kind: "table" },
            ],
            steps: [
              ...(isTable ? [{ as: "n", op: "count", from: "part" }] : []),
              ...(over === null ? [] : [{ as: "d", op: "count", from: "all" }]),
              {
                ...{ as: "share", op: "ratio" },
                ...{ numerator: isTable ? "n" : "part", denominator: over === null ? "threshold" : "d" },
              },
            ],
            output: "share",
          },
        });
        return id;
      };
      const marks = async (calculation: string) => {
        const read = async (ctx = w.ctx.ann) => (await looked(w, readCalculation, { calculation }, ctx)).countsUnfound;
        return [await read(), await read(w.ctx.bo), await read(w.ctx.assistant)];
      };
      const meets = async (calculation: string, norm: string) => {
        await wrote(w, acceptCalculation, { calculation, reason: "It is so." });
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule };
        const { evidence } = value(occurrenceEvidence(w.analysis)(w.ctx.ann, ask as never));
        return evidence.find((each) => each.calculation === calculation)?.meets;
      };

      // One of four is 0.25, over each of the limits, so each was met (`targetReading`) but for whether its passage has it.
      const [sound, beside, doubted] = [await share(found, one), await share(lacking, one), await share(untold, one)];
      const [no, yes] = [
        [undefined, undefined, undefined],
        [true, true, true],
      ];
      assert.deepEqual([await marks(sound), await meets(sound, found)], [no, true]);
      assert.deepEqual([await marks(beside), await meets(beside, lacking)], [yes, null], "it isn't in its passage");
      assert.deepEqual(
        [await marks(doubted), await meets(doubted, untold)],
        [no, null],
        "nobody can tell, and so it isn't marked",
      );

      // A limit that a figure was only set beside is no part of what another takes from it; one that it was worked out by is.
      const by = await share(lacking, one, null);
      assert.deepEqual(await marks(by), yes);
      assert.deepEqual(await marks(await share(found, { calculation: beside })), no, "set beside");
      assert.deepEqual(await marks(await share(found, { calculation: by })), yes, "worked out by");
    },
});
