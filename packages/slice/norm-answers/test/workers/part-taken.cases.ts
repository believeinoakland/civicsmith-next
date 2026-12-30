// A rule of which the office took on one section alone: an act is told as not followed by that section, and never by one
// that nothing put in force for the office.
import assert from "node:assert/strict";
import { recordAdoption, recordOutside } from "@civicsmith/substrate-norm-binding";
import { holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stoodFor } from "../../contract.ts";
import {
  adopts,
  BYLAW,
  begun,
  certified,
  contract,
  declared,
  eventOn,
  laid,
  laying,
  type Of,
  read,
} from "./support.ts";
import { answersOf, world } from "./world.ts";

const yes = { reads: "yes" };
const open = (why: string) => ({ reads: "not_known", why });

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an act isn't told as not followed by a section that nothing shows the office took on, and is by the one that it did":
    async (state, env) => {
      const w = world(state, env);
      // A part of the bylaw was adopted, and it isn't recorded which.
      const rule = { text: BYLAW, citation: "P.E.B.L. §", takes: { whole: false, path: null } };
      const { of: whole, text, contract: paper } = await begun(w, contract("£72,000"), undefined, null, rule);
      const passage = { document: text, extent: paragraph(0) };
      for (const path of ["21", "22"])
        await w.done("ann", holdPortion, { norm: whole.norm, path, passage, requires: [] });
      const of = { ...whole, portion: "21" as string | null } as Of;
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      await laid(w, of, "named_in_order", noOrder);
      const binds = (portion: string | null) =>
        stoodFor(answersOf(w), { ...whole, portion } as Parameters<typeof stoodFor>[1], null, null)?.binds;
      const told = async () => {
        const { reads, binds: shown } = await read(w, of);
        return [reads, shown?.answer === "undetermined" ? shown.why : shown?.answer];
      };

      const [untold, unknown] = [open("portion_undetermined"), ["undetermined", "portion_undetermined"]];
      assert.deepEqual([await told(), binds("21"), binds("22"), binds(null)], [unknown, untold, untold, untold]);
      await adopts(w, whole.norm, whole.office, "22");
      assert.deepEqual([await told(), binds("21"), binds("22"), binds(null)], [unknown, untold, yes, untold]);
      await adopts(w, whole.norm, whole.office, "21");
      assert.deepEqual([await told(), binds("21"), binds(null)], [["not_followed", "binds"], yes, untold]);

      // An order goes before the section; of the order the office took on another section, and then that one.
      const { document } = await bring(w, "The order on repairs goes before the bylaw on contracts.");
      const order = await declared(w, document, "2019-05-01", undefined, "Order 4");
      const cites = { document, extent: paragraph(0) };
      for (const path of ["3", "9"])
        await w.done("ann", holdPortion, { norm: order, path, passage: cites, requires: [] });
      await adopts(w, order, whole.office, "9");
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order, path: "3" }, target: { norm: whole.norm, path: "21" }, until: { revision: true } },
        ...{ cites, reason: "The order says so." },
      });
      const force = () => stoodFor(answersOf(w), of as Parameters<typeof stoodFor>[1], null, null);
      assert.deepEqual([(await told())[0], force()?.inForce.reads], ["undetermined", "not_known"]);
      await adopts(w, order, whole.office, "3");
      assert.equal(force()?.by[0]?.inForce?.answer, "overridden");
    },

  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an office outside a rule isn't doubted to be so of one section by an adoption of another, whose day no paper that counts here gives":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: text } = await bring(w, "A port posts its tolls at the gate.");
      const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules 7");
      const at = (document: string) => ({ document, extent: paragraph(0) });
      for (const path of ["3", "5"]) await w.done("ann", holdPortion, { norm, path, passage: at(text), requires: [] });
      const { document: paper } = await bring(w, "Harbour rules 7 are not for the city.");
      const reason = "It says so.";
      const outside = { body: act.office, of: { norm }, cites: at(paper), from: null, to: null, reason };
      await w.done("ann", recordOutside, outside);
      const { document: theirs } = await bring(w, "The new hall opened on 1 January 2020.", { limitedTo: [DUES] });
      const opened = await eventOn(w, theirs, "2020-01-01");
      const { document: minutes } = await bring(w, "The city keeps section 5 once the new hall opens.");
      const vote = await eventOn(w, minutes, "2019-05-01");
      await w.done("ann", recordAdoption, {
        ...{ norm, body: act.office, act: { event: vote }, from: { event: opened }, detail: null, reason },
        ...{ takes: { whole: false, path: "5" }, cites: at(minutes) },
      });
      const binds = (portion: string | null) =>
        stoodFor(answersOf(w), { ...act, norm, portion } as Parameters<typeof stoodFor>[1], null, null)?.binds;
      const undated = open("date_undetermined");
      assert.deepEqual([binds("3"), binds("5"), binds(null)], [{ reads: "no" }, undated, undated]);
    },
});
