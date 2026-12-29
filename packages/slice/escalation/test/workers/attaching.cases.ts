import assert from "node:assert/strict";
import {
  correctOffice,
  type LineId,
  recordLine,
  type SeededOffice,
  seedOffices,
  withdrawLine,
} from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { PART } from "@civicsmith/world/stated-cases";
import { officeOf } from "@civicsmith/world-determinations/cases";
import {
  type AccountabilityPurpose,
  attachAction,
  beforeAttaching,
  type EscalationShown,
  readEscalation,
} from "../../contract.ts";
import { answered, attached, attaching, judged, recorded, started } from "./actions.ts";
import { breach, changed, ended, judgedAnew, open, wrote } from "./breaches.ts";
import { world } from "./world.ts";

const before = (w: World, one: EscalationShown, action: string, given = {}, who: "ann" | "bo" = "ann") => {
  const { reason: _, ...asked } = attaching(one, action, given);
  return w.done(who, beforeAttaching, asked);
};
/** What a member is told before is what the act then refuses first; and what it takes is told of by nothing. */
async function refused(w: World, one: EscalationShown, action: string, codes: readonly string[], given = {}) {
  assert.deepEqual((await before(w, one, action, given)).refusedFor, codes);
  assert.equal(await w.refused("ann", attachAction, attaching(one, action, given)), codes[0]);
}
/** A line by which an office oversees another, by what a member says or a document's words. */
async function oversees(w: World, from: string, to: string, until: string | null, document: string | null = null) {
  const { line } = await w.done("ann", recordLine, {
    ...{ kind: "oversees", from, to, role: null, capacity: null, title: null },
    valid: { valid: { from: "2020-01-01", to: until, precision: "day", zone: "America/Halifax" } },
    basis:
      document === null
        ? { testimony: { author: "ann", statement: "It reviews its accounts." } }
        : { passage: { document, extent: paragraph(0) } },
  } as never);
  return line as LineId;
}

export const Cases = casesObject({
  // canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  // canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
  "an action is attached once, at a stage that takes it, where it presses this very breach to the office that acted, with Civicsmith's statement or without":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const notice = await started(w, one);
      let at = await open(w, one.determination);
      await refused(w, at, notice, ["stage_takes_none"]);
      at = await answered(w, at, "notification");
      // Of the same name, so that the rules' lists are for it too once it is read in the other's place.
      const other = await officeOf(w);
      const elsewhere = await started(w, { ...one, office: other });
      await refused(w, at, elsewhere, ["not_the_office"]);
      await refused(w, at, notice, ["purpose_refused", "norm_not_pursued"], {
        purpose: "testimony",
        norms: [{ norm: one.norm, portion: null }],
      });
      // Whatever it carries, one that only seeks evidence or thanks presses nothing.
      const states = [
        { determination: one.determination, norm: one.norm, portion: null, gave: "not_followed", part: PART },
      ] as never;
      for (const kind of ["records_request", "recognition_letter"])
        await refused(w, at, await started(w, one, { kind, claimsBreach: false, states }), ["not_of_this_breach"]);
      const ground = { ground: "legal_deadline", cites: wrote("The appeal is due."), day: "2026-12-24" } as const;
      const override = { ground, reason: wrote("It can't wait.") };
      await refused(w, at, await started(w, one, { rests: [], override }), ["not_of_this_breach"]);
      const absent = attaching(at, "ACTN-2026-aaaaaaaaaaaaaaaa");
      assert.equal(await w.refused("ann", attachAction, absent), "action_unknown");
      assert.equal(await w.refused("dee", attachAction, attaching(at, notice)), "escalation_unknown");
      const blank = attaching(at, notice, { reason: wrote(" ") });
      assert.equal(await w.refused("ann", attachAction, blank), "text_malformed");

      // The office that a corrected one is read as is the office that acted.
      await w.done("ann", correctOffice, { office: one.office, to: other });
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
      const early = await started(w, { ...one, office: other }, { rests, claimsBreach: false, states });
      at = await attached(w, at, early);
      const [held] = at.attached;
      assert.deepEqual(
        [held?.stage, held?.by, held?.states],
        ["notification", "ann", [{ ...(states[0] as object), stands: "stands" }]],
      );
      assert.deepEqual([held?.purpose, held?.norms, held?.office, held?.dates], [null, [], null, []]);
      const twice = await w.ask("ann", attachAction, attaching(at, early));
      assert.ok(!twice.ok);
      assert.deepEqual([twice.code, twice.items], ["already_attached", [at.escalation]]);

      // One that rests on two breaches, attached where the second member can't see, tells them nothing of it.
      const hidden = await breach(w, MINE);
      const both = await started(w, one, {
        rests: [...rests, { on: { determination: hidden.determination }, as: "rests_on" }],
        to: { is: "office", office: hidden.office as never },
      });
      const kept = await answered(w, await open(w, hidden.determination), "notification");
      await attached(w, kept, both);
      assert.deepEqual((await before(w, at, both, {}, "bo")).refusedFor, ["not_the_office"]);
      assert.deepEqual((await before(w, at, both)).refusedFor, ["already_attached", "not_the_office"]);

      // What rests on an earlier determination of the line is of it; and nothing is attached once it is over.
      await judgedAnew(w, one, { publish: "compliant", vote: "compliant" });
      at = await attached(w, await changed(w, at, "suspend"), notice);
      assert.equal(at.attached.length, 2);
      const over = await ended(w, at, "no_breach");
      await refused(w, over, await started(w, one), ["escalation_over"]);
    },

  // canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
  // canon:8ghvb1 — Undetermined is a first-class answer
  "at the last stage an action says for what, for which rule, and of whom, by a line of the record or the profile's word":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const one = await breach(w);
      const { created } = await w.done("ann", seedOffices, {});
      const seat = (role: string) => {
        const found = created.find(({ rule }: SeededOffice) => rule.entry.startsWith(`counterparties/${role}/`));
        assert.ok(found, role);
        return found.office;
      };
      const [board, council, examiner] = [
        seat("Harbour District Board"),
        seat("Selectboard"),
        seat("Examiner of Accounts"),
      ];
      const notice = await started(w, one);
      await recorded(w, notice, "sent", "2026-12-01");
      await recorded(w, notice, "received", "2026-12-02");
      let at = await answered(w, await open(w, one.determination), "notification");
      at = await answered(w, await attached(w, at, notice), "clock");
      at = await judged(w, await answered(w, at, "response_evaluation"), "denied");
      at = await answered(w, at, "political_accountability");

      const norms = [{ norm: one.vote, portion: null }];
      const ask = (purpose: AccountabilityPurpose) => ({ purpose, norms });
      const to = async (office: string) => started(w, { ...one, office });
      const [toBoard, toCouncil, toExaminer, toOther] = [
        await to(board),
        await to(council),
        await to(examiner),
        await to(one.office),
      ];
      await refused(w, at, toBoard, ["purpose_refused", "norm_not_pursued"]);
      for (const norm of ["NORM-2026-aaaaaaaaaaaaaaaa", one.norm]) {
        const portion = norm === one.norm ? "section 2" : null;
        await refused(w, at, toBoard, ["norm_not_pursued"], { purpose: "testimony", norms: [{ norm, portion }] });
      }
      await refused(w, at, toExaminer, ["office_not_elected"], ask("official_request"));
      await refused(w, at, toBoard, ["office_not_oversight"], ask("oversight_request"));
      await refused(w, at, toBoard, ["office_not_oversight"], ask("audit_request"));
      const standing = async (action: string, purpose: AccountabilityPurpose) => {
        const { refusedFor, office } = await before(w, at, action, ask(purpose));
        assert.deepEqual(refusedFor, []);
        return office;
      };
      const unsaid = { is: "undetermined", by: null };
      assert.deepEqual(await standing(toBoard, "official_request"), { is: true, by: "profile" });
      assert.deepEqual(await standing(toExaminer, "audit_request"), { is: true, by: "profile" });
      assert.deepEqual(await standing(toCouncil, "oversight_request"), unsaid);
      assert.deepEqual(await standing(toOther, "official_request"), unsaid);
      assert.equal(await standing(toBoard, "testimony"), null);
      // What another place's profile says of an office with the same name is not this one's.
      const here = w.jurisdiction();
      const theirs_ = (here.view.counterparties as readonly { readonly elected?: boolean }[]).map((entry) => ({
        ...{ ...entry, elected: entry.elected !== true },
        bases: [{ profile: "elsewhere" }],
      }));
      const counterparties = [...(here.view.counterparties as readonly object[]), ...theirs_];
      Object.assign(w, { jurisdiction: () => ({ ...here, view: { ...here.view, counterparties } }) });
      assert.deepEqual(await standing(toBoard, "official_request"), { is: true, by: "profile" });
      Object.assign(w, { jurisdiction: () => here });

      // A line held on the day governs over the profile; one that doesn't say until when can't be placed on it.
      const placed = await oversees(w, council, one.office, "2030-01-01");
      const unplaced = await oversees(w, board, one.office, null);
      await oversees(w, examiner, one.office, "2021-01-01");
      assert.deepEqual(await standing(toCouncil, "oversight_request"), { is: true, by: placed });
      assert.deepEqual(await standing(toBoard, "audit_request"), { is: "undetermined", by: unplaced });
      assert.deepEqual(await standing(toExaminer, "audit_request"), { is: true, by: "profile" });
      const { overseers, withheld } = await before(w, at, toCouncil, ask("testimony"));
      assert.deepEqual([overseers.map(({ line }) => line).sort(), withheld], [[placed, unplaced].sort(), false]);

      at = await attached(w, at, toCouncil, ask("oversight_request"));
      const page = () => at.attached.at(-1);
      assert.deepEqual(
        [page()?.purpose, page()?.norms, page()?.office],
        ["oversight_request", norms, { is: true, by: placed }],
      );
      // The line it went by is told though it was withdrawn since.
      await w.done("ann", withdrawLine, { line: placed, reason: "It was another council." });
      const now = async (who: "ann" | "bo") =>
        (await w.done(who, readEscalation, { escalation: at.escalation })).escalation;
      at = await now("ann");
      assert.deepEqual([page()?.office, at.withheld], [{ is: true, by: placed }, false]);

      // One known by a document that a member may not see decides, and is told to them by nothing but that it is there.
      const { document } = await bring(w, "The examiner reviews the harbour's accounts.", {}, "ann");
      const secret = await oversees(w, examiner, one.office, "2030-01-01", document);
      at = await attached(w, at, toExaminer, ask("audit_request"));
      assert.deepEqual([page()?.office, at.withheld], [{ is: true, by: secret }, false]);
      await limit(w, document, [MINE]);
      at = await now("bo");
      assert.deepEqual([page()?.office, at.withheld], [{ is: true, by: null }, true]);
      const theirs = await before(w, at, toBoard, ask("oversight_request"), "bo");
      assert.deepEqual([theirs.overseers.map(({ line }) => line), theirs.withheld], [[unplaced], true]);

      // canon:tnxf4b — The removal of cited material is never silent
      const note = await passageGone(w, document);
      const left = async (who: "ann" | "bo") => {
        const { overseers, removed } = await before(w, at, toBoard, ask("oversight_request"), who);
        return [overseers.map(({ line }) => line), removed];
      };
      assert.deepEqual(await left("ann"), [[unplaced], [note]]);
      assert.deepEqual(await left("bo"), [[unplaced], []]);
    },
});
