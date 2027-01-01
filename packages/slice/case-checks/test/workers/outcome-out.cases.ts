// What an owner is told of a composed case's outcomes, over a second slot filled by hand: why the document of one that was
// left out can't go, as the composition judged it; and of an act undone that the case states, that nobody vouched for its
// document yet.
import assert from "node:assert/strict";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { releaseDocuments, reviewForRelease } from "@civicsmith/intake-review";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import type * as C from "../../contract.ts";
import { determinedOn, RULE } from "./ruled.ts";
import { choosing, composed, drafted, finding, judged, pause, wants, worded } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const DETERMINATION = "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>;
const CHOSEN: RuleOf = { determination: DETERMINATION, norm: RULE, portion: null };
const SAID = ["The Port Board cancels the lease.", "Given on 4 August 2026."] as const;

export const Cases = casesObject({
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:1h6m8e — Release a captured document: vouch for it
  "why a letter can't go is told of the outcome left out, and of one that goes that nobody vouched for it, until somebody does":
    async (state, env) => {
      const w = world(state, env);
      const { document: lease } = await capture(w, "https://port.example.gov/lease", "The lease runs for ten years.");
      const { document: letter } = await capture(w, "https://port.example.gov/letter", SAID.join("\n\n"));
      const { document: limited } = await bring(w, "The Port Board cancels the permit.", { limitedTo: [TIPS] });
      const question = await finding(w, [lease]);
      const slots = slotsOf(w);
      const its = [{ document: letter as Id<string>, findings: [question as never], rows: [] }];
      slots.could = its;
      slots.settles = (can) => {
        const [goes] = [can.mayGo(letter as Id<string>, null), can.mayGo(limited as Id<string>, null)];
        return { brings: goes ? its : [], holdBack: [] };
      };
      let why: readonly ReturnType<C.StatedInCase["whyUncarried"]>[] = [];
      slots.stating = (stated) => {
        why = [letter, limited].map((one) => stated.whyUncarried(one as Id<string>));
        const listed = stated.listed(letter as Id<string>);
        const read = (n: 0 | 1): WordsRead<Id<string>> | "waits" | null =>
          stated.asCarried({
            ...{ passage: { document: letter as Id<string>, extent: paragraph(n) as never } },
            ...{ words: SAID[n], text: "own" },
          });
        const [shows, dated] = [read(0), read(1)];
        if (listed === null || shows === null || dated === null || shows === "waits" || dated === "waits")
          return NOTHING_DETERMINED;
        const inCase = (one: WordsRead<Id<string>>) => ({
          ...one,
          passage: { ...one.passage, document: listed.sha256 },
        });
        const [, cannotGo = null] = why;
        assert.ok(cannotGo !== "no_grade" && cannotGo !== "not_told");
        return {
          ...NOTHING_DETERMINED,
          determinations: [determinedOn(question)],
          carried: ["ACT-one"],
          unbroken: ["ACT-two"],
          whyOut: [
            {
              ...{ carried: "ACT-two", determination: DETERMINATION, why: "cannot_go" },
              ...{ paper: limited as Id<string>, cannotGo },
            },
          ],
          outcomes: [
            {
              is: "undone",
              on: "2026-08-04",
              says: "The Board canceled the lease",
              shownBy: [{ to: "material", material: listed.sha256 }],
              carriedBy: { level: "team" },
              carriedAt: "2026-01-01T00:00:00Z" as Instant,
              breach: { determination: 0, norm: 0 },
              shows: inCase(shows),
              dated: inCase(dated),
            },
          ],
        };
      };
      const draft = await drafted(w, [question], [lease, letter]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const told = async () => {
        await pause();
        const made = await composed(w, draft, { as }, "ann", choosing([CHOSEN], worded(question)));
        assert.ok(made.document !== null, wants(made).join());
        const { notices } = await judged(w, made);
        return notices.filter(({ notice }) => notice === "outcome_left_out" || notice === "undoing_not_vouched");
      };
      const out = {
        ...{ notice: "outcome_left_out", carried: "ACT-two", determination: DETERMINATION },
        ...{ why: "cannot_go", paper: limited, cannotGo: "limited_to_projects" },
      };
      assert.deepEqual(await told(), [out, { notice: "undoing_not_vouched", document: letter }]);
      assert.deepEqual(why, [null, "limited_to_projects"]);

      const { seen } = await w.done("ann", reviewForRelease, { document: letter });
      const release = { documents: [{ document: letter, seen }], reason: "It is the Board's own page.", alike: null };
      const [released] = await w.done("ann", releaseDocuments, release);
      assert.ok(released?.outcome.ok, JSON.stringify(released));
      await w.settle();
      assert.deepEqual(await told(), [out]);
    },
});
