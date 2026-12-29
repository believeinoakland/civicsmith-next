// Keeping an edition: what is written with it in one commit, what is told, and what a publisher's pages only list.
import assert from "node:assert/strict";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ACT,
  type CasesEnv,
  caseOf,
  DREDGED,
  dredging,
  finding,
  gate,
  LEASE,
  LETTER,
  LETTER_BYTES,
  legOnLetter,
  letter,
  NEXT,
  newKey,
  type Packed,
  pack,
  page,
  pathOf,
  TEAM,
  value,
  world,
} from "./world.ts";

const lease = pathOf({ is: "original", material: LEASE });
const READ = "2026-12-21T10:00:00.000Z" as Instant;
type Listed = NonNullable<C.PageSaid["editions"]>[number];
type Stamp = Listed["standing"]["stamps"][number];
const listed = ({ document, text }: Packed, ...stamps: readonly Stamp[]): Listed => ({
  edition: document.edition,
  document: sha256(text),
  publishedAt: READ,
  standing: {
    newest: null,
    withdrawn: stamps.some(({ is }) => is === "withdrawn"),
    stamps,
  },
});
const said = (...editions: readonly Listed[]): C.PageSaid => ({
  identity: { team: { slug: TEAM, displayName: "Harbor Watch" }, domain: null, logo: null, stake: null } as never,
  matterStake: "stake_untold",
  address: "https://harbor.example.org/",
  readAt: READ,
  editions,
  docketWhole: false,
});
const deletedLease: Stamp = {
  at: READ,
  is: "document_deleted",
  entry: 4,
  ground: "unlawful_to_hold",
  material: LEASE,
  reason: "It named a child.",
};

export const Cases = casesObject({
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  // canon:343836 — A write over a stale base is never silently applied
  "an edition is kept whole in its caller's commit or not at all, and its files are its own from then on": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const edition = await w.coming(ACT, packed, key, { without: [lease] });
    const undone = w.within((tx): { readonly ok: false; readonly code: "thought_better" } => {
      value(C.keepEdition(w.writing, tx, w.ctx, edition));
      return { ok: false, code: "thought_better" };
    });
    assert.equal(undone.ok, false);
    assert.deepEqual([...C.casesInHand(w.held, "all")], []);
    w.told.length = 0;

    const kept = value(w.keep(edition));
    assert.ok(kept.held === "new");
    const { id, imported } = kept.edition;
    assert.deepEqual(w.told, [{ imported, by: "ann", happened: "brought_in", edition: id }]);
    assert.deepEqual([kept.edition.checking, kept.edition.checks, kept.edition.whole], [true, 0, false]);
    assert.deepEqual(
      [...C.wantedFiles(w.held, id)].map(({ path, expunged }) => [path, expunged]),
      [[lease, false]],
    );
    // Nothing of the act's is left, and nothing of the edition's goes with it.
    w.write((tx) => C.letGoCaseFiles(w.writing, tx, ACT, "all"));
    await C.armImportsHeld(w.writing);
    await w.settle();
    const digests = new Set([sha256(packed.manifestText), ...[...packed.files.values()].map((its) => sha256(its))]);
    digests.delete(LEASE);
    assert.deepEqual((await w.filesHeld()).toSorted(), [...digests].sort());

    const told = w.told.length;
    const again = value(w.keep(await w.coming(NEXT, packed, key)));
    assert.deepEqual([again.held, again.edition.id, w.told.length], ["already", id, told]);
    const given = async (files: readonly C.FileCome[]) =>
      value(
        w.within((tx) =>
          C.addToEdition(w.writing, tx, {
            edition: id,
            act: NEXT,
            by: w.ctx.caller,
            files,
            given: false,
            document: null,
          }),
        ),
      );
    const its = { path: lease, is: { held: LEASE }, from: null, by: w.ctx.caller } as const;
    assert.equal(await given([its]), kept.turn + 1);
    assert.deepEqual([w.inHand(id).whole, w.told.at(-1)?.happened], [true, "files_added"]);
    // What is held sound stays, and asks for no check.
    await w.put(NEXT, packed.files.get(lease) as Uint8Array);
    assert.equal(await given([its]), null);
  },

  // canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
  "what an edition states of each act and rule is held with what it rests on, and settles no act yet": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const list = { list: "port-ellery-contracts-over-50000", version: 1, sha256: LEASE };
    const part = { key: "approval", speaksOf: "the vote", notLookedAt: ["the clerk's copy"] };
    const stated = { portion: null, list, part, worked: { states: { is: "not_followed" } } };
    const act = { what: "An award", office: "City Council", when: null, actedBy: [] };
    const [mine] = caseOf().chain;
    assert.ok(mine !== undefined);
    const here = { from: "this_case", finding: mine.key };
    const determinations = [
      { act, rests: [here], rules: [{ portion: null, none: "no_list" }, stated] },
      { act, rests: [here, { from: "published" }], rules: [{ ...stated, portion: "s2", part: null }] },
      { act, rests: [here], norms: [] },
    ] as never;
    // Its files are packed of the case without them: what is taken from the text alone is looked at.
    const coming = await w.coming(ACT, await pack(caseOf(), key), key);
    const { edition } = value(w.keep({ ...coming, document: { ...coming.document, determinations } }));
    const told = C.outcomesInHand(w.held, edition.id);
    const both = { list, reads: "not_followed", findings: [mine.inquiry] };
    assert.deepEqual(
      told.map(({ act: _, ...one }) => one),
      [
        { ...both, at: { determination: 0, norm: 1 }, portion: null, part, restsElsewhere: false },
        { ...both, at: { determination: 1, norm: 0 }, portion: "s2", part: null, restsElsewhere: true },
      ],
    );
    assert.deepEqual(
      told.map(({ act: { office, settles } }) => [office.name, settles]),
      [
        ["City Council", false],
        ["City Council", false],
      ],
    );
  },

  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  "an edition that goes nowhere writes nothing, and its files wait for its act to say where": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const [key, other] = [await newKey(), await newKey()];
    const first = await w.kept(ACT, await pack(caseOf(), key), key);
    const differing = await pack(caseOf({ title: "Another lease" }), other);
    const edition = await w.coming(NEXT, differing, other);
    const refused = w.keep(edition);
    assert.ok(!refused.ok && refused.code === "edition_differs");
    assert.deepEqual([refused.held, refused.given], [first.document, sha256(differing.text)]);
    const apart = value(w.keep({ ...edition, into: "apart" })).edition;
    assert.notEqual(apart.imported, first.imported);
    assert.deepEqual(
      [...C.casesInHand(w.held, { case: first.case })].map(({ imported, disagreesWith }) => [imported, disagreesWith]),
      [
        [apart.imported, [first.imported]],
        [first.imported, [apart.imported]],
      ],
    );
  },

  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  "the original of what a case only names is wanted by its digest, and a document of the team's own is filed already":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const key = await newKey();
      const base = caseOf();
      const document = caseOf({
        chain: [finding(), dredging(), gate({ legs: [...gate().legs, legOnLetter()] })],
        materials: [...base.materials, letter()],
      });
      const { id } = await w.kept(ACT, await pack(document, key), key);
      assert.deepEqual(
        [...C.wantedFiles(w.held, id)].map(({ path, listed: isListed, sha256: sha }) => [path, isListed, sha]),
        [[LETTER, false, LETTER]],
      );
      await w.put(NEXT, LETTER_BYTES);
      const files = [{ path: LETTER, is: { held: LETTER }, from: null, by: w.ctx.caller } as const];
      const added = { edition: id, act: NEXT, by: w.ctx.caller, files, given: true, document: "INFO-2026-1" as never };
      value(w.within((tx) => C.addToEdition(w.writing, tx, added)));
      assert.deepEqual([[...C.wantedFiles(w.held, id)], w.told.at(-1)?.happened], [[], "document_added"]);
    },

  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "what a publisher's page only lists is said, moves nothing, and is told once": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const key = await newKey();
    const one = await pack(caseOf(), key);
    const two = await pack(caseOf({}, one.document), key);
    const three = await pack(caseOf({}, two.document), key);
    const keys = page(key, TEAM);
    const first = await w.kept(ACT, one, key, { keys, said: said(listed(one)) });
    assert.deepEqual(
      [first.publisher.lists, first.publisher.taken, first.publisher.unverified],
      ["this_text", null, null],
    );
    w.told.length = 0;

    const withdrawn: Stamp = { at: READ, is: "withdrawn", entry: 5, reason: "We misread it." };
    const second = await w.kept(NEXT, two, key, {
      keys,
      said: said(listed(one, deletedLease), listed(two, withdrawn), listed(three)),
    });
    const { imported } = first;
    assert.deepEqual(
      w.told.map(({ happened }) => happened),
      ["publisher_said", "publisher_read", "brought_in", "publisher_moved"],
    );
    const its = { imported, by: null, reached: [first.id] };
    assert.deepEqual(w.told.slice(0, 2), [
      { ...its, happened: "publisher_said" },
      { ...its, happened: "publisher_read" },
    ]);
    const now = w.inHand(first.id).publisher;
    assert.deepEqual([now.newer?.edition, now.newer?.verifiedBy, now.newer?.held], [2, "signed_text", true]);
    assert.deepEqual([now.newer?.whatChanged, now.unverified], [["We corrected the date of the vote."], 3]);
    assert.deepEqual(now.taken, {
      deleted: [{ entry: 4, material: LEASE, ground: "unlawful_to_hold", reason: "It named a child.", move: null }],
      conclusions: "unchanged",
      next: 3,
    });
    assert.deepEqual(
      [...C.findingsInHand(w.held, first.id)]
        .filter(({ taken }) => taken.length > 0)
        .map(({ ref, taken }) => [ref.finding, taken]),
      [[DREDGED, [{ material: LEASE, by: "listing" }]]],
    );
    assert.deepEqual(second.publisher.listed, { entry: 5, reason: "We misread it." });
    assert.deepEqual([second.publisher.withdrawn, second.publisher.taken], [null, null]);
  },
});
