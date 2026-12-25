// Judgments' acts through the core: a link from a judgment's passage to the portion of a law it reads or a policy it
// requires, and a treatment a later judgment gives an earlier one, each the caller's act, with their refusals.
import assert from "node:assert/strict";
import { acceptNormsProposal, proposeToNorms } from "@civicsmith/substrate-norm-binding";
import { type Norm, relationsAt, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkCitations,
  LINK_KINDS,
  linkJudgment,
  readJudgment,
  recordTreatment,
  registerProceeding,
  stillStanding,
  TREATMENTS,
} from "../../contract.ts";
import {
  act,
  captured,
  citedOver,
  decision,
  detail,
  event,
  law,
  norm,
  page,
  portion,
  refusedOver,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** The passage of a judgment's text its link or treatment cites: its second page. */
const second = (n: Norm) => (n.held.state === "text" ? n.held.text[1] : undefined);

const REASON = "Paragraph 41 says so.";

/** A link's arguments, from the whole judgment to the norm's portion `12`. */
const linkArgs = (link: string, from: Norm, to: string, over: Record<string, unknown> = {}) => ({
  link,
  from: { norm: from.id, path: null },
  to: { norm: to, path: "12" },
  cites: second(from),
  reason: REASON,
  ...over,
});

/** A treatment's arguments: the later judgment's treatment of the whole earlier one, with no end. */
const treatArgs = (treatment: string, earlier: string, later: Norm, over: Record<string, unknown> = {}) => ({
  treatment,
  decision: { norm: earlier, path: null },
  by: later.id,
  cites: second(later),
  until: null,
  reason: REASON,
  ...over,
});

async function agency(w: World, form = "decision") {
  const doc = captured(w);
  return norm(
    w,
    {
      kind: "agency",
      citation: "MHC Decision 21-07",
      detail: { form, madeIn: { statedBy: page(doc, 0) }, reporters: [], approves: null },
    },
    doc,
  );
}

export const Cases = casesObject({
  // canon:s4mh9y — A court's link to the law it reads is interprets, applies or holds invalid, from its passage to a held law's portion
  // canon:0n8ye2 — A fourth link, requires, runs from a decree paragraph or a court's or agency's order to a portion of a held policy
  "a link runs from a court's or an agency's judgment to a law's portion, and requires to a policy's from an order":
    async (s) => {
      const w = await world(s);
      const court = await norm(w, { detail: detail({ form: "order" }) });
      await portion(w, court, "41");
      const order = await agency(w, "order");
      const laws = await Promise.all(["statute", "regulation", "ordinance"].map((kind) => law(w, "12", kind)));
      const policy = await law(w, "12", "policy");
      for (const from of [court, order]) {
        for (const link of ["interprets", "applies", "holds_invalid"])
          for (const to of laws) {
            const r = await wrote(w, linkJudgment, linkArgs(link, from, to.id));
            assert.deepEqual(
              [r.kind, r.set, r.from, r.to, r.cites, r.detail, r.by, r.reason, r.withdrawn],
              [
                `court_${link}`,
                "court_link",
                { norm: from.id, path: null },
                { norm: to.id, path: "12" },
                second(from),
                null,
                "ann",
                REASON,
                null,
              ],
            );
            refusedWith(await act(w, linkJudgment, linkArgs(link, from, policy.id)), "relation_ends_refused", link);
          }
        const required = await wrote(w, linkJudgment, linkArgs("requires", from, policy.id));
        assert.equal(required.kind, "court_requires");
        for (const to of laws)
          refusedWith(await act(w, linkJudgment, linkArgs("requires", from, to.id)), "relation_ends_refused");
      }
      const paragraph = await wrote(
        w,
        linkJudgment,
        linkArgs("applies", court, laws[0]?.id as string, { from: { norm: court.id, path: "41" } }),
      );
      assert.deepEqual(paragraph.from, { norm: court.id, path: "41" });
      // A decision or a ruling, a court's or an agency's, requires nothing, though it reads the law as any judgment does.
      for (const from of [await norm(w), await norm(w, { detail: detail({ form: "ruling" }) }), await agency(w)]) {
        refusedWith(await act(w, linkJudgment, linkArgs("requires", from, policy.id)), "detail_refused");
        assert.equal(
          (await wrote(w, linkJudgment, linkArgs("applies", from, laws[0]?.id as string))).kind,
          "court_applies",
        );
      }
      assert.equal(LINK_KINDS.length, 4);
    },

  // canon:s4bj31 — A judgment's link is refused when its source is not a judgment
  // canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
  "each refusal of a link, in order, writing nothing": async (s) => {
    const w = await world(s);
    const court = await norm(w);
    const statute = await law(w, "12", "statute");
    const other = await norm(w);
    const good = linkArgs("interprets", court, statute.id);
    refusedWith(await act(w, linkJudgment, { ...good, extra: 1 }), "arguments_malformed");
    refusedWith(await act(w, linkJudgment, { ...good, from: court.id }), "arguments_malformed");
    refusedWith(await act(w, linkJudgment, { ...good, cites: "page 2" }), "arguments_malformed");
    refusedWith(await act(w, linkJudgment, good, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, linkJudgment, good, w.ctx.assistant), "assistant_fenced");
    refusedWith(await act(w, linkJudgment, { ...good, link: "overrules" }), "link_unknown");
    refusedWith(await act(w, linkJudgment, { ...good, link: "court_interprets" }), "link_unknown");
    refusedWith(await act(w, linkJudgment, { ...good, from: { norm: "STD-2026-9999", path: null } }), "norm_unknown");
    refusedWith(await act(w, linkJudgment, { ...good, to: { norm: "STD-2026-9999", path: "12" } }), "norm_unknown");
    refusedWith(
      await act(w, linkJudgment, linkArgs("interprets", statute, statute.id, { cites: second(statute) })),
      "not_a_judgment",
    );
    refusedWith(await act(w, linkJudgment, { ...good, to: { norm: statute.id, path: null } }), "portion_required");
    refusedWith(await act(w, linkJudgment, { ...good, to: { norm: statute.id, path: "13" } }), "portion_unknown");
    refusedWith(await act(w, linkJudgment, { ...good, from: { norm: court.id, path: "41" } }), "portion_unknown");
    refusedWith(
      await act(w, linkJudgment, { ...good, cites: second(other) }),
      "relation_uncited",
      "another judgment's words",
    );
    refusedWith(
      await act(w, linkJudgment, { ...good, cites: second(statute) }),
      "relation_uncited",
      "the law's own words",
    );
    refusedWith(await act(w, linkJudgment, { ...good, reason: " " }), "text_malformed");
    const held = value(relationsAt(w.norms, w.ctx.ann, court.id, "court_link"));
    assert.deepEqual(held, [], "each refusal writes nothing");
  },

  // canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
  // canon:t24bx4 — Treatment, of a decision
  "every treatment reaches an agency's judgment; to a court's, all but the four the agency's alone receives": async (
    s,
  ) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    await portion(w, lower, "3");
    const order = await agency(w);
    await portion(w, order, "3");
    const later = await decision(w, "2012-01-01");
    const stay = { stated: false };
    for (const treatment of TREATMENTS) {
      const extra = treatment === "stayed" ? { until: stay } : {};
      const onAgency = await wrote(
        w,
        recordTreatment,
        treatArgs(treatment, order.id, later, {
          ...extra,
          ...(treatment === "modified" ? { decision: { norm: order.id, path: "3" } } : {}),
        }),
      );
      assert.deepEqual(
        [onAgency.kind, onAgency.set, onAgency.from, onAgency.to, onAgency.cites, onAgency.detail, onAgency.effective],
        [
          `court_${treatment}`,
          "court_treatment",
          { norm: later.id, path: null },
          { norm: order.id, path: treatment === "modified" ? "3" : null },
          second(later),
          treatment === "stayed" ? stay : null,
          null,
        ],
        treatment,
      );
      const onCourt = await act(
        w,
        recordTreatment,
        treatArgs(treatment, lower.id, later, {
          ...extra,
          ...(treatment === "modified" ? { decision: { norm: lower.id, path: "3" } } : {}),
        }),
      );
      if (["rehearing_granted", "modified", "annulled", "set_aside"].includes(treatment))
        refusedWith(onCourt, "relation_ends_refused", treatment);
      else assert.equal(onCourt.ok, true, treatment);
    }
  },

  // canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
  "each refusal of a treatment, in order, writing nothing": async (s) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    const later = await decision(w, "2012-01-01");
    const statute = await law(w, "12", "statute");
    const good = treatArgs("reversed", lower.id, later);
    refusedWith(await act(w, recordTreatment, { ...good, merit: "bad" }), "arguments_malformed");
    refusedWith(await act(w, recordTreatment, { ...good, decision: lower.id }), "arguments_malformed");
    refusedWith(await act(w, recordTreatment, good, w.ctx.sessionless), "not_a_member");
    refusedWith(
      await act(w, recordTreatment, {
        ...good,
        treatment: "criticised",
        decision: { norm: "STD-2026-9999", path: null },
      }),
      "treatment_unknown",
      "the treatment is asked before either end is read",
    );
    refusedWith(
      await act(w, recordTreatment, { ...good, decision: { norm: "STD-2026-9999", path: null } }),
      "norm_unknown",
    );
    refusedWith(await act(w, recordTreatment, { ...good, by: "STD-2026-9999" }), "norm_unknown");
    refusedWith(
      await act(w, recordTreatment, { ...good, decision: { norm: statute.id, path: null } }),
      "not_a_judgment",
    );
    refusedWith(await act(w, recordTreatment, { ...good, by: statute.id, cites: second(statute) }), "not_a_judgment");
    refusedWith(
      await act(w, recordTreatment, { ...good, decision: { norm: lower.id, path: "3" } }),
      "treatment_path_refused",
    );
    refusedWith(await act(w, recordTreatment, { ...good, treatment: "modified" }), "treatment_path_refused");
    const order = await agency(w);
    refusedWith(
      await act(
        w,
        recordTreatment,
        treatArgs("modified", order.id, later, { decision: { norm: order.id, path: "9" } }),
      ),
      "portion_unknown",
    );
    refusedWith(
      await act(w, recordTreatment, { ...good, treatment: "stayed", until: { event: "EVT-2026-9999" } }),
      "event_unknown",
    );
    refusedWith(
      await act(w, recordTreatment, {
        ...good,
        treatment: "stayed",
        until: { date: "2026-02-30", cites: second(later) },
      }),
      "date_malformed",
    );
    refusedWith(
      await act(w, recordTreatment, {
        ...good,
        treatment: "stayed",
        until: { date: "2026-03-01", cites: second(lower) },
      }),
      "relation_uncited",
      "a stay's end stated in the later judgment's text",
    );
    refusedWith(await act(w, recordTreatment, { ...good, treatment: "stayed", until: null }), "detail_refused");
    refusedWith(await act(w, recordTreatment, { ...good, until: { stated: false } }), "detail_refused");
    refusedWith(await act(w, recordTreatment, { ...good, by: lower.id, cites: second(lower) }), "relation_self");
    refusedWith(await act(w, recordTreatment, { ...good, cites: second(lower) }), "relation_uncited");
    refusedWith(await act(w, recordTreatment, { ...good, reason: "" }), "text_malformed");
    assert.deepEqual(
      value(relationsAt(w.norms, w.ctx.ann, lower.id, "court_treatment")),
      [],
      "each refusal writes nothing",
    );
    const stayed = await wrote(w, recordTreatment, {
      ...good,
      treatment: "stayed",
      until: { event: (await event(w, "2013-01-01")).id },
    });
    assert.equal(stayed.kind, "court_stayed");
    await wrote(w, withdrawFact, { fact: stayed.id, reason: "Recorded against the wrong decision." });
    assert.deepEqual(value(relationsAt(w.norms, w.ctx.ann, lower.id, "court_treatment")), [], "withdrawn");
  },

  // canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  "a stay proposed is held to recordTreatment's checks: its dated end outside the later judgment's text is refused when proposed and when taken up, and one within it is taken up":
    async (s) => {
      const w = await world(s);
      const lower = await decision(w, "2010-05-01");
      const later = await decision(w, "2012-03-01");
      const within = { date: "2013-01-01", cites: second(later) };
      const outside = { date: "2013-01-01", cites: page(captured(w), 0) };
      const write = (until: unknown) => ({
        kind: "court_stayed",
        from: { norm: later.id, path: null },
        to: { norm: lower.id, path: null },
        cites: second(later),
        effective: null,
        detail: until,
        reason: REASON,
        proposal: null,
      });
      let requests = 0;
      const propose = (until: unknown) => {
        requests += 1;
        const request = `work-${String(requests).padStart(32, "0")}`;
        return act(w, proposeToNorms, { request, proposal: { relation: { write: write(until), why: REASON } } });
      };
      const take = (proposal: string, declaration: unknown = null) =>
        act(w, acceptNormsProposal, { proposal, taken: { uptake: "as_proposed" }, declaration, reason: REASON });
      // Recorded directly, the passage outside the text is refused; proposed, it is refused as the proposal.
      refusedWith(
        await act(w, recordTreatment, treatArgs("stayed", lower.id, later, { until: outside })),
        "relation_uncited",
      );
      refusedWith(await propose(outside), "detail_refused", "proposed outside the later judgment's text");
      // A stay proposed within the text, taken up with an end outside it, is refused at uptake.
      const { proposal: taking } = value(await propose(within));
      refusedWith(await take(taking, { detail: outside }), "detail_refused", "taken up outside the text");
      assert.deepEqual(
        value(relationsAt(w.norms, w.ctx.ann, lower.id, "court_treatment")),
        [],
        "each refusal writes nothing",
      );
      const made = value(await take(taking)).written.made;
      const [stay] = value(relationsAt(w.norms, w.ctx.ann, lower.id, "court_treatment"));
      assert.equal(stay?.id, made);
      assert.equal(stay?.kind, "court_stayed");
      assert.deepEqual(stay?.detail, within);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a link and a treatment are refused where a document is not in use or does not hold the passage, and say a place not told":
    async (s) => {
      const w = await world(s);
      const [earlier, later] = [await norm(w), await norm(w, { citation: "Harbour Trust v. Port Ellery (No. 2)" })];
      const statute = await law(w, "12", "statute");
      const link = await citedOver(w, () => act(w, linkJudgment, linkArgs("applies", later, statute.id)));
      const treatment = await citedOver(w, () => act(w, recordTreatment, treatArgs("reversed", earlier.id, later)));
      for (const { refused, written } of [link, treatment]) {
        assert.deepEqual(refused, refusedOver(second(later)?.document ?? ""));
        assert.deepEqual(written.written.placeUndetermined, [{ ...second(later), ...UNCHECKED }]);
      }
    },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:s4bj31 — A judgment's link is refused when its source is not a judgment
  "a refusal says which of the norms named is no judgment, whether a part was named or left out, which text it is about, and what the core's own refusal tells":
    async (s) => {
      const w = await world(s);
      const lower = await decision(w, "2010-05-01");
      const later = await decision(w, "2012-01-01");
      const statute = await law(w, "12", "statute");
      const field = (code: string) => ({ name: "field", code });
      const reason = (code: string) => ({ name: "reason", code });
      const refusal = async (outcome: ReturnType<typeof act>, code: string, ...facts: readonly object[]) =>
        assert.deepEqual(await outcome, { ok: false, code, facts });

      const link = linkArgs("interprets", statute, statute.id);
      await refusal(act(w, linkJudgment, link), "not_a_judgment", field("link_source"));
      const good = treatArgs("reversed", lower.id, later);
      const onStatute = { decision: { norm: statute.id, path: null } };
      const byStatute = { by: statute.id, cites: second(statute) };
      const treat = (over: Record<string, unknown>) => act(w, recordTreatment, { ...good, ...over });
      await refusal(treat(onStatute), "not_a_judgment", field("earlier_decision"));
      await refusal(treat(byStatute), "not_a_judgment", field("later_decision"));
      const both = [field("earlier_decision"), field("later_decision")];
      await refusal(treat({ ...onStatute, ...byStatute }), "not_a_judgment", ...both);
      const asked = { decision: statute.id, path: null, date: "2020-01-01" };
      await refusal(act(w, stillStanding, asked), "not_a_judgment", field("decision"));
      await refusal(act(w, readJudgment, { norm: statute.id }), "not_a_judgment", field("decision"));
      const part = { decision: { norm: lower.id, path: "3" } };
      await refusal(treat(part), "treatment_path_refused", reason("path_given"));
      await refusal(treat({ treatment: "modified" }), "treatment_path_refused", reason("path_missing"));

      const facet = { proceeding: "x", forum: "x", kind: "x", caption: null };
      const register = (number: string, description: string, why: string) =>
        act(w, registerProceeding, { ...facet, number, description, reason: why });
      const past = (size: number, bound: number) => [
        { name: "size", value: size },
        { name: "bound", value: bound },
      ];
      await refusal(register(" ", "x", "x"), "text_malformed", field("number"));
      await refusal(register("1", "🏛".repeat(301), "x"), "text_malformed", field("description"), ...past(301, 300));
      await refusal(register("1", "x", "x".repeat(2001)), "text_malformed", field("reason"), ...past(2001, 2000));
      const long = act(w, checkCitations, { text: "x".repeat(100_001) });
      await refusal(long, "text_malformed", field("cited_text"), ...past(100_001, 100_000));

      const norms = { owner: "@civicsmith/substrate-norms" };
      await refusal(treat({ reason: "" }), "text_malformed", { ...field("reason"), ...norms });
      const own = { owner: "@civicsmith/substrate-judgments" };
      const stay = treat({ treatment: "stayed", until: null });
      await refusal(stay, "detail_refused", { ...reason("until_malformed"), ...own });
    },
});
