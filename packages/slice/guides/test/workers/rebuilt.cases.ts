// Where each guide stands in a copy put back: as its text and the acts on it say.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  adoptGuide,
  expungeGuideWords,
  GUIDES_PACKAGE,
  guidesInForce,
  guidesRebuild,
  retireGuide,
  reviewGuide,
  shareGuide,
  takeInGuide,
  withdrawGuide,
} from "../../contract.ts";
import { act, look, namedReading, procedure, teams, type World, world, write } from "./support.ts";

const reason = "Old.";

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
  "a guide of every history stands where it stood, by whose act and when, and the same one is in force": async (s) => {
    const old = await world(s);
    old.runClock();
    const wipe = (guide: string) =>
      act(old, "bo", expungeGuideWords, { item: { guide }, ground: { ground: "unlawful_to_hold" } });
    const first = await teams(old, "ann");
    const back = await teams(old, "ann");
    await act(old, "bo", withdrawGuide, { guide: back.id, reason });
    await teams(old, "ann");
    await act(old, "ann", adoptGuide, { guide: back.id });
    await act(old, "bo", shareGuide, { guide: back.id, for: "another_team", reason });
    await act(old, "bo", reviewGuide, { guide: back.id, words: "I used it." });
    const { file } = await act(old, "ann", shareGuide, { guide: first.id, for: "another_team", reason });
    await act(old, "bo", withdrawGuide, { guide: first.id, reason });
    await act(old, "ann", retireGuide, { guide: first.id, reason });
    await wipe(first.id);
    const kept = await write(old, "bo", procedure());
    const secret = await teams(old, "ann", namedReading("Jane Roe, 12 Elm Street"));
    await wipe(secret.id);
    old.now.team = "berkeley-team";
    const taken = await act(old, "cy", takeInGuide, { file: file.replace("oakland-team", "albany-team") });
    await act(old, "cy", adoptGuide, { guide: taken.guide.id });
    await act(old, "cy", withdrawGuide, { guide: taken.guide.id, reason });
    old.now.team = "oakland-team";
    for (let n = 0; n < 110; n += 1) await write(old, "cy", namedReading(`Kind ${n}`));
    const inForce = (w: World) =>
      look(w, "bo", guidesInForce, { documents: [{ by: "recognized", key: "meeting_minutes" }], own: true });
    const before = await inForce(old);
    assert.ok(JSON.stringify(before).includes(back.id));
    assert.ok(!JSON.stringify(before).includes(kept.id));

    const copy = takeCopy(kernelStore, s, old.store, GUIDES_PACKAGE.name);
    await s.storage.deleteAll();
    const w = await world(s);
    putBack(kernelStore, w.store, GUIDES_PACKAGE.name, copy);
    assert.deepEqual(differing(s, copy), ["meaning/slice-guides/standing"]);
    assert.equal(rebuilt(guidesRebuild(w.guides)), 2, "so many guides a call");
    assert.deepEqual(differing(s, copy), []);
    rebuilt(guidesRebuild(w.guides));
    assert.deepEqual(differing(s, copy), [], "done again, it comes to the same");
    assert.deepEqual(await inForce(w), before);
  },
});
