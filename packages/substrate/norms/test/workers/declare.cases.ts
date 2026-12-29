// Declaring a norm: what it holds and every read carries, the profiles' source and the instrument's key, the three held
// states, supersession, a restricted policy, the layer's judgment of its detail, the record's checks on its bundle,
// and each refusal.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { focusOf, promote, readBundle, readFile, widenRestriction } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareNorm, normChangesSeen, normOf, normsChangedAfter } from "../../contract.ts";
import {
  act,
  actor,
  captured,
  declaration,
  entity,
  event,
  inquiry,
  jurisdiction,
  norm,
  on,
  PROJECT_A,
  PROJECT_B,
  page,
  pkg,
  portEllery,
  readOf,
  refusedTelling,
  refusedWith,
  toldPart,
  UNSTATED,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:81e72d — A declaration names a citation, a kind and an issuer, each required
  // canon:rf0twj — Every read of a norm carries who declared it and when
  // canon:9wvs0a — A norm's citation is matched against the sources of norms in the team's active profiles
  // canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
  "a member declares a norm from its captured text; every read carries the declaration, its source and its key": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await wrote(w, declareNorm, declaration(whole(doc)));
    assert.match(n.id, /^STD-2026-[a-z0-9]{16}$/);
    assert.equal(n.kind, "ordinance");
    assert.equal(n.citation, "P.E.B.L. § 12");
    assert.deepEqual(n.issuer, { name: "Port Ellery Selectboard" });
    assert.deepEqual(n.source, {
      matched: true,
      source: "Port Ellery Bylaws",
      issuer: "Port Ellery Selectboard",
      level: "city",
      differs: [],
    });
    assert.ok("key" in n.instrument && n.instrument.key.startsWith("/eli/"));
    assert.deepEqual(n.held, { state: "text", text: [whole(doc)] });
    assert.equal(n.declaredBy, "ann");
    assert.equal(n.reason, "The selectboard governs the harbour under it.");
    assert.equal(n.supersedes, null);
    assert.equal(n.supersededBy, null);
    assert.equal(n.notPublic, null);
    assert.deepEqual(n.passages, [
      { passage: whole(doc), standing: "captured", newerCapture: "unread", newerCaptureHolds: null },
    ]);
    const read = await readOf(w, n.id, w.ctx.bo);
    assert.equal(read.norm.at, n.at);
    assert.equal(read.norm.declaredBy, "ann");
  },

  // canon:wxcd3j — A declared kind or issuer that differs from the matched source's is kept as declared, with the difference stated
  "a declared kind or issuer that differs from the matched source's is kept as declared, the difference named": async (
    s,
  ) => {
    const w = await world(s);
    const n = await norm(w, { kind: "statute", issuer: { name: "Harbour Master" } });
    assert.equal(n.kind, "statute");
    assert.deepEqual(n.issuer, { name: "Harbour Master" });
    assert.deepEqual(n.source.matched && n.source.differs, ["kind", "issuer"]);
  },

  // canon:aw6adz — With no match the source is undetermined with the reason, and the norm is still held
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "a citation no source matches is still held, its source and key undetermined with why": async (s) => {
    const w = await world(s);
    const n = await norm(w, { citation: "Harbour notice of 3 March" });
    assert.deepEqual(n.source, { matched: false, why: "no_source_matches" });
    assert.deepEqual(n.instrument, { undetermined: "citation_unmatched" });
  },

  "with no profile active the source is undetermined, never a default": async (s) => {
    const w = await world(s);
    const combined = jurisdiction();
    w.setJurisdiction(combined);
    const n = await norm(w);
    assert.deepEqual(n.source, { matched: false, why: "no_profile_active" });
    w.setJurisdiction(jurisdiction(portEllery()));
  },

  // canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
  "an issuer may be a registered body; an unknown entity, or one that cannot issue, is refused": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const n = await wrote(w, declareNorm, declaration(whole(doc), { issuer: { entity: board } }));
    assert.deepEqual(n.issuer, { entity: board });
    const parcel = await entity(w, "parcel", "Lot 4");
    refusedWith(await act(w, declareNorm, declaration(whole(doc), { issuer: { entity: parcel } })), "entity_unknown");
    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { issuer: { entity: "ENT-2026-9999" } })),
      "entity_unknown",
    );
  },

  // canon:4jshcw — A norm is held in one of three states: its text held, cited, or not found
  // canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
  "a norm the team knows of is entered cited, with the passage that cites it; one looked for, not found, with the search":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: page(doc, 2) } }));
      assert.deepEqual(cited.held, { state: "cited", citedBy: page(doc, 2) });
      assert.deepEqual(cited.passages, []);
      const search = {
        places: ["the clerk's website", "https://clerk.example.gov/", "(https://law.example.gov/)", page(doc, 0)],
        request: "PRR-14",
        answer: page(doc, 1),
      };
      const absent = await wrote(w, declareNorm, declaration([], { held: { state: "not_found", search } }));
      assert.deepEqual(absent.held, { state: "not_found", search });
    },

  "a held state and what it rests on that disagree are refused held_malformed": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const malformed = [
      { state: "text", text: [] },
      { state: "text", text: Array.from({ length: 51 }, (_, i) => page(doc, i)) },
      { state: "cited", citedBy: page(doc, 0), text: [whole(doc)] },
      { state: "cited" },
      { state: "not_found", search: { places: [], request: null, answer: null } },
      { state: "not_found", text: [whole(doc)], search: { places: ["x"], request: null, answer: null } },
    ];
    for (const held of malformed)
      refusedWith(
        await act(w, declareNorm, declaration([], { held })),
        "held_malformed",
        JSON.stringify(held).slice(0, 60),
      );
  },

  // canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
  // canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
  // canon:tzbdcr — What a copy says of itself is held apart from what the member declares of it, and a difference is stated, never resolved
  "the copy, the period and the version's basis are held as declared": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const enacted = await event(w, "2024-01-01");
    const copy = {
      declared: "codifier",
      saysOfItself: [page(doc, 0)],
      currentThrough: { date: "2026-06-30", cites: page(doc, 0) },
    };
    const period = { start: { stated: true, event: enacted.id }, end: on("2030-12-31", page(doc, 1)) };
    const n = await wrote(
      w,
      declareNorm,
      declaration(whole(doc), { copy, period, basis: { enactment: { event: enacted.id } } }),
    );
    assert.deepEqual(n.copy, copy);
    assert.deepEqual(n.period, period);
    assert.deepEqual(n.basis, { enactment: { event: enacted.id } });
  },

  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:w039b7 — A norm is superseded by at most one norm
  // canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
  "a correction is a new norm superseding the old, both naming the link; a second successor is refused": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: page(doc, 0) } }));
    const found = await norm(w, { supersedes: cited.id }, doc);
    assert.equal(found.supersedes, cited.id);
    const old = await readOf(w, cited.id);
    assert.equal(old.norm.supersededBy, found.id);
    refusedWith(await act(w, declareNorm, declaration(whole(doc), { supersedes: cited.id })), "supersession_refused");
    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { supersedes: "STD-2026-9999" })),
      "supersession_refused",
    );
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    refusedWith(await act(w, declareNorm, declaration(whole(doc), { supersedes: policy.id })), "supersession_refused");
  },

  // canon:mfmh17 — Declaring a norm, and entering one cited or not found
  "a member says whether a norm corrects one whose text is kept inside the team, and says it of no other": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const standard = (over: object) => ({ kind: "standard", detail: { access: "reading_room" }, ...over });
    const [kept, free, cited, policy] = [
      await norm(w, standard({}), doc),
      await norm(w, standard({ detail: { access: "free" } }), doc),
      await norm(w, standard({ held: { state: "cited", citedBy: page(doc, 0) } }), doc),
      await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, doc),
    ];
    const cases: [Record<string, unknown>, string][] = [
      [standard({ supersedes: kept.id }), "correction_refused"],
      [standard({ supersedes: kept.id, corrects: null }), "correction_refused"],
      [standard({ supersedes: kept.id, corrects: "yes" }), "arguments_malformed"],
      [standard({ supersedes: free.id, corrects: true }), "correction_refused"],
      [standard({ supersedes: cited.id, corrects: false }), "correction_refused"],
      [standard({ supersedes: null, corrects: true }), "correction_refused"],
      // One the member may not see is refused as one nobody holds.
      [{ kind: "policy", supersedes: policy.id, corrects: true }, "supersession_refused"],
      [{ kind: "policy", supersedes: "STD-2026-9999", corrects: true }, "supersession_refused"],
    ];
    for (const [over, code] of cases)
      refusedWith(
        await act(w, declareNorm, declaration(whole(doc), over), w.ctx.bo),
        code,
        JSON.stringify(over).slice(0, 80),
      );
    const later = await norm(w, standard({ supersedes: kept.id, corrects: false }), doc);
    const right = await norm(w, standard({ supersedes: later.id, corrects: true }), doc);
    assert.deepEqual([kept.corrects, later.corrects, right.corrects], [null, false, true]);
    const file = value(readFile(w.start.record, w.ctx.ann, right.id as Id<string>, "norm.json"));
    assert.equal(JSON.parse(file.text).corrects, true);
  },

  // canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  "the norm is a bundle of its own type in the record, and a revision of it is refused at the gate": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    const view = value(readBundle(w.start.record, w.ctx.ann, n.id as Id<string>));
    assert.equal(view.type, "norm");
    const held = value(readFile(w.start.record, w.ctx.ann, n.id as Id<string>, "norm.json"));
    assert.equal(JSON.parse(held.text).citation, "P.E.B.L. § 12");
    const document = value(readFile(w.start.record, w.ctx.ann, n.id as Id<string>, "bundle.md")).text;
    const revised = transact(
      w.start.store,
      { producedBy: { component: pkg("substrate-norms"), version: "0.1.0" }, actor: actor("ann") },
      (tx) =>
        promote(w.start.record, tx, w.ctx.ann, {
          target: { bundle: n.id as Id<string>, base: view.version },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: document, sha256: null },
            { held: "inline", path: "norm.json", text: held.text.replace("§ 12", "§ 13"), sha256: null },
          ],
          resolves: [],
        }),
    );
    refusedWith(revised, "checks_failed");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a policy captured from a hidden project's material keeps its sight; a law, or projects short of the text's, are refused":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
      assert.deepEqual(policy.notPublic, { releaseBy: [PROJECT_A] });
      refusedWith(normOf(w.norms, w.ctx.bo, policy.id), "norm_unknown");
      refusedWith(
        await act(w, declareNorm, declaration(whole(hidden), { restrictedTo: [PROJECT_A] })),
        "restriction_refused",
      );
      refusedWith(
        await act(w, declareNorm, declaration(whole(hidden), { kind: "policy", restrictedTo: ["PRJ-2026-0002"] })),
        "restriction_refused",
      );
      refusedWith(
        await act(w, declareNorm, declaration(whole(hidden), { kind: "policy", restrictedTo: [] })),
        "restriction_refused",
      );
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a policy from a document also limited to a project its member does not see keeps that one's sight, hold and keep-away, untold":
    async (s) => {
      const w = await world(s);
      const PROJECT_B = "PRJ-2026-0002" as Id<string>;
      const seeing = (projects: readonly Id<string>[], keptAway?: readonly Id<string>[]) => ({
        ...w.ctx.ann,
        sight: { projects, skeleton: [], administers: false, ...(keptAway === undefined ? {} : { keptAway }) },
      });
      const both = captured(w, { restrictedTo: [PROJECT_A, PROJECT_B], ctx: seeing([PROJECT_A, PROJECT_B]) });
      const named = captured(w, { restrictedTo: [PROJECT_A] });
      const policy = { kind: "policy", restrictedTo: [PROJECT_A] };
      for (const n of [
        await norm(w, { ...policy, citation: "HSO 4/21" }, both),
        await norm(
          w,
          { ...policy, citation: "HSO 5/21", period: { start: on("2020-01-01", page(both, 0)), end: UNSTATED } },
          named,
        ),
      ]) {
        const id = n.id as Id<string>;
        assert.deepEqual([...value(focusOf(w.start.record, id))].sort(), [PROJECT_A, PROJECT_B]);
        assert.ok(!JSON.stringify(n).includes(PROJECT_B), "the member is not told");
        assert.deepEqual(value(readBundle(w.start.record, w.ctx.ann, id)).restrictedTo, [PROJECT_A]);
        assert.equal(readBundle(w.start.record, seeing([PROJECT_B]), id).ok, true, "to B's members it is theirs");
        assert.equal(readBundle(w.start.record, seeing([PROJECT_A]), id).ok, true);
        refusedWith(readBundle(w.start.record, seeing([PROJECT_A], [PROJECT_B]), id), "bundle_unknown");
      }
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a policy goes along once all the limited material it was captured from is shared, and nobody of the first project is told":
    async (s) => {
      const w = await world(s);
      const [text, period] = [captured(w, { restrictedTo: [PROJECT_A] }), captured(w, { restrictedTo: [PROJECT_A] })];
      const { id } = await norm(
        w,
        {
          ...{ kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] },
          period: { start: on("2020-01-01", page(period, 0)), end: UNSTATED },
          held: { state: "text", text: [whole(text), whole(captured(w))] },
        },
        text,
      );
      const inB = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } };
      const by = { producedBy: { component: pkg("intake-stand-in"), version: "0.1.0" }, actor: actor("ada") };
      const share = (document: Id<string>) =>
        value(
          transact(w.intake.store, by, (tx) =>
            widenRestriction(w.intake.hold, tx, w.ctx.ada, {
              bundle: document,
              projects: [PROJECT_B],
              reason: "They work on it too.",
            }),
          ),
        );
      const told = () =>
        normsChangedAfter(w.norms, null, 100).changes.filter((one) => "norm" in one && one.norm === id);
      share(text);
      await w.fireOnce();
      refusedWith(normOf(w.norms, inB, id), "norm_unknown", "the words of the other are shared with nobody");
      share(period);
      await w.fireOnce();
      assert.equal(value(normOf(w.norms, inB, id)).citation, "HSO 4/21");
      await w.fireOnce();
      const changes = told();
      assert.deepEqual(
        changes.map((one) => one.did),
        ["declared", "released"],
        "once",
      );
      const seen = (ctx: typeof w.ctx.ann) =>
        normChangesSeen(
          w.norms,
          ctx,
          changes.map(({ position }) => position),
        );
      assert.deepEqual(seen(w.ctx.ann), ["seen", "withheld"]);
      assert.deepEqual(seen(w.ctx.scheduler), ["seen", "seen"]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a declaration resting on a hidden project's material is refused unless restricted to cover it; team-wide material declares team-wide":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const policy = { kind: "policy", citation: "HSO 4/21" };
      const rests: Record<string, unknown>[] = [
        {},
        { held: { state: "cited", citedBy: whole(hidden) } },
        { copy: { declared: "codifier", saysOfItself: [page(hidden, 1)], currentThrough: null } },
        {
          copy: {
            declared: "codifier",
            saysOfItself: [],
            currentThrough: { date: "2025-01-01", cites: page(hidden, 3) },
          },
        },
        { period: { start: on("2020-01-01", page(hidden, 2)), end: UNSTATED } },
        { period: { start: UNSTATED, end: on("2030-12-31", page(hidden, 2)) } },
        { basis: { enactment: page(hidden, 0) } },
        { basis: { captures: [whole(doc), whole(hidden)] } },
      ];
      for (const over of rests) {
        const text = "held" in over ? [] : over === rests[0] ? [whole(doc), whole(hidden)] : whole(doc);
        refusedWith(await act(w, declareNorm, declaration(text, { ...policy, ...over })), "restriction_refused");
        refusedWith(await act(w, declareNorm, declaration(text, over)), "restriction_refused");
        const kept = await wrote(w, declareNorm, declaration(text, { ...policy, ...over, restrictedTo: [PROJECT_A] }));
        assert.deepEqual(kept.notPublic, { releaseBy: [PROJECT_A] });
      }
      const open = await wrote(w, declareNorm, declaration(whole(doc), policy));
      assert.equal(open.notPublic, null);
      assert.equal((await readOf(w, open.id, w.ctx.bo)).norm.id, open.id);
      const law = await norm(w, { period: { start: on("2020-01-01", page(doc, 2)), end: UNSTATED } }, doc);
      assert.equal((await readOf(w, law.id, w.ctx.bo)).norm.id, law.id);
    },

  // canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
  "a declaration names the inquiry it was declared from, withheld from a viewer who may not see it": async (s) => {
    const w = await world(s);
    const from = inquiry(w);
    const n = await norm(w, { inquiry: from });
    assert.equal(n.inquiry, from);
    assert.equal((await readOf(w, n.id, w.ctx.bo)).norm.inquiry, null);
    refusedWith(
      await act(w, declareNorm, declaration(whole(captured(w)), { inquiry: from }), w.ctx.bo),
      "inquiry_unseen",
    );
    refusedWith(
      await act(w, declareNorm, declaration(whole(captured(w)), { inquiry: "PRJ-2026-0099" })),
      "inquiry_unseen",
    );
  },

  "the kind's layer judges the detail: held as it answers, refused with its code, refused where it takes none": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const kept = await norm(w, { kind: "policy", citation: "HSO 4/21", detail: { family: "harbour" } }, doc);
    assert.deepEqual(kept.detail, { family: "harbour" });
    refusedTelling(
      await act(w, declareNorm, declaration(whole(doc), { kind: "policy", detail: { bad: true } })),
      "detail_refused",
      [{ name: "reason", code: "policy_detail_bad", owner: "@civicsmith/substrate-policies" }],
    );
    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { detail: { edition: "2024" } })),
      "detail_not_taken",
    );
  },

  // canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
  "only a member in their own session declares; the assistant is fenced": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    refusedWith(await act(w, declareNorm, declaration(whole(doc)), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, declareNorm, declaration(whole(doc)), w.ctx.assistant), "assistant_fenced");
  },

  "each part of a declaration is judged, and refused with its own code": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const undated = await event(w, null);
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const noWork = { places: ["The clerk's office"], request: null, answer: null };
    const notFound = (over: object) => ({ held: { state: "not_found", search: { ...noWork, ...over } } });
    const texts: [Record<string, unknown>, object[]][] = [
      [{ citation: "  " }, [toldPart("field", "citation")]],
      ...["\n", "\r", "\u2028", "\u2029"].map((mark): [Record<string, unknown>, object[]] => [
        { citation: `Harbor Code${mark}5` },
        [toldPart("field", "citation")],
      ]),
      [{ reason: "" }, [toldPart("field", "reason")]],
      [
        { reason: ` ${"x".repeat(2001)} ` },
        [toldPart("field", "reason"), { name: "size", value: 2001 }, { name: "bound", value: 2000 }],
      ],
      [{ issuer: { name: " " } }, [toldPart("field", "issuer_name")]],
      [notFound({ places: [" "] }), [toldPart("field", "search_place")]],
      [notFound({ request: "" }), [toldPart("field", "search_request")]],
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      [notFound({ places: ["https://db.example.com/?q=jane doe"] }), [toldPart("field", "search_place")]],
      [notFound({ places: ["(https://db.example.com/jane-doe)"] }), [toldPart("field", "search_place")]],
      [notFound({ places: ["db.example.com/jane-doe"] }), [toldPart("field", "search_place")]],
      [notFound({ request: "https://db.example.com/?q=jane doe" }), [toldPart("field", "search_request")]],
    ];
    for (const [over, facts] of texts)
      refusedTelling(
        await act(w, declareNorm, declaration(whole(doc), over), w.ctx.bo),
        "text_malformed",
        facts,
        JSON.stringify(over).slice(0, 80),
      );
    const cases: [Record<string, unknown>, string][] = [
      [{ extra: 1 }, "arguments_malformed"],
      [{ issuer: "the board" }, "arguments_malformed"],
      [{ copy: { declared: "rumour", saysOfItself: [], currentThrough: null } }, "arguments_malformed"],
      [{ basis: { captures: [whole(doc)] } }, "arguments_malformed"],
      [{ basis: { captures: [whole(doc), page(doc, 1)] } }, "arguments_malformed"],
      [
        {
          period: {
            start: { stated: true, date: { value: "2026-02-30", precision: "day", zone: "UTC" }, cites: whole(doc) },
            end: UNSTATED,
          },
        },
        "date_malformed",
      ],
      [
        { copy: { declared: "official", saysOfItself: [], currentThrough: { date: "soon", cites: whole(doc) } } },
        "date_malformed",
      ],
      [{ kind: "contract" }, "kind_unregistered"],
      [{ kind: "nonsense" }, "kind_unregistered"],
      [{ period: { start: { stated: true, event: "EVT-2026-9999" }, end: UNSTATED } }, "event_unknown"],
      [{ held: { state: "text", text: [whole(hidden)] } }, "passage_unknown"],
      [{ period: { start: on("2026-01-01", whole(doc)), end: on("2025-01-01", whole(doc)) } }, "period_inverted"],
    ];
    for (const [over, code] of cases)
      refusedWith(
        await act(w, declareNorm, declaration(whole(doc), over), w.ctx.bo),
        code,
        JSON.stringify(over).slice(0, 80),
      );
    const ok = await norm(w, { period: { start: { stated: true, event: undated.id }, end: UNSTATED } }, doc);
    assert.deepEqual(ok.period.start, { stated: true, event: undated.id });
  },
});
