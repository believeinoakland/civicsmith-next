// Court citations in a text, judged: verified only where a judgment held states the citation in a passage of its text
// the call may see; otherwise not verified, naming the judgments holding it with no such passage; one series never
// answers for another; nothing refused for being not verified, and nothing written.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CitationsJudged, checkCitations, judgeCitations } from "../../contract.ts";
import { act, captured, detail, looked, norm, page, refusedWith, value, world } from "./support.ts";

/** A reporter citation the judgment holds. */
const reporter = (volume: number, edition: string, pageNo: number, statedBy: unknown) => ({
  volume,
  reporter: edition.startsWith("F.") ? "F." : edition.startsWith("Cal.") ? "Cal." : edition,
  edition,
  page: pageNo,
  statedBy,
});

export const Cases = casesObject({
  // canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
  // canon:z24sfy — A citation in machine output that does not resolve to a held opinion is labeled "not verified"
  "a citation is verified only where a judgment held states it in a passage of its own text": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const stated = await norm(w, { detail: detail({ reporters: [reporter(5, "Cal. 4th", 100, page(doc, 1))] }) }, doc);
    const unstated = await norm(w, { detail: detail({ reporters: [reporter(9, "Cal. 4th", 9, null)] }) });
    const alsoUnstated = await norm(w, { detail: detail({ reporters: [reporter(9, "Cal. 4th", 9, null)] }) });
    const text = "See 5 Cal. 4th 100, 9 Cal. 4th 9, 410 U.S. 113 and 12 Foo. 3.";
    const judged = value(judgeCitations(w.judgments, w.ctx.bo, text));
    assert.deepEqual(
      judged.verdicts.map((one) =>
        one.verified ? [one.citation.volume, true, one.judgment, one.by] : [one.citation.volume, false, one.held],
      ),
      [
        [5, true, stated.id, page(doc, 1)],
        [9, false, [unstated.id, alsoUnstated.id]],
        [410, false, []],
      ],
    );
    assert.deepEqual(judged.verdicts[0]?.citation, {
      volume: 5,
      reporter: "Cal.",
      edition: "Cal. 4th",
      spelling: "Cal. 4th",
      page: 100,
      start: 4,
      end: 18,
    });
    assert.equal(judged.unread.length, 1, "the run with no known reporter is read as no citation");
    assert.deepEqual(await looked<unknown, CitationsJudged, string>(w, checkCitations, { text }, w.ctx.bo), judged);
    assert.deepEqual(
      await looked<unknown, CitationsJudged, string>(w, checkCitations, { text }, w.ctx.assistant),
      judged,
    );
  },

  "a citation to one series never verifies against another's": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    await norm(w, { detail: detail({ reporters: [reporter(7, "F.2d", 9, page(doc, 0))] }) }, doc);
    const judged = value(judgeCitations(w.judgments, w.ctx.ann, "7 F.2d 9; 7 F.3d 9"));
    assert.deepEqual(
      judged.verdicts.map((one) => [one.citation.edition, one.verified]),
      [
        ["F.2d", true],
        ["F.3d", false],
      ],
    );
  },

  "a text with no citation judges none; a blank or overlong text is refused": async (s) => {
    const w = await world(s);
    assert.deepEqual(value(judgeCitations(w.judgments, w.ctx.ann, "No citation here.")), {
      verdicts: [],
      unread: [],
      removed: [],
    });
    refusedWith(judgeCitations(w.judgments, w.ctx.ann, " "), "text_malformed");
    refusedWith(judgeCitations(w.judgments, w.ctx.ann, "x".repeat(100_001)), "text_malformed");
    assert.equal(value(judgeCitations(w.judgments, w.ctx.ann, "x".repeat(100_000))).verdicts.length, 0);
    // Characters are counted as code points: an astral character is one, though it is two UTF-16 units.
    const astral = "\u{1D11E}";
    assert.equal(value(judgeCitations(w.judgments, w.ctx.ann, astral.repeat(100_000))).verdicts.length, 0);
    refusedWith(judgeCitations(w.judgments, w.ctx.ann, astral.repeat(100_001)), "text_malformed");
    refusedWith(judgeCitations(w.judgments, w.ctx.ann, `${astral.repeat(99_999)}xy`), "text_malformed");
    refusedWith(await act(w, checkCitations, { text: "" }), "text_malformed");
    refusedWith(await act(w, checkCitations, { text: 7 }), "arguments_malformed");
  },
});
