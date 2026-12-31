// What the record and the cited text bear out of what a member says of a person: that two records are one, what a claim
// is told to rest on, and a fact that its passage doesn't have; and that no claim is lost to sight.
import assert from "node:assert/strict";
import { bindItemPackage, createItemCatalog, itemReader, readItemsAfter } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { addAlias, withdrawAlias, withdrawIdentifier } from "@civicsmith/substrate-entities";
import { type Candidate, withdrawLine } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  claimsOfPerson,
  type IdentityCluster,
  identityOf,
  localitiesFor,
  PEOPLE_ITEMS,
  PEOPLE_PACKAGE,
  type PersonFact,
  personFactsListed,
  personFactsOf,
  recordPersonFact,
  registerPeopleItems,
  registerStatedReader,
  type StatedReader,
  samePersonCandidates,
  withdrawIdentityClaim,
} from "../../contract.ts";
import {
  act,
  dated,
  days,
  document,
  entity,
  legistar,
  line,
  looked,
  onPage,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const claim = (a: string, b: string, basis: unknown, grade = "D", kind = "same_as") => ({
  ...{ a, b, kind, basis, grade },
  note: "I compared the two.",
});
const names = (doc: string) => ({ name: { a: onPage(doc, 1), b: onPage(doc, 2), directory: false } });
const cluster = (w: World, person: string, ctx: CallContext = w.ctx.ann) =>
  looked<unknown, IdentityCluster, string>(w, identityOf, { person }, ctx);
const onRecord = async (w: World, person: string, ctx: CallContext = w.ctx.ann) => {
  const { standing, withdrawn } = await looked(w, claimsOfPerson, { person }, ctx);
  return { standing: standing.map(({ id }) => id), withdrawn };
};
const TESTIMONY = { scale: "testimony", letter: "D", author: "ann" };

export const Cases = casesObject({
  // canon:ff5qgg — What earns an identity claim's grade
  // canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
  "two people of different names are one by a member's word alone, and nobody is told that their names are the same":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [orrin, other] = [await entity(w, "person", "Nell Orrin"), await entity(w, "person", "Nell Achterberg")];
      const above = await act(w, claimIdentity, claim(orrin, other, names(doc), "C"));
      assert.deepEqual(above.ok ? null : [above.code, above.facts], [
        "grade_above_basis",
        [{ name: "earns", value: "D" }],
      ]);
      const made = await wrote(w, claimIdentity, claim(orrin, other, names(doc)));
      assert.deepEqual([made.ground, made.grade], [{ found: "name_differs", bears: false }, TESTIMONY]);
      // A post that both held corroborates a name, and there is none here.
      const seat = await entity(w, "office", "Seat 1");
      const [early, late] = [document(w), document(w)];
      await dated(w, early, "2015-03-01");
      await dated(w, late, "2016-03-01");
      const valid = days("2014-01-01", "2017-12-31");
      const fact = { a: await line(w, orrin, seat, { valid }), b: await line(w, other, seat, { valid }) };
      const post = { corroborated: { a: onPage(early), b: onPage(late), fact } };
      refusedWith(await act(w, claimIdentity, claim(orrin, other, post, "C")), "grade_above_basis");
      // Whoever knows that she went by both names adds the other.
      value(await act(w, addAlias, { entity: other, alias: "Nell Orrin" }));
      const named = await wrote(w, claimIdentity, claim(orrin, other, names(doc), "C"));
      assert.deepEqual([named.ground, named.grade.letter], [{ found: "name_same", bears: true }, "C"]);
      const held = await wrote(w, claimIdentity, claim(orrin, other, post, "B"));
      assert.deepEqual([held.ground, held.grade.letter], [{ found: "post_shared", bears: true }, "B"]);
      const told = async () =>
        (await cluster(w, orrin)).claims.map(({ ground, grade }) => [ground.found, ground.bears, grade.letter]);
      assert.deepEqual(await told(), [
        ["name_same", true, "D"],
        ["name_same", true, "C"],
        ["post_shared", true, "B"],
      ]);
      await wrote(w, withdrawLine, { line: fact.b, reason: "The roster named somebody else." });
      assert.deepEqual((await told())[2], ["name_same", true, "C"], "the post isn't told once it is withdrawn");
      value(await act(w, withdrawAlias, { entity: other, alias: "Nell Orrin", reason: "Misread." }));
      assert.deepEqual(await told(), [
        ["name_differs", false, "D"],
        ["name_differs", false, "D"],
        ["name_differs", false, "D"],
      ]);
      assert.deepEqual((await cluster(w, orrin)).claims[1]?.grade, TESTIMONY);
    },

  // canon:ff5qgg — What earns an identity claim's grade
  "names written differently may be one name, and different ones aren't": async (s) => {
    const w = await world(s);
    const doc = document(w);
    for (const [one, other, found] of [
      ["Tobias Fenn", "TOBIAS  FENN", "name_same"],
      ["Tobias Fenn", "Fenn, Tobias", "name_same"],
      ["Tobias Fenn", "T. Fenn", "name_alike"],
      ["Tobias Fenn", "Tobias J. Fenn", "name_alike"],
      ["Tobias Fenn", "Fenn Tobias", "name_alike"],
      ["Patricia Lee", "Pat Lee", "name_alike"],
      ["Nell Orrin", "Nell Orrin-Achterberg", "name_alike"],
      ["José Nuñez", "Jose Nunez", "name_alike"],
      ["Maria De la Cruz", "Maria Delacruz", "name_alike"],
      ["Li Wei-Ming", "Weiming Li", "name_alike"],
      ["Nguyễn Văn An", "An Van Nguyen", "name_alike"],
      ["María García López", "Maria Garcia", "name_alike"],
      ["Franz Müller", "Franz Mueller", "name_alike"],
      ["Tobias Fenn, Jr.", "Tobias Fenn Jr", "name_same"],
      ["Tobias Fenn", "Tobias Fenn Jr.", "name_alike"],
      ["Dr. Tobias Fenn", "Tobias Fenn", "name_alike"],
      ["Ольга Орлова", "Olga Orlova", "name_untold"],
      ["王伟", "王偉", "name_untold"],
      ["Mr. Fenn", "Tobias Fenn", "name_untold"],
      ["Edward Fenn", "Ed Fenn", "name_untold"],
      ["Li Wei", "Liang Wei", "name_untold"],
      ["Juan Martín López", "Juan Martínez López", "name_untold"],
      ["Tobias Fenn Jr.", "Tobias Fennimore Jr.", "name_differs"],
      ["Tobias Fenn", "Tobias Fennimore", "name_differs"],
      ["Tobias Fenn", "Nell Fenn", "name_differs"],
      ["John Smith Jr.", "John Smith Sr.", "name_differs"],
    ] as const) {
      const [a, b] = [await entity(w, "person", one), await entity(w, "person", other)];
      const made = await wrote(w, claimIdentity, claim(a, b, names(doc)));
      assert.equal(made.ground.found, found, `${one} / ${other}`);
    }
  },

  // canon:dk21v7 — Identity claims link records and never merge them
  // canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
  "what two records share is no ground that they are two people, and names that differ are": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const [ed, edward] = [await entity(w, "person", "Ed Fenn"), await entity(w, "person", "Edward Fenn")];
    for (const kind of ["same_as", "not_same_as"])
      refusedWith(await act(w, claimIdentity, claim(ed, edward, names(doc), "C", kind)), "grade_above_basis", kind);
    const open = await wrote(w, claimIdentity, claim(ed, edward, names(doc), "D", "unsure"));
    assert.deepEqual(open.ground, { found: "name_untold", bears: true });
    const [one, two] = [await entity(w, "person", "Tobias Fenn"), await entity(w, "person", "Tobias Fenn")];
    const other = await entity(w, "person", "Nell Orrin");
    const apart = (b: string, basis: unknown, grade: string) =>
      act(w, claimIdentity, claim(one, b, basis, grade, "not_same_as"));
    refusedWith(await apart(two, names(doc), "C"), "grade_above_basis");
    assert.deepEqual(value(await apart(two, names(doc), "D")).written.ground, { found: "name_same", bears: false });
    assert.deepEqual(value(await apart(other, names(doc), "C")).written.ground, { found: "name_differs", bears: true });
    await legistar(w, one, "P-7", days("2000-01-01", "2010-12-31"));
    const number = { identifiers: { space: "person", value: "P-7" } };
    const lone = await wrote(w, claimIdentity, claim(one, two, number));
    assert.deepEqual(lone.ground, { found: "identifier_not_shared", bears: false });
    await legistar(w, two, "P-7", days("2011-01-01", "2020-12-31"));
    refusedWith(await apart(two, number, "A"), "grade_above_basis");
    const unsure = await wrote(w, claimIdentity, claim(one, two, number, "A", "unsure"));
    assert.deepEqual([unsure.ground, unsure.grade.letter], [{ found: "identifier_shared", bears: true }, "A"]);
    const [now] = (await cluster(w, one)).claims;
    assert.deepEqual(now?.ground, { found: "identifier_shared", bears: true }, "both hold it now");
    value(await act(w, withdrawIdentifier, { entity: two, space: "person", value: "P-7", reason: "Another's." }));
    const [then] = (await cluster(w, one)).claims;
    assert.deepEqual(then?.ground, { found: "identifier_not_shared", bears: false }, "one withdrawn is no ground");
  },

  // canon:27322k — Person
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "every claim on a record is told of, a withdrawn one with who, when and why, and its maker is told that another withdrew it":
    async (s) => {
      const w = await world(s);
      const catalog = createItemCatalog();
      const hold = value(bindItemPackage(catalog, PEOPLE_PACKAGE.name, PEOPLE_ITEMS));
      value(registerPeopleItems(w.people, hold));
      const reader = itemReader(catalog);
      const queue = async (ctx: CallContext) => {
        const read = value(await readItemsAfter(reader, ctx, "identity_claims", null, 10, new Promise(() => {})));
        if (!read.answered) assert.fail(`people's producer failed: ${read.failure}`);
        return read.items;
      };
      const hidden = document(w, true);
      const [one, two] = [await entity(w, "person", "Tobias Fenn"), await entity(w, "person", "T. Fenn")];
      const word = { memberWord: "I know them both." };
      const apart = await wrote(w, claimIdentity, claim(one, two, word, "D", "not_same_as"));
      const unsure = await wrote(w, claimIdentity, claim(one, two, names(hidden), "D", "unsure"));
      for (const person of [one, two])
        assert.deepEqual(await onRecord(w, person), { standing: [unsure.id, apart.id], withdrawn: [] });
      const forBo = await onRecord(w, one, w.ctx.bo);
      assert.deepEqual(forBo.standing, [apart.id], "one that rests on what Bo may not see isn't told to him");
      const same = await wrote(w, claimIdentity, claim(one, two, word));
      assert.deepEqual((await onRecord(w, two)).standing, [same.id, unsure.id, apart.id]);

      await wrote(w, withdrawIdentityClaim, { claim: unsure.id, reason: "I am sure now." });
      assert.deepEqual(await queue(w.ctx.ann), [], "her own act is no news to her");
      w.clock.advance(1000);
      await wrote(w, withdrawIdentityClaim, { claim: same.id, reason: "Another Fenn." }, w.ctx.bo);
      const after = await onRecord(w, one);
      assert.deepEqual(
        after.withdrawn.map(({ id, withdrawn }) => [id, withdrawn?.by, withdrawn?.reason]),
        [
          [same.id, "bo", "Another Fenn."],
          [unsure.id, "ann", "I am sure now."],
        ],
      );
      assert.deepEqual(after.standing, [apart.id]);
      assert.deepEqual(
        (await onRecord(w, one, w.ctx.bo)).withdrawn.map(({ id }) => id),
        [same.id],
      );
      refusedWith(await act(w, claimsOfPerson, { person: "ENT-2026-9999" }), "entity_refused");
      const [item, ...more] = await queue(w.ctx.ann);
      assert.ok(item !== undefined && more.length === 0);
      assert.deepEqual(
        [item.basis.rests, item.kind.class, item.addressed],
        [[{ kind: "identity_claim", id: same.id }], "status", [{ to: "member", member: "ann" }]],
      );
      const values = { by: "bo", person: "Tobias Fenn", other: "T. Fenn" };
      assert.deepEqual(item.summary, { code: "claim_withdrawn", values });
      assert.deepEqual(item.detail, { code: "withdrawn_because", values: { ...values, reason: "Another Fenn." } });
      assert.deepEqual([await queue(w.ctx.bo), await queue(w.ctx.admin)], [[], []]);
      await wrote(w, claimIdentity, claim(two, one, word));
      assert.deepEqual(await queue(w.ctx.ann), [], "answered by claiming it again");
    },

  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a passage was found not to have is kept as the member's, marked, and is nowhere told as the document's": async (
    s,
  ) => {
    const holds = new Map<string, boolean | null>([
      ["Nell Orrin", true],
      ["Harbor Town", true],
      ["Quayside", null],
    ]);
    const reader: StatedReader = async (_ctx, _passage, { value: said }) =>
      holds.get(said) ?? (holds.has(said) ? null : false);
    const w = await world(s, { before: (people) => void value(registerStatedReader(people, reader)) });
    const minutes = document(w);
    const [nell, other] = [await entity(w, "person", "Nell Achterberg"), await entity(w, "person", "Nell Orrin")];
    const enter = async (kind: string, said: string) =>
      (
        await wrote(w, recordPersonFact, {
          ...{ person: nell, kind, value: said },
          valid: days(null, null),
          cites: onPage(minutes),
        })
      ).fact;
    await enter("death", "2026-09-20");
    const [town, quay] = [await enter("locality", "Harbor Town"), await enter("locality", "Quayside")];
    await enter("locality", "Far Harbor");
    await enter("name", "N. Orrin");
    const facts = await looked<unknown, readonly PersonFact[], string>(w, personFactsOf, { person: nell });
    assert.deepEqual(
      facts.map(({ value: said, inText, by }) => [said, inText, by]),
      [
        ["2026-09-20", false, "ann"],
        ["Harbor Town", true, "ann"],
        ["Quayside", null, "ann"],
        ["Far Harbor", false, "ann"],
        ["N. Orrin", false, "ann"],
      ],
    );
    const [places] = localitiesFor(w.people, w.ctx.ann, [nell]);
    assert.deepEqual(
      places?.map(({ id }) => id),
      [town, quay],
    );
    const { items, next } = value(personFactsListed(w.people, w.ctx.ann, null, 10));
    assert.deepEqual([items.map(({ id }) => id as string).sort(), next], [[town, quay].sort(), null]);
    // A name that no passage was found to have is none by which she is taken for somebody else.
    const made = await wrote(w, claimIdentity, claim(nell, other, names(minutes)));
    assert.deepEqual([made.ground.found, made.inText], ["name_differs", { a: false, b: true }]);
    const word = await wrote(w, claimIdentity, claim(nell, other, { memberWord: "I know her." }));
    assert.deepEqual([word.ground, word.inText], [{ found: "member_word", bears: true }, null]);
  },

  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a place that begins with a house number is refused, whatever its street is called": async (s) => {
    const w = await world(s);
    const [doc, pat] = [document(w), await entity(w, "person", "Pat Lee")];
    const lives = (said: string) =>
      act(w, recordPersonFact, {
        ...{ person: pat, kind: "locality", value: said },
        valid: days(null, null),
        cites: onPage(doc),
      });
    for (const said of ["14 Ropewalk", "14b Ropewalk, Harbor Town", "12-14 The Quay", "7 St. Mary's"])
      refusedWith(await lives(said), "street_address_in_text", said);
    for (const said of ["Ropewalk", "94601", "1st Ward", "Ward 3", "1012 AB"]) value(await lives(said));
  },

  // canon:96be7r — A possible match is explained field by field, never with a probability
  "a possible match tells the offices of each by their names": async (s) => {
    const w = await world(s);
    const [one, two] = [await entity(w, "person", "Tobias Fenn"), await entity(w, "person", "Tobias Fenn")];
    await line(w, two, await entity(w, "office", "Harbour Master"));
    const [found] = await looked<unknown, readonly Candidate[], string>(w, samePersonCandidates, {
      person: one,
      limit: 5,
    });
    assert.deepEqual(
      found?.fields.filter(({ field }) => field === "names" || field === "posts"),
      [
        { field: "names", here: "Tobias Fenn", there: "Tobias Fenn" },
        { field: "posts", here: "", there: "Harbour Master" },
      ],
    );
  },
});
