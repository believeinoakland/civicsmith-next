// What an entry says of where something came from that somebody sent by the docket's own form.
import assert from "node:assert/strict";
import { bindInboxKind, fileItem, receiveItem } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, value } from "@civicsmith/world-docket";
import { fileFor, foreseeFiling, mayPublish, weigh } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "of what somebody sent to the docket it is known where it came from, though nobody wrote it": async (state, env) => {
    const w = await world(state, env);
    const kind = {
      name: "docket_letter",
      bounds: { minutes: 10, perSender: 5, inAll: 10 },
      bytesMax: 1024 * 1024,
      discardable: true,
      seen: () => true,
    };
    const hold = value(bindInboxKind(w.inbox, kind as never));
    const file = { file: bytesOf(w.letter()), name: "letter.txt", mediaType: null };
    const words = { words: "Please list this.", contact: null, file };
    const { receipt: item } = value(await receiveItem(hold, await w.as("guest-1"), w.edition.case, words, null));
    await w.settle();
    const stated = {
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    };
    const { document, arrival } = value(await fileItem(hold, await w.as("ann"), item, stated as never));
    await w.settle();

    const ctx = await w.as("bo");
    const making = { states: w.states("response"), rests: w.on(document), found: { by: "sent", item, arrival } };
    const foreseen = value(await foreseeFiling(w.docket, ctx, making as never));
    const { filing } = value(w.above((tx) => fileFor(w.docket, tx, ctx, foreseen)));
    assert.deepEqual((await w.shown(filing)).bars, []);
    const may = mayPublish(w.docket, ctx, value(await weigh(w.docket, ctx, { filing, as: "whole" })));
    assert.equal(may.may && may.captured?.origin, "Sent to this docket");
  },
});
