// The three packages whose tables leave locked, as the composition root registers them: what is held of a source goes
// into its member's part, and comes back from it into a team's Civicsmith that holds nothing yet.
import assert from "node:assert/strict";
import { inbox, inboxItem, inboxLocked } from "@civicsmith/intake-inbox";
import { readDetail, recordDisclosure, source, sourceReader, sourcesLocked } from "@civicsmith/intake-sources";
import {
  linkSourceToPerson,
  peopleLocked,
  readSourceLink,
  registerSourceReader,
  sourceLinksOf,
} from "@civicsmith/substrate-people";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { world as begin, value } from "@civicsmith/world";
import { inboxOf, knocks, sourcesOf } from "@civicsmith/world/intake-sources";
import { entity } from "@civicsmith/world/substrate-entities";
import { peopleOf } from "@civicsmith/world/substrate-people";
import * as C from "../../contract.ts";
import { at, COPY, make, partsOf, passphrase, START, take } from "./world.ts";

function team(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  const [sources, people, parts] = [sourcesOf(w), peopleOf(w), partsOf(w)];
  value(registerSourceReader(people, sourceReader(sources)));
  for (const owner of [inboxLocked(inboxOf(w)), sourcesLocked(sources), peopleLocked(people)])
    value(C.registerLockedOwner(parts, owner));
  return { w, parts };
}
const PAGE = { kind: null, status: null, order: "received", descending: false, after: null, limit: 10 } as const;

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "what the inbox, sources and people hold of a source comes back whole from the part of a member who saw it": async (
    state,
    env,
  ) => {
    const { w, parts } = team(state, env);
    await knocks(w, "The lease was signed in May.");
    const [item] = (await w.done("ann", inbox, PAGE as never)).items;
    assert.ok(item !== undefined && item.source !== null);
    const pat = await entity(w, "person", "Pat Lee");
    const { entry } = await w.done("ann", recordDisclosure, {
      source: item.source,
      revealed: { kind: "name", value: "Pat Lee" },
      revealing: { how: "source" },
      knownTo: "member",
      publicAt: null,
      evidence: { words: "They told me.", cites: null },
      readers: ["ann"],
      supersedes: null,
      confirms: null,
    });
    const linking = { source: item.source, person: pat, evidence: "They said so.", sight: ["ann"] };
    const link = await w.done("ann", linkSourceToPerson, linking);
    const [known, handed] = [
      await w.done("ann", source, { source: item.source }),
      await w.done("ann", inboxItem, { item: item.item }),
    ];
    const ann = await passphrase();
    await make({ w, parts }, async () => {
      await w.done("ann", C.lockMyPart, { copy: COPY, lock: ann.lock });
    });
    // That bo sees the entry, by the knock it was learned from, is in nobody's part: ann's doesn't say so of anybody.
    const told = await w.items("bo", C.SOURCE_PARTS_PACKAGE);
    assert.deepEqual(
      told.map(({ summary }) => summary.code),
      ["stayed_out_of_copy"],
    );
    const taken = take(parts);

    await state.storage.deleteAll();
    const next = team(state, env);
    for (const [part, pages] of taken.pages.entries())
      for (const [page, sealed] of pages.entries())
        C.keepPartPage(next.parts, COPY, taken.made, { part, page }, sealed);
    C.copyPutBack(next.parts, COPY, "complete", at(START));
    assert.equal(await next.w.refused("ann", source, { source: item.source }), "source_unknown");
    const opened = await next.w.done("ann", C.openMyPart, { copy: COPY, opener: ann.opener });
    assert.equal(opened.unread, 0);
    await next.w.settle();
    assert.deepEqual(await next.w.done("ann", source, { source: item.source }), known);
    assert.deepEqual((await next.w.done("ann", inboxItem, { item: item.item })).words, handed.words);
    const [held] = await next.w.done("ann", sourceLinksOf, { source: item.source, person: null });
    if (held === undefined) assert.fail("the link didn't come back");
    assert.deepEqual(await next.w.done("ann", readSourceLink, { link: held.link }), link);
    const detail = { source: item.source, entry };
    assert.equal(JSON.stringify(await next.w.done("ann", readDetail, detail)).includes("Pat Lee"), true);
    // What bo was told stayed out is what bo no longer sees.
    assert.equal(await next.w.refused("bo", readDetail, detail), "entry_unknown");
  },
});
