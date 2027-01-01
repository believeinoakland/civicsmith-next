// Who first said where anybody can get the document of a filing, over all that is said of it since; and a place that
// can't be kept.
import assert from "node:assert/strict";
import type { HomeDetailsPrinted } from "@civicsmith/slice-docket-documents";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, value } from "@civicsmith/world-docket";
import { type FilingStated, mayPublish, restateFiling, type ToPublish, weigh } from "../../contract.ts";
import { type World, world } from "./world.ts";

type Public = Extract<HomeDetailsPrinted, { is: "public" }>;
const OFFICE = { office: "The clerk's counter" } as const;
const judge = async (w: World, what: ToPublish) => {
  const ctx = await w.as("bo");
  return mayPublish(w.docket, ctx, value(await weigh(w.docket, ctx, what)));
};

export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "whoever first said where anybody can get a document is told, over a look at its homes and a redacted copy since":
    async (state, env) => {
      const w = await world(state, env);
      const paper = await w.fetched("roll?sig=1", "Kim Lee, 41, lives at 12 Elm Street.\n");
      const said = (where: Public["where"], home: Public["home"]) =>
        w.states("disclosure", { origin: "The city's roll", printed: { is: "public", where, home } });
      for (const where of [
        { address: "the clerk's page" },
        { address: "https://ann:key@city.example.org/roll" },
        { office: " " },
      ])
        assert.equal(await w.filing(said(where, "none"), w.on(paper)), "text_malformed");

      const { filing } = await w.file(said(OFFICE, null), w.on(paper));
      const bars = async () => (await w.shown(filing)).bars;
      assert.deepEqual(await bars(), ["home_not_looked_for"]);
      const goes = async () => {
        const answer = await judge(w, { filing, as: "whole" });
        return answer.may ? answer : assert.fail(JSON.stringify(answer.why));
      };
      const restate = async (states: FilingStated, copy: string | null = null) => {
        const { seen } = await w.shown(filing, "bo");
        await w.done("bo", restateFiling, { filing, seen, states: states as never, why: "It says more.", copy });
      };
      await restate(said(OFFICE, "to_cover"));
      assert.deepEqual(await bars(), ["home_to_cover"]);
      const copy = await w.redacted(paper, "identity", "Kim Lee, 41, lives at [covered].\n");
      await w.settle();
      await restate(said(OFFICE, "covered"), copy);
      assert.deepEqual(await bars(), []);
      const { brings, captured, file } = await goes();
      assert.deepEqual([brings, captured?.original], [copy, OFFICE]);
      assert.deepEqual(file?.publicBy, { member: actor("ann"), where: OFFICE });
      // Whoever names another place says it anew.
      const page = { address: "https://city.example.org/roll" };
      await restate(said(page, "covered"));
      assert.deepEqual((await goes()).file?.publicBy, { member: actor("bo"), where: page });

      // Of an owner's own it is the owner's word, and one that can't be kept is not said.
      const owners = (where: Public["where"]): ToPublish => ({
        ...{ document: paper, case: w.edition.case, by: actor("bo"), origin: null },
        printed: { is: "public", where, home: "none" },
      });
      const own = await judge(w, owners(OFFICE));
      assert.deepEqual(own.may && own.file?.publicBy, { member: actor("bo"), where: OFFICE });
      const unkept = await judge(w, owners({ office: "" }));
      assert.deepEqual(unkept, { may: false, why: [{ bar: "home_not_looked_for" }] });
    },
});
