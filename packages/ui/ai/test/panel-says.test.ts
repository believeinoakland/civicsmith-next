// What the panel says of work whose question only the device may have, of where it looked, and of the passages it marked.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type View } from "@civicsmith/ui-shell";
import { madeShown } from "../src/conversation.ts";
import type { Held, Shown } from "../src/keeper.ts";
import { panel } from "../src/panel.ts";
import { QUESTION, SERVED, viewOf, yes } from "./drawn.ts";
import { AT, answered, asked, run } from "./given.ts";

const ENDED = { state: "ended", at: AT, end: { why: "finished" } };
/** Which of these parts of the panel's words stand in a view. */
const saysOf =
  (...parts: readonly string[]) =>
  (view: View): readonly string[] => {
    const keys: readonly string[] = keysIn(view);
    return parts.filter((part) => keys.includes(`screen.${part}`));
  };

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("of work whose question only the device may have nothing is said while that is read, nor that it is gone where it can't be", () => {
  const ended = run(QUESTION, ENDED);
  const items = [{ ...ended, own: { ...ended.own, asked: null } }];
  const readings = { ...SERVED, runs: yes({ given: { items, next: null }, each: [] }) };
  const waiting: Held = { kept: null, readAt: null, isUnreadable: false, followed: {} };
  const unreadable: Held = { ...waiting, isUnreadable: true };
  const read: Held = { ...waiting, kept: [], readAt: Date.parse(AT) };
  const says = saysOf(
    ...["assistant.asked-gone", "assistant.answer-device-unread", "assistant.answer-gone"],
    "assistant.ended-elsewhere",
  );
  const at = (subject: string) =>
    [waiting, unreadable, read].map((held) => says(viewOf(panel, subject, readings, { held })));
  assert.deepEqual(at(QUESTION), [
    [],
    ["assistant.answer-device-unread"],
    ["assistant.asked-gone", "assistant.answer-gone"],
  ]);
  // Beside another thing stands that it ended, with what it was over, and no more.
  const elsewhere = ["assistant.ended-elsewhere"];
  assert.deepEqual(at("INQ-9"), [elsewhere, elsewhere, ["assistant.asked-gone", ...elsewhere]]);
});

// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
test("the log of searches is offered only where there were looks, and where it shows none that is said", () => {
  const says = saysOf("assistant.where-looked", "assistant.looks-by-words", "shell.nothing-here");
  const at = (looks: number, log: string | null) => {
    const ended = run(QUESTION, ENDED);
    const shown = { ...ended, did: { ...ended.did, looks } };
    const counts = { looks, pages: 2, proposals: 0 };
    const progress = {
      state: ENDED,
      ...counts,
      understood: null,
      result: answered(),
      news: null,
      mark: "m1",
      searches: [],
    };
    const followed = { "RUN-1": { shown, asked: asked(QUESTION).asked, progress: yes(progress), notKept: "shared" } };
    const held = { kept: [], readAt: Date.parse(AT), isUnreadable: false, followed };
    return says(viewOf(panel, QUESTION, { ...SERVED, log: yes({ items: [], next: null }) }, { held, log }));
  };
  assert.deepEqual(at(3, null), ["assistant.where-looked"]);
  assert.deepEqual(at(0, null), []);
  assert.deepEqual(at(3, "RUN-1"), ["assistant.looks-by-words"]);
});

// canon:0hxwea — The machine may mark a passage as citable, an assistant on its own
test("passages that were marked lead to the document the work was asked about, and to nothing where that isn't told", () => {
  const made = [{ by: "propose_citable", as: { thing: "CNT-1" } }] as unknown as Shown["made"];
  const says = saysOf("document.a-document", "assistant.a-thing", "assistant.a-question");
  const at = (...about: readonly (string | null)[]) => {
    const view = madeShown(
      { ...run(QUESTION, ENDED), made },
      { names: {}, known: { catalog: null, language: "en", projects: [] } },
      ...(about as [string | null]),
    );
    assert.ok(view !== null);
    return says(view);
  };
  assert.deepEqual(at("INFO-1"), ["document.a-document"]);
  // A rule or a duty that was asked about holds no passage; and of a teammate's work it isn't told.
  assert.deepEqual([at("STD-1"), at(null), at()], [[], [], []]);
});
