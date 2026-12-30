// Members' declared ties: their narrow sight on every read, the attestation, the member's own disclosure to a project,
// and the machine's match against projects.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestTies,
  correctOffice,
  type DisclosedTie,
  declareTie,
  disclosedTies,
  discloseTie,
  expunge,
  holderAt,
  type Line,
  lineReader,
  linesOf,
  readLine,
  type TieDisclosure,
  type TieNoticed,
  tieAttestation,
  tieDisclosuresOf,
  tieMatches,
  tiesConcerning,
  tiesMark,
  tiesOf,
  withdrawLine,
} from "../../contract.ts";
import {
  act,
  actor,
  document,
  entity,
  fireOnce,
  looked,
  PROJECT_A,
  PROJECT_B,
  payment,
  refusedWith,
  world,
  wrote,
} from "./support.ts";

const tie = (entityId: string, fields: Record<string, unknown> = {}) => ({
  entity: entityId,
  kind: "holds",
  capacity: "employee",
  note: "I worked there in 2019.",
  attribution: "project",
  ...fields,
});

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

export const Cases = casesObject({
  // canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
  // canon:kp8tka — Member tie
  // canon:0acjgk — Each member declares their own ties; nobody declares another's
  "a declared tie is a line from the member's handle, sourced to their own declaration at D": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const { line } = await wrote(w, declareTie, tie(firm));
    const read = await looked<unknown, Line, string>(w, readLine, { line });
    assert.deepEqual(read.from, { member: "ann" });
    assert.deepEqual(read.basis, { testimony: { author: "ann", statement: "I worked there in 2019." } });
    assert.deepEqual(read.assertion, { scale: "testimony", letter: "D", author: "ann" });
    assert.equal(read.attribution, "project");
    assert.equal(read.ends, null);
    refusedWith(await act(w, declareTie, tie(firm, { kind: "part_of", capacity: null })), "vocabulary_unknown");
    refusedWith(await act(w, declareTie, tie(firm, { capacity: null })), "vocabulary_unknown");
    refusedWith(await act(w, declareTie, tie(firm, { attribution: "loud" })), "vocabulary_unknown");
    refusedWith(await act(w, declareTie, tie(firm, { note: " " })), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(await act(w, declareTie, tie(firm, { note: "https://db.example.com/?q=jane doe" })), "text_malformed");
    refusedWith(await act(w, declareTie, tie("ENT-2026-9999")), "entity_refused");
    refusedWith(await act(w, declareTie, tie(firm, { member: "bo" })), "arguments_malformed", "no field names another");
    refusedWith(await act(w, declareTie, tie(firm), w.ctx.sessionless), "not_a_member");
  },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  // canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
  "a tie is seen by its member and administrators alone; to anyone else, the assistant included, as if none were held":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Town Clerk");
      const { line } = await wrote(w, declareTie, tie(office));
      assert.equal((await looked<unknown, readonly Line[], string>(w, tiesOf, { member: null })).length, 1);
      assert.equal(
        (await looked<unknown, readonly Line[], string>(w, tiesOf, { member: "ann" }, w.ctx.admin)).length,
        1,
      );
      assert.deepEqual(await looked(w, tiesOf, { member: "ann" }, w.ctx.bo), []);
      assert.deepEqual(await looked(w, tiesOf, { member: null }, w.ctx.assistant), [], "the assistant acting for Ann");
      refusedWith(await act(w, readLine, { line }, w.ctx.bo), "line_unknown");
      refusedWith(await act(w, readLine, { line }, w.ctx.assistant), "line_unknown");
      const lines = await looked<unknown, Page<Line>, string>(
        w,
        linesOf,
        { entity: office, kinds: null, direction: "both", withdrawn: true, after: null, limit: 10 },
        w.ctx.admin,
      );
      assert.equal(lines.items.length, 0, "linesOf never answers a tie, even to an administrator");
      const holder = await looked<unknown, { holder: string | null; lines?: readonly string[] }, string>(
        w,
        holderAt,
        { office, at: "2020-01-01" },
        w.ctx.ann,
      );
      assert.deepEqual(holder.lines, []);
      assert.equal(lineReader(w.organisations)(w.ctx.ann, line as never), false);
      assert.deepEqual(tiesConcerning(w.organisations, w.ctx.bo, actor("ann"), [office]), []);
      assert.equal(tiesConcerning(w.organisations, w.ctx.ann, actor("ann"), [office]).length, 1);
      // Read for Ann while she is away, as she would read it; a member with no session who is not away reads none.
      assert.equal(tiesConcerning(w.organisations, w.ctx.away, actor("ann"), [office]).length, 1);
      assert.deepEqual(tiesConcerning(w.organisations, w.ctx.away, actor("bo"), [office]), []);
      assert.deepEqual(tiesConcerning(w.organisations, w.ctx.sessionless, actor("ann"), [office]), []);
    },

  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "a tie declared to an office that was corrected since is one to the office it really is, and to no other": async (
    s,
  ) => {
    const w = await world(s);
    const [clerk, right, other] = [
      await entity(w, "office", "Town Clerk"),
      await entity(w, "office", "City Clerk"),
      await entity(w, "office", "Harbor Office"),
    ];
    const { line } = await wrote(w, declareTie, tie(clerk));
    const told = (office: typeof clerk) =>
      tiesConcerning(w.organisations, w.ctx.ann, actor("ann"), [office]).map(({ id }) => id);
    assert.deepEqual([told(clerk), told(right)], [[line], []]);
    await wrote(w, correctOffice, { office: clerk, to: right }, w.ctx.admin);
    assert.deepEqual([told(clerk), told(right), told(other)], [[line], [line], []]);
    w.projects.set(PROJECT_A, { entities: [right], moneyFacts: [], published: false });
    assert.equal(
      (await wrote(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "project" })).project,
      PROJECT_A,
    );
  },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "a member's ties are read for an administrator who is away, as they would read them": async (s) => {
    const w = await world(s);
    const office = await entity(w, "office", "Town Clerk");
    await wrote(w, declareTie, tie(office));
    assert.equal(tiesConcerning(w.organisations, w.ctx.admin, actor("ann"), [office]).length, 1);
    assert.equal(tiesConcerning(w.organisations, w.ctx.adminAway, actor("ann"), [office]).length, 1);
  },

  "a tie is withdrawn by its member or an administrator, never by another member": async (s) => {
    const w = await world(s);
    const office = await entity(w, "office", "Town Clerk");
    const { line } = await wrote(w, declareTie, tie(office));
    refusedWith(await act(w, withdrawLine, { line, reason: "Not mine." }, w.ctx.bo), "line_unknown");
    await wrote(w, withdrawLine, { line, reason: "Ended." }, w.ctx.admin);
    const [held] = await looked<unknown, readonly Line[], string>(w, tiesOf, { member: null });
    assert.equal(held?.withdrawn?.by, "ada");
    assert.deepEqual(
      tiesConcerning(w.organisations, w.ctx.ann, actor("ann"), [office]),
      [],
      "a withdrawn tie is not disclosed",
    );
  },

  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  "an attestation is held for the work and answers the member's declared ties to the entities it names": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const other = await entity(w, "institution", "Other Co");
    await wrote(w, declareTie, tie(firm));
    const made = await wrote(w, attestTies, { work: "WP-2026-0001", entities: [firm, other] });
    assert.deepEqual(made.attestation.entities, [firm, other]);
    assert.equal(made.ties.length, 1);
    const held = tieAttestation(w.organisations, w.ctx.admin, "WP-2026-0001" as never, actor("ann"));
    assert.deepEqual(held, made.attestation);
    assert.equal(tieAttestation(w.organisations, w.ctx.admin, "WP-2026-0002" as never, actor("ann")), null);
    assert.equal(tieAttestation(w.organisations, w.ctx.assistant, "WP-2026-0001" as never, actor("ann")), null);
    const unheld = await act(w, attestTies, { work: "WP-2026-0001", entities: [firm, "ENT-2026-9999"] });
    refusedWith(unheld, "entity_refused");
    assert.deepEqual("items" in unheld ? unheld.items : null, ["ENT-2026-9999"], "which of them it is");
    refusedWith(await act(w, attestTies, { work: "WP-2026-0001", entities: [] }, w.ctx.sessionless), "not_a_member");
  },

  // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  "a member discloses their own standing tie to a project concerning the entity, before it publishes, at their chosen attribution":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const firm = await entity(w, "institution", "Paving Co");
      const town = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Vendor Co");
      const fact = await payment(w, doc, town, vendor);
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [fact], published: false });
      w.projects.set(PROJECT_B, { entities: [], moneyFacts: [], published: false });
      const { line } = await wrote(w, declareTie, tie(firm));
      const { line: toVendor } = await wrote(w, declareTie, tie(vendor));
      const { line: unrelated } = await wrote(w, declareTie, tie(town));
      const { line: bosTie } = await wrote(w, declareTie, tie(firm), w.ctx.bo);
      const ask = (fields: Record<string, unknown>) => ({
        tie: line,
        project: PROJECT_A,
        attribution: "project",
        ...fields,
      });
      refusedWith(await act(w, discloseTie, ask({ tie: "LIN-2026-none" })), "line_unknown");
      refusedWith(await act(w, discloseTie, ask({ tie: bosTie })), "line_unknown", "another's tie is not seen");
      refusedWith(
        await act(w, discloseTie, ask({ tie: line }), w.ctx.admin),
        "not_own_tie",
        "an administrator discloses none",
      );
      refusedWith(await act(w, discloseTie, ask({ project: PROJECT_B })), "project_unknown", "not joined");
      refusedWith(await act(w, discloseTie, ask({ tie: unrelated })), "project_not_concerned");
      refusedWith(await act(w, discloseTie, ask({ attribution: "loud" })), "vocabulary_unknown");
      refusedWith(await act(w, discloseTie, ask({ attribution: "cover" })), "cover_absent");
      refusedWith(await act(w, discloseTie, ask({}), w.ctx.sessionless), "not_a_member");
      const made = await wrote(w, discloseTie, ask({}));
      assert.deepEqual([made.tie, made.project, made.attribution, made.by], [line, PROJECT_A, "project", "ann"]);
      refusedWith(await act(w, discloseTie, ask({})), "tie_disclosed");
      w.covers.set("ann", "Harbor Watcher");
      await wrote(w, discloseTie, ask({ tie: toVendor, attribution: "cover" }));
      const shown = await looked<unknown, readonly DisclosedTie[], string>(w, disclosedTies, { project: PROJECT_A });
      assert.deepEqual(
        shown.map((one) => one.shownAs),
        [{ project: true }, { cover: "Harbor Watcher" }],
      );
      assert.ok(shown.every((one) => !("basis" in one)));
      assert.deepEqual(
        shown.map((one) => one.tie),
        [null, null],
        "the tie's id, the same in every project, is shown only beside the member's handle",
      );
      assert.deepEqual(await looked(w, disclosedTies, { project: PROJECT_A }, w.ctx.bo), [], "not joined");
      assert.deepEqual(
        await looked(w, disclosedTies, { project: PROJECT_A }, w.ctx.invited),
        [],
        "a skeleton is not joined",
      );
      assert.deepEqual(await looked(w, disclosedTies, { project: PROJECT_A }, w.ctx.assistant), []);
      assert.equal(
        (await looked<unknown, readonly DisclosedTie[], string>(w, disclosedTies, { project: PROJECT_A }, w.ctx.admin))
          .length,
        2,
      );
      const joined = w.positions.get(`ann ${PROJECT_A}`);
      w.positions.set(`ann ${PROJECT_A}`, "uninvited");
      assert.deepEqual(
        await looked(w, disclosedTies, { project: PROJECT_A }),
        [],
        "seeing a project is not joining it",
      );
      w.positions.set(`ann ${PROJECT_A}`, joined ?? null);
      const own = await looked<unknown, readonly TieDisclosure[], string>(w, tieDisclosuresOf, { member: null });
      assert.equal(own.length, 2);
      assert.deepEqual(await looked(w, tieDisclosuresOf, { member: "ann" }, w.ctx.bo), []);
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: true });
      const { line: later } = await wrote(w, declareTie, tie(firm, { kind: "belongs_to", capacity: null }));
      refusedWith(await act(w, discloseTie, ask({ tie: later })), "project_published");
      await wrote(w, withdrawLine, { line: later, reason: "Ended." });
      refusedWith(await act(w, discloseTie, ask({ tie: later })), "line_withdrawn");
    },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "until the reader of positions is registered, only administrators read the ties disclosed to a project": async (
    s,
  ) => {
    const w = await world(s, { positionReader: false });
    const firm = await entity(w, "institution", "Acme Paving");
    w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: false });
    const { line } = await wrote(w, declareTie, tie(firm));
    await wrote(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "project" });
    assert.deepEqual(await looked(w, disclosedTies, { project: PROJECT_A }), []);
    const shown = await looked(w, disclosedTies, { project: PROJECT_A }, w.ctx.admin);
    assert.deepEqual(
      shown.map((one) => one.entity),
      [firm],
    );
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "a declared tie is a line, so one naming a hypothesis is refused, and every one until the test is registered": async (
    s,
  ) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    w.hypotheses.add("HYP-2026-0004");
    refusedWith(await act(w, declareTie, tie(firm, { note: "HYP-2026-0004" })), "hypothesis_cited");
    const unread = await world(s, { hypothesisTest: false });
    const other = await entity(unread, "institution", "Paving Co");
    refusedWith(await act(unread, declareTie, tie(other)), "hypotheses_unreadable");
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
  "the match works within its budget at each firing and resumes where it stopped, removing nothing early": async (
    s,
  ) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    for (const project of [PROJECT_A, PROJECT_B])
      w.projects.set(project, { entities: [firm], moneyFacts: [], published: false });
    await wrote(w, declareTie, tie(firm));
    const held = async () =>
      (
        await looked<unknown, Page<TieNoticed>, string>(
          w,
          tieMatches,
          { member: "ann", after: null, limit: 10 },
          w.ctx.admin,
        )
      ).items
        .map((one) => one.project)
        .sort();
    // Each project's unit spends more than the budget, so a firing stops after one.
    w.hooks.concerns = () => w.clock.advance(1500);
    await fireOnce(w);
    assert.deepEqual(await held(), [PROJECT_A], "one project's unit, then the budget was spent");
    w.clock.advance(1000);
    await fireOnce(w);
    assert.deepEqual(await held(), [PROJECT_A, PROJECT_B], "resumed at the next firing");
    const PROJECT_C = "PRJ-2026-0003";
    w.projects.delete(PROJECT_A);
    w.projects.set(PROJECT_C, { entities: [firm], moneyFacts: [], published: false });
    await wrote(w, declareTie, tie(await entity(w, "body", "Town of Harbor")));
    await fireOnce(w);
    assert.deepEqual(await held(), [PROJECT_A, PROJECT_B], "nothing removed before its pass ends");
    w.clock.advance(1000);
    await fireOnce(w);
    assert.deepEqual(await held(), [PROJECT_B, PROJECT_C], "removed as the pass ends");
  },

  "until the project reader is registered no tie is disclosed or matched": async (s) => {
    const w = await world(s, { projectReader: false });
    const firm = await entity(w, "institution", "Paving Co");
    const { line } = await wrote(w, declareTie, tie(firm));
    refusedWith(
      await act(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "team" }),
      "projects_unreadable",
    );
    refusedWith(await act(w, tieMatches, { member: null, after: null, limit: 10 }), "projects_unreadable");
  },

  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
  "the machine matches standing ties against projects' entities and vendors, seen by the member and administrators alone":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const firm = await entity(w, "institution", "Paving Co");
      const town = await entity(w, "body", "Town of Harbor");
      const fact = await payment(w, doc, town, firm);
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [fact], published: false });
      w.projects.set(PROJECT_B, { entities: [town], moneyFacts: [], published: false });
      const { line } = await wrote(w, declareTie, tie(firm));
      await fireOnce(w);
      const page = await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, {
        member: null,
        after: null,
        limit: 10,
      });
      assert.deepEqual(
        page.items.map((one) => one.through),
        [{ subject: true }, { vendor: fact }],
      );
      assert.ok(page.items.every((one) => one.tie === line && one.member === "ann" && one.entity === firm));
      assert.match(page.items[0]?.denominator ?? "", /ties=1;entities=1;money_facts=1/);
      const first = await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, {
        member: null,
        after: null,
        limit: 1,
      });
      assert.equal(first.items.length, 1);
      const second = await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, {
        member: null,
        after: first.next,
        limit: 1,
      });
      assert.deepEqual(
        second.items.map((one) => one.through),
        [{ vendor: fact }],
      );
      assert.deepEqual(
        (
          await looked<unknown, Page<TieNoticed>, string>(
            w,
            tieMatches,
            { member: "ann", after: null, limit: 10 },
            w.ctx.bo,
          )
        ).items,
        [],
      );
      assert.deepEqual(
        (
          await looked<unknown, Page<TieNoticed>, string>(
            w,
            tieMatches,
            { member: null, after: null, limit: 10 },
            w.ctx.assistant,
          )
        ).items,
        [],
      );
      assert.equal(
        (
          await looked<unknown, Page<TieNoticed>, string>(
            w,
            tieMatches,
            { member: "ann", after: null, limit: 10 },
            w.ctx.admin,
          )
        ).items.length,
        2,
      );
      await fireOnce(w);
      assert.equal(
        (await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, { member: null, after: null, limit: 10 })).items
          .length,
        2,
        "idempotent",
      );
      await wrote(w, withdrawLine, { line, reason: "Ended." });
      await fireOnce(w);
      assert.deepEqual(
        (await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, { member: null, after: null, limit: 10 }))
          .items,
        [],
      );
      refusedWith(await act(w, tieMatches, { member: null, after: "x", limit: 10 }), "position_malformed");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position among what was noticed, and the denominator, tell nothing of a match or a fact the member may not see":
    async (s) => {
      const w = await world(s);
      const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
      const paid = await payment(w, document(w), town, firm);
      const withheld = await payment(w, document(w, PROJECT_B), town, firm, w.ctx.admin);
      const again = await payment(w, document(w), town, firm);
      w.projects.set(PROJECT_A, { entities: [], moneyFacts: [paid, withheld, again], published: false });
      await wrote(w, declareTie, tie(firm));
      await fireOnce(w);
      const page = (after: string | null, ctx = w.ctx.ann) =>
        looked<unknown, Page<TieNoticed>, string>(w, tieMatches, { member: "ann", after, limit: 1 }, ctx);
      const first = await page(null);
      const second = await page(first.next);
      const hidden = await page((await page(null, w.ctx.admin)).next, w.ctx.admin);
      assert.deepEqual(
        [first, second, hidden].map((one) => [one.items[0]?.through, one.items[0]?.denominator]),
        [
          [{ vendor: paid }, "ties=1;entities=0;money_facts=2"],
          [{ vendor: again }, "ties=1;entities=0;money_facts=2"],
          [{ vendor: withheld }, "ties=1;entities=0;money_facts=3"],
        ],
      );
      assert.equal(second.next, null);
      const [told] = first.items;
      assert.deepEqual(JSON.parse(String(first.next)), {
        tie: told?.tie,
        project: PROJECT_A,
        through: JSON.stringify(told?.through),
      });
      for (const [after, ctx] of [
        [hidden.next, w.ctx.ann],
        ["1", w.ctx.ann],
        [first.next, w.ctx.bo],
      ] as const)
        refusedWith(await act(w, tieMatches, { member: "ann", after, limit: 1 }, ctx), "position_malformed");
    },

  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
  "a match of a tie since withdrawn is not answered, though no pass has run since": async (s) => {
    const w = await world(s);
    const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
    w.projects.set(PROJECT_A, { entities: [town, firm], moneyFacts: [], published: false });
    const { line } = await wrote(w, declareTie, tie(firm));
    await wrote(w, declareTie, tie(town));
    await fireOnce(w);
    const page = (after: string | null) =>
      looked<unknown, Page<TieNoticed>, string>(w, tieMatches, { member: null, after, limit: 1 });
    const first = await page(null);
    assert.deepEqual([first.items[0]?.entity, first.items[0]?.denominator], [firm, "ties=2;entities=2;money_facts=0"]);
    await wrote(w, withdrawLine, { line, reason: "Ended." });
    const left = await page(null);
    assert.deepEqual(
      left.items.map((one) => [one.entity, one.denominator]),
      [[town, "ties=1;entities=2;money_facts=0"]],
    );
    assert.equal(left.next, null);
    refusedWith(
      await act(w, tieMatches, { member: null, after: first.next, limit: 1 }),
      "position_malformed",
      "as once the pass has removed it",
    );
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "expunging a tie expunges its disclosures and what the machine noticed of it": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: false });
    const { line } = await wrote(w, declareTie, tie(firm));
    await wrote(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "name" });
    const [shown] = await looked<unknown, readonly DisclosedTie[], string>(w, disclosedTies, { project: PROJECT_A });
    assert.deepEqual(shown?.shownAs, { member: "ann" });
    assert.equal(shown?.tie, line, "by name, the tie's own id");
    await fireOnce(w);
    await wrote(w, expunge, { item: { line }, ground: { ground: "confidential" } });
    refusedWith(await act(w, readLine, { line }), "line_unknown");
    assert.deepEqual(await looked(w, disclosedTies, { project: PROJECT_A }), []);
    assert.deepEqual(
      (await looked<unknown, Page<TieNoticed>, string>(w, tieMatches, { member: null, after: null, limit: 10 })).items,
      [],
    );
  },

  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  // canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
  // canon:m3nb22 — A count is a disclosure
  "an item tells a member and administrators of the ties that meet a project's entity, resting on what the reader may see":
    async (s) => {
      const w = await world(s);
      const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
      const paid = await payment(w, document(w), town, firm);
      const withheld = await payment(w, document(w, PROJECT_B), town, firm, w.ctx.admin);
      w.projects.set(PROJECT_A, { entities: [], moneyFacts: [withheld, paid], published: false });
      const { line: first } = await wrote(w, declareTie, tie(firm));
      const { line: second } = await wrote(w, declareTie, tie(firm, { kind: "belongs_to", capacity: null }));
      await fireOnce(w);
      const read = async (ctx = w.ctx.ann) => {
        const reading = await w.items(ctx);
        return reading.answered ? reading.items : assert.fail("the items are not read");
      };
      const [item, ...others] = await read();
      assert.ok(item !== undefined && others.length === 0, "one for the project and the entity");
      assert.deepEqual(item.subject, { kind: "entity", id: firm, title: "Paving Co" });
      assert.deepEqual(item.case, { kind: "project", id: PROJECT_A });
      assert.deepEqual(item.addressed, [{ to: "member", member: "ann" }, { to: "administrators" }]);
      assert.deepEqual([item.kind.class, item.kind.setAside, item.kind.machineWork], ["noticed", false, true]);
      const none = { educated_at: 0, credentialed_by: 0, owns_interest_in: 0, related_to: 0, associate_of: 0 };
      const ofKinds = { holds: 1, belongs_to: 1, acts_for: 0, ...none };
      const values = { member: "ann", entity: "Paving Co", ...ofKinds, ties: 2, told: 0 };
      assert.deepEqual(item.detail, { code: "tie_and_project", values });
      const rests = (facts: readonly string[]) => [
        ...[first, second].map((id) => ({ kind: "line", id })),
        { kind: "member", id: "ann" },
        { kind: "project", id: PROJECT_A },
        ...facts.map((id) => ({ kind: "money_fact", id })),
      ];
      const how = (seen: number) => ({
        code: "matched_vendor",
        values: { paid: seen, ties: 2, entities: 0, facts: seen },
      });
      assert.deepEqual(item.basis, { rests: rests([paid]), derivation: { shown: true, how: how(1) } });
      const [whole] = await read(w.ctx.admin);
      assert.deepEqual(whole?.basis, { rests: rests([withheld, paid]), derivation: { shown: true, how: how(2) } });
      assert.equal(whole?.id, item.id);
      assert.equal(whole?.door, null, "only its member tells a project of a tie");
      assert.ok(!JSON.stringify([item.id, whole?.id]).includes(first));
      for (const ctx of [w.ctx.bo, w.ctx.assistant, w.ctx.sessionless, w.ctx.scheduler])
        assert.deepEqual(await read(ctx), []);
      const door = async () => {
        const [one] = await read();
        return Array.isArray(one?.door) ? one.door.map(({ op, on }) => [op.name, on?.id]) : null;
      };
      assert.deepEqual(await door(), [
        ["disclose_tie", first],
        ["disclose_tie", second],
      ]);
      await wrote(w, discloseTie, { tie: first, project: PROJECT_A, attribution: "team" });
      assert.deepEqual(await door(), [["disclose_tie", second]]);
      assert.equal((await read())[0]?.detail.values.told, 1);
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: true });
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.equal(await door(), null, "a project that has published is told by the case");
      assert.equal((await read())[0]?.basis.derivation?.shown, true);
    },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "an item's key stays while a tie of the member's to the entity is held, a match that comes back told under it, and goes with the last expunged":
    async (s) => {
      const w = await world(s);
      const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
      const concerned = { entities: [firm, town], moneyFacts: [], published: false };
      w.projects.set(PROJECT_A, concerned);
      const keys = async (after: string | null = null, limit = 50) => {
        const reading = await w.items(w.ctx.ann, after, limit);
        return reading.answered
          ? { ids: reading.items.map(({ id }) => id), next: reading.next }
          : assert.fail("not read");
      };
      const passed = async () => {
        w.clock.advance(3_600_000);
        await fireOnce(w);
      };
      const { line } = await wrote(w, declareTie, tie(firm));
      await passed();
      const [key] = (await keys()).ids;
      assert.ok(key !== undefined);
      await wrote(w, withdrawLine, { line, reason: "Ended." });
      assert.deepEqual((await keys()).ids, [], "a tie withdrawn raises none");
      await passed();
      const { line: again } = await wrote(w, declareTie, tie(firm));
      await wrote(w, declareTie, tie(town));
      await passed();
      const both = await keys();
      assert.ok(both.ids.length === 2 && both.ids.includes(key));
      const begun = await keys(null, 1);
      assert.deepEqual([...begun.ids, ...(await keys(begun.next, 1)).ids], both.ids);
      const gone = async (one: string) =>
        wrote(w, expunge, { item: { line: one }, ground: { ground: "unlawful_to_hold" } });
      await gone(again);
      await wrote(w, declareTie, tie(firm));
      await passed();
      assert.ok((await keys()).ids.includes(key), "one withdrawn is held still");
      for (const { id, to } of await looked<unknown, readonly Line[], string>(w, tiesOf, { member: null }))
        if (to.entity === firm) await gone(id);
      await wrote(w, declareTie, tie(firm));
      await passed();
      const { ids } = await keys();
      assert.ok(ids.length === 2 && !ids.includes(key));
    },

  "until the project reader is registered the items about ties are refused, and never said to be none": async (s) => {
    const w = await world(s, { projectReader: false });
    const reading = await w.items(w.ctx.ann);
    assert.deepEqual(reading.answered ? null : reading.failure, "projects_unreadable");
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "a project's mark moves as a tie is disclosed to it, and one disclosed is withdrawn or expunged, and is never one it was before":
    async (s) => {
      const w = await world(s);
      const firm = await entity(w, "institution", "Paving Co");
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: false });
      const marks = [tiesMark(w.organisations, PROJECT_A)];
      const other = tiesMark(w.organisations, PROJECT_B);
      const moved = () => {
        const mark = tiesMark(w.organisations, PROJECT_A);
        const isNew = !marks.includes(mark);
        marks.push(mark);
        return isNew;
      };
      const ground = { ground: "unlawful_to_hold" };
      const { line } = await wrote(w, declareTie, tie(firm));
      const { line: kept } = await wrote(w, declareTie, tie(firm, { kind: "belongs_to", capacity: null }));
      assert.ok(!moved(), "a tie declared is disclosed to nobody");
      await wrote(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "project" });
      assert.ok(moved());
      await wrote(w, withdrawLine, { line: kept, reason: "Ended." });
      await wrote(w, expunge, { item: { line: kept }, ground });
      assert.ok(!moved(), "nor is one kept to oneself, whatever becomes of it");
      await wrote(w, withdrawLine, { line, reason: "Ended." });
      assert.ok(moved());
      // Nothing disclosed is held any more, as at first, and the mark is another all the same.
      await wrote(w, expunge, { item: { line }, ground });
      assert.ok(moved());
      assert.equal(tiesMark(w.organisations, PROJECT_B), other);
    },
});
