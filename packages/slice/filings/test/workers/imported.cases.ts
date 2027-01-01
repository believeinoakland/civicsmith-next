// Another team's finding that this team accepted: what it claims fills a blank, bears out or contradicts a sentence that
// cites it, and is disclosed with whose it is.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { actNamed, type FindingAsked } from "@civicsmith/slice-determinations";
import { disclosuresFor } from "@civicsmith/slice-filing-facts";
import {
  acceptImported,
  expungeImported,
  importedEdition,
  importedFindings,
  importedGaps,
  outcomesAccepted,
  registerWrittenOn,
} from "@civicsmith/slice-import";
import {
  bringings,
  IMPORT_ARRIVALS_PACKAGE,
  IMPORT_ITEMS,
  importFromAddress,
  startImportArrivals,
} from "@civicsmith/slice-import-arrivals";
import {
  OPERATIONS_BUNDLES,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINUTE, starter, value, type World } from "@civicsmith/world";
import { captureFamilyOf, reviewingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf, pagesOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { passage } from "@civicsmith/world/slice-content";
import { determinationsOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { CASE, caseOf, LEASED, Publisher, pack, ruledCase, TEAM } from "@civicsmith/world-imported";
import { beneathArrivalsOf, importingOf } from "@civicsmith/world-stances/reevaluating";
import { beforePreparing, briefingOf, FILINGS_PACKAGE } from "../../contract.ts";
import { awarded, carrying, codes, mark, numbered, readBy, statementsOpened, stating } from "./cited.ts";
import { acceptedOf } from "./family.ts";
import { approve, prepare, readAs } from "./saying.ts";
import { factsOf, filingsOf, opened, world } from "./world.ts";

const PAGE = { after: null, limit: 200 };
/** What fetches on its own, by which nothing is paused here. */
const actsOf = starter("slice-standing-acts", (w) => {
  const { store, ops, scheduler, items, record } = w.holds(STANDING_ACTS_PACKAGE);
  const { contribute, position, owners, activeMember } = w.authority;
  return value(
    startStandingActs({
      ...{ store, ops, scheduler, record: record(OPERATIONS_BUNDLES), items: items([...STANDING_ACTS_ITEMS]) },
      ...{ fetching: fetchingOf(w), capturing: captureFamilyOf(w).capturing, contribute, position, owners },
      ...{ custody: () => ({ administrators: [], founder: null }), activeMember },
      ...{ demandKnown: w.demandKnown, clock: w.clock },
    }),
  );
});
/** What brings a case in. */
const arrivalsOf = starter("slice-import-arrivals", (w) => {
  const { store, ops, scheduler, items } = w.holds(IMPORT_ARRIVALS_PACKAGE);
  return value(
    startImportArrivals({
      ...{ store: store as never, ops, scheduler, items: items([...IMPORT_ITEMS]) },
      ...{ fetching: fetchingOf(w), reviewing: reviewingOf(w), safety: safetyOf(w), provenance: provenanceOf(w) },
      ...{ acts: actsOf(w), ...beneathArrivalsOf(w) },
      ...{ contribute: w.authority.contribute, activeMember: w.authority.activeMember, demandKnown: w.demandKnown },
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
});
/** Another team's case, brought in from its pages and accepted whole; and its finding that the lease was approved. */
async function accepted(w: World, document = caseOf()): Promise<Extract<FindingAsked, { from: "accepted" }>> {
  const pages = pagesOf(w);
  const served = {
    set: (address: string, { type, body }: { readonly type?: string; readonly body: Uint8Array }) =>
      pages.set(address, { type: type ?? "application/octet-stream", body }),
  };
  const theirs = await Publisher.at({ pages: served, hosts: new Set() } as never);
  theirs.publish(await pack(document, theirs.key));
  const how = { edition: null, into: "beside", again: false } as const;
  await w.done("ann", importFromAddress, { address: theirs.casePage(), ...how });
  // A host is asked no faster than its pace.
  await w.pass(20 * MINUTE);
  const [brought] = (await w.done("ann", bringings, PAGE)).items;
  if (brought?.state !== "done") return assert.fail(JSON.stringify(brought));
  const at = brought.edition;
  const { seen } = await w.done("ann", importedEdition, at);
  const { items: gaps } = await w.done("ann", importedGaps, { at, finding: null, ...PAGE });
  await w.done("ann", acceptImported, {
    ...{ at, seen, findings: "all", checked: "We read the minutes.", credit: "team", reason: "It holds." },
    gaps: gaps.map(({ gap }) => ({ gaps: [gap], says: "We can do without." })),
  } as never);
  const { items } = await w.done("ann", importedFindings, { at, ...PAGE });
  const { ref } = items.find((one) => String(one.ref.finding) === LEASED) ?? assert.fail("no such finding");
  return { from: "accepted", imported: ref.imported, edition: ref.edition, finding: String(ref.finding) };
}

const LETTER = "We write about the award. {{statement}} Please answer us in writing.";
export const Cases = casesObject({
  // canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
  // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "a statement stands in a letter by another team's case file, brought in and accepted, that gives the act the same numbers":
    async (state, env) => {
      const w = world(state, env, { standsBehind: true });
      arrivalsOf(w);
      value(registerWrittenOn(beneathArrivalsOf(w).within, () => null));
      const one = await oneOfEach(w);
      const { office, rule, question, project } = one;
      await numbered(w, office, "office", "SEAT-007");
      const { event } = await awarded(w, "The quay", "2026-24", "2026-03-03");
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
      const award = { ...one, determination: await judged(w, { event, office, rule, findings }, "noncompliant") };
      await statementsOpened(w, award, award.determination);
      const action = await opened(w, office, carrying(award, "not_followed"));
      const { text } = await prepare(w, action, LETTER);
      const its = { project, event: event as Id<string>, office: office as Id<string> };
      const { named } = actNamed(determinationsOf(w), its, null, null, () => true);
      const [quay] = named.concerned;
      assert.ok(quay !== undefined);
      // The other team calls the office and the contract by names of its own.
      const theirs = {
        ...{ ...named, office: { ...named.office, name: "Clerk of the Town" } },
        concerned: [{ ...quay, name: "Quay works" }],
      };
      const stands = async () => {
        acceptedOf(w).states = outcomesAccepted(importingOf(w));
        const [placed] = (await readAs(w, text)).statements;
        return [placed?.stands, placed?.statedBy];
      };
      assert.deepEqual(await stands(), ["no_case", null]);
      const { imported, edition, finding } = await accepted(w, ruledCase(theirs));
      const of = { kind: "imported_finding", imported, edition, finding };
      const by = { team: TEAM, case: CASE, edition: 1, findings: [of], stake: "none_declared" };
      assert.deepEqual(await stands(), ["stands", { accepted: by }]);
    },
  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  // canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
  "another team's finding fills a blank, is held to as its edition states it, and is disclosed with whose it is":
    async (state, env) => {
      const w = world(state, env, { standsBehind: true });
      arrivalsOf(w);
      value(registerWrittenOn(beneathArrivalsOf(w).within, () => null));
      const its = await oneOfEach(w);
      const asked = await accepted(w);
      const act = { event: its.event, office: its.office, shownBy: [await passage(w, its.document, 1)] };
      const determination = await judged(w, { ...act, findings: [asked], rule: its.rule }, "noncompliant");
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, its.office, { rests });
      const given = await w.done("bo", beforePreparing, { action, purpose: { for: "chance_to_fix" } });
      const claim = "The lease was approved without a vote";
      assert.deepEqual(
        given.blanks.find((one) => one.name === "findings"),
        { name: "findings", value: claim, from: [asked.imported] },
      );
      assert.ok(given.points.some((one) => one.point === "finding" && one.says === claim));

      // The dates and the figures of what it rests on are its edition's.
      const said = [
        ["The lease was approved without a vote.", []],
        ["The Board approved it on March 3, 2024, for $4,200.", []],
        ["The lease was not approved without a vote.", ["sentence_contradicted"]],
      ] as const;
      const marks = said.map(([one]) => mark(one, { cites: [{ finding: asked }] }));
      const text = await stating(w, action, said.map(([one]) => one).join(" "), { marks });
      const { sentences, withheld } = await readBy(w, text);
      assert.deepEqual([sentences.map((one) => codes(one)), withheld], [said.map(([, found]) => found), false]);
      const [cite] = sentences[0]?.cites ?? [];
      assert.ok(cite !== undefined && "finding" in cite && cite.finding.from === "accepted");
      assert.equal(cite.finding.work?.accepted.credit, "team");

      const { discloses } = disclosuresFor(factsOf(w), await w.as("bo"), action, [cite.finding as never]);
      const theirs = discloses.filter((one) => one.discloses === "another_team");
      assert.deepEqual(
        theirs.map(({ work }) => [String(work?.team), String(work?.case), work?.edition]),
        [[TEAM, CASE, 1]],
      );
      assert.ok(!JSON.stringify(theirs).includes("We can do without"));
      const [filings, bo] = [filingsOf(w), await w.as("bo")];
      const brief = async () =>
        value(await briefingOf(filings, bo, "TPL-test-commitment-brief", 1, action)).blanks.find(
          (one) => one.name === "findings",
        );
      assert.deepEqual(await brief(), { name: "findings", value: claim, from: [asked.imported] });

      // What the edition claims goes with it, from the blank, the file and what a search reads.
      const filled = await prepare(w, action, "We found this: {{findings}}.");
      assert.equal(filled.blanks[0]?.value, claim);
      const file = await approve(w, filled.text);
      assert.ok(file.approval.text?.includes(claim));
      const { items } = await w.done("ann", bringings, PAGE);
      const [done] = items;
      const at = done?.state === "done" ? done.edition : assert.fail("no edition");
      const gone = await w.done("ann", expungeImported, {
        ...{ at, what: { at: "edition" }, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
      });
      assert.deepEqual(gone.copiesLeft, []);
      const now = await readAs(w, filled.text);
      assert.deepEqual(
        [now.blanks, now.approvals.map((one) => one.gone)],
        [[{ name: "findings", value: null, why: "expunged" }], ["expunged"]],
      );
      const record = w.holds(FILINGS_PACKAGE).record();
      assert.ok(!value(readBundle(record, await w.as("ann"), filled.text)).body.includes(claim));
      assert.deepEqual(await brief(), { name: "findings", value: null, why: "undetermined" });
    },
});
