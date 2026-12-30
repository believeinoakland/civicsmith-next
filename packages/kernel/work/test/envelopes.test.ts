// Reading what a receiving op and an accepting op are sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import { shapes } from "@civicsmith/kernel-ops";
import { samplesOf } from "@civicsmith/workers-test/shapes";
import {
  openProposalsShape,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "../contract.ts";
import { type Candidate, refusedWith, value } from "./support.ts";

const REQUEST = `work-${"0a".repeat(16)}`;
const PROPOSAL = `proposal-${"0b".repeat(16)}`;
const candidate: Candidate = { text: "signed by the clerk" };

// canon:3c03sk — Proposal
test("a proposal is read with the request it answers, or with none where a member started the run directly", () => {
  for (const request of [REQUEST, null])
    assert.deepEqual(value(parseProposed<Candidate>({ request, proposal: candidate })), {
      request,
      proposal: candidate,
    });
});

test("a proposal that does not state its request, or is not a request's id and an object alone, is refused", () => {
  const malformed: unknown[] = [
    null,
    [],
    "proposal",
    { proposal: candidate },
    { request: undefined, proposal: candidate },
    { request: "nine", proposal: candidate },
    { request: PROPOSAL, proposal: candidate },
    { request: REQUEST },
    { request: REQUEST, proposal: null },
    { request: REQUEST, proposal: [candidate] },
    { request: REQUEST, proposal: candidate, by: "ann" },
  ];
  for (const given of malformed) refusedWith(parseProposed(given), "arguments_malformed", JSON.stringify(given));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("an acceptance is read with the proposal it names and each of the three ways it is taken up", () => {
  const ways = [
    { uptake: "as_proposed" },
    { uptake: "edited", content: candidate },
    { uptake: "own_words", content: candidate },
  ];
  for (const taken of ways)
    assert.deepEqual(value(parseAcceptance<Candidate>({ proposal: PROPOSAL, taken })), { proposal: PROPOSAL, taken });
});

test("an acceptance that names no proposal, or a way of taking up that is not one of the three, is refused", () => {
  const taken = { uptake: "as_proposed" };
  const malformed: unknown[] = [
    null,
    { taken },
    { proposal: null, taken },
    { proposal: REQUEST, taken },
    { request: REQUEST, taken },
    { proposal: PROPOSAL, taken, reason: "because" },
    { proposal: PROPOSAL },
    { proposal: PROPOSAL, taken: "as_proposed" },
    { proposal: PROPOSAL, taken: { uptake: "shrug" } },
    { proposal: PROPOSAL, taken: { uptake: "as_proposed", content: candidate } },
    { proposal: PROPOSAL, taken: { uptake: "edited" } },
    { proposal: PROPOSAL, taken: { uptake: "own_words", content: "mine" } },
  ];
  for (const given of malformed) refusedWith(parseAcceptance(given), "arguments_malformed", JSON.stringify(given));
});

// canon:3c03sk — Proposal
test("a setting aside is read with the proposal it names and a reason, or a stated lack of one", () => {
  assert.deepEqual(value(parseSettingAside({ proposal: PROPOSAL, reason: null })), {
    proposal: PROPOSAL,
    reason: null,
  });
  assert.deepEqual(value(parseSettingAside({ proposal: PROPOSAL, reason: "  not the cafe\u0301 we meant\n" })), {
    proposal: PROPOSAL,
    reason: "not the caf\u00e9 we meant",
  });
  const longest = "x".repeat(2000);
  assert.equal(value(parseSettingAside({ proposal: PROPOSAL, reason: ` ${longest} ` })).reason, longest);
  const counted = "\u{1f333}".repeat(2000);
  assert.equal(value(parseSettingAside({ proposal: PROPOSAL, reason: counted })).reason, counted, "characters");
});

test("a setting aside that names no proposal, or does not state its reason as text or none, is refused", () => {
  const malformed: unknown[] = [
    null,
    PROPOSAL,
    { reason: null },
    { proposal: PROPOSAL },
    { proposal: PROPOSAL, reason: undefined },
    { proposal: REQUEST, reason: null },
    { proposal: PROPOSAL, reason: " \n" },
    { proposal: PROPOSAL, reason: ["no"] },
    { proposal: PROPOSAL, reason: "x".repeat(2001) },
    { proposal: PROPOSAL, reason: "\u{1f333}".repeat(2001) },
    { proposal: PROPOSAL, reason: "\u200b" },
    { proposal: PROPOSAL, reason: "not \ud83c this" },
    { proposal: PROPOSAL, reason: null, taken: { uptake: "as_proposed" } },
  ];
  for (const given of malformed) refusedWith(parseSettingAside(given), "arguments_malformed", JSON.stringify(given));
});

test("a read of open proposals states a request or none, where to read after, and a limit of 1 to 200", () => {
  const asked = { request: REQUEST, after: PROPOSAL, limit: 200 };
  assert.deepEqual(value(parseOpenProposalsAsked(asked)), asked);
  const all = { request: null, after: null, limit: 1 };
  assert.deepEqual(value(parseOpenProposalsAsked(all)), all);
  const malformed: unknown[] = [
    null,
    { after: null, limit: 1 },
    { request: null, limit: 1 },
    { request: null, after: null },
    { ...all, more: true },
    { ...all, request: PROPOSAL },
    { ...all, after: REQUEST },
    { ...all, limit: 0 },
    { ...all, limit: 201 },
    { ...all, limit: 1.5 },
    { ...all, limit: "1" },
  ];
  for (const given of malformed)
    refusedWith(parseOpenProposalsAsked(given), "arguments_malformed", JSON.stringify(given));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a read of proposals may ask for those set aside, and of some projects and questions; the older parser refuses it", () => {
  const all = { request: null, after: null, limit: 1 };
  assert.deepEqual(value(parseProposalsAsked(all)), { ...all, aside: false, about: null });
  const asked = { ...all, aside: true, about: ["one", "two"] };
  assert.deepEqual(value(parseProposalsAsked(asked)), asked);
  const malformed: unknown[] = [
    { ...all, aside: null },
    { ...all, about: [] },
    { ...all, about: [1] },
    { ...all, about: Array.from({ length: 201 }, () => "one") },
    { ...all, limit: 0, aside: true },
    { ...all, more: true },
  ];
  for (const given of malformed) refusedWith(parseProposalsAsked(given), "arguments_malformed", JSON.stringify(given));
  for (const word of [{ aside: true }, { about: ["one"] }])
    refusedWith(parseOpenProposalsAsked({ ...all, ...word }), "arguments_malformed", JSON.stringify(word));
});

// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
test("the shapes a model is told are the envelopes the parsers take, a request of null included", () => {
  const texts = (field: string) => (field === "after" ? PROPOSAL : REQUEST);
  const proposals = samplesOf(proposedShape(shapes.record("A candidate.", { text: shapes.text("Its text.") })), texts);
  assert.equal(proposals.length, 2);
  for (const given of proposals) assert.ok(parseProposed(given).ok, JSON.stringify(given));
  for (const given of samplesOf(openProposalsShape, texts))
    assert.ok(parseOpenProposalsAsked(given).ok, JSON.stringify(given));
});
