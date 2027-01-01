// The people the record is about: identity claims and the cluster they derive, possible matches, person facts, a person
// as of a date, the protected link from a source to a person, and expunging.
import assert from "node:assert/strict";
import { addAlias } from "@civicsmith/substrate-entities";
import { importSourceLines } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Candidate,
  claimIdentity,
  expungeOfPerson,
  type IdentityCluster,
  identityOf,
  linkSourceToPerson,
  type PersonAt,
  type PersonFact,
  personAt,
  personFactsOf,
  recordPersonFact,
  type SourceLinkHeld,
  samePersonCandidates,
  sourceLinksOf,
  withdrawIdentityClaim,
  withdrawPersonFact,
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
  world,
  wrote,
  ZONE,
} from "./support.ts";

const claim = (a: string, b: string, fields: Record<string, unknown> = {}) => ({
  a,
  b,
  kind: "same_as",
  basis: { memberWord: "I know them both." },
  grade: "D",
  note: "Same handwriting.",
  ...fields,
});

export const Cases = casesObject({
  // canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
  // canon:ff5qgg — What earns an identity claim's grade
  // canon:ry51qt — A name from a staff directory matches a person only at grade C
  "a claim's grade is the member's, never above what its basis earns": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    await legistar(w, a, "P-7", days("2000-01-01", "2010-12-31"));
    const names = { name: { a: onPage(doc, 1), b: onPage(doc, 2), directory: true } };
    refusedWith(await act(w, claimIdentity, claim(a, b, { basis: names, grade: "B" })), "grade_above_basis");
    const c = await wrote(w, claimIdentity, claim(a, b, { basis: names, grade: "C" }));
    assert.deepEqual(c.grade, { scale: "connection", letter: "C" });
    const ids = { identifiers: { space: "person", value: "P-7" } };
    refusedWith(
      await act(w, claimIdentity, claim(a, b, { basis: ids, grade: "A" })),
      "grade_above_basis",
      "one end holds it",
    );
    await legistar(w, b, "P-7", days("2011-01-01", "2020-12-31"));
    assert.equal((await wrote(w, claimIdentity, claim(a, b, { basis: ids, grade: "A" }))).grade.letter, "A");
    const word = await wrote(w, claimIdentity, claim(a, b));
    assert.deepEqual(word.grade, { scale: "testimony", letter: "D", author: "ann" });
    assert.deepEqual(word.valid, { valid: { from: null, to: null, precision: "day", zone: ZONE } });
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal tells its caller which argument it is about, and what the basis earns": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    const names = { name: { a: onPage(doc, 1), b: onPage(doc, 2), directory: true } };
    const told = async (over: Record<string, unknown>) => {
      const asked = await act(w, claimIdentity, claim(a, b, over));
      return asked.ok ? null : { code: asked.code, facts: asked.facts };
    };
    const field = (value: string) => [{ name: "field", value }];
    assert.deepEqual(await told({ kind: "maybe" }), { code: "vocabulary_unknown", facts: field("kind") });
    assert.deepEqual(await told({ note: "" }), { code: "text_malformed", facts: field("note") });
    const earns = [{ name: "earns", value: "C" }];
    assert.deepEqual(await told({ basis: names, grade: "B" }), { code: "grade_above_basis", facts: earns });
  },

  // canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
  "a member's word earns D: a higher letter asked on it is refused, never lowered": async (s) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    for (const grade of ["A", "B", "C"]) {
      const asked = await act(w, claimIdentity, claim(a, b, { grade }));
      refusedWith(asked, "grade_above_basis", grade);
    }
    assert.equal((await wrote(w, claimIdentity, claim(a, b))).grade.letter, "D");
  },

  // canon:ff5qgg — What earns an identity claim's grade
  // canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
  "a corroborated name earns B only where one post holds for each record at its own document's date": async (s) => {
    const w = await world(s);
    const early = document(w);
    const late = document(w);
    const undated = document(w);
    await dated(w, early, "2015-03-01");
    await dated(w, late, "2016-03-01");
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    const mayor = await entity(w, "office", "Mayor");
    const postA = await line(w, a, clerk, { valid: days("2014-01-01", "2015-12-31") });
    const postB = await line(w, b, clerk, { valid: days("2016-01-01", "2017-12-31") });
    const otherB = await line(w, b, mayor, { valid: days("2016-01-01", "2017-12-31") });
    const laterB = await line(w, b, clerk, { valid: days("2017-01-01", "2017-12-31") });
    const basis = (fact: { a: string; b: string }, one = early, two = late) => ({
      corroborated: { a: onPage(one), b: onPage(two), fact },
    });
    const made = await wrote(w, claimIdentity, claim(a, b, { basis: basis({ a: postA, b: postB }), grade: "B" }));
    assert.deepEqual(made.grade, { scale: "connection", letter: "B" });
    assert.deepEqual(made.valid.valid.from, { value: "2015-03-01", precision: "day", zone: ZONE });
    const refused = async (given: unknown, label: string) => {
      const asked = await act(w, claimIdentity, claim(a, b, { basis: given, grade: "B" }));
      refusedWith(asked, "grade_above_basis", label);
      const named = await wrote(w, claimIdentity, claim(a, b, { basis: given, grade: "C" }));
      assert.deepEqual(named.grade, { scale: "connection", letter: "C" }, `${label}: a name alone`);
    };
    await refused(basis({ a: postA, b: otherB }), "another post");
    await refused(basis({ a: postA, b: laterB }), "not holding at the document's date");
    await refused(basis({ a: postB, b: postA }), "each line from its own record");
    await refused(basis({ a: postA, b: postB }, early, undated), "a document with no date of its own");
    await refused(basis({ a: postA, b: "LIN-2026-unknown" }), "a line not held");
    refusedWith(
      await act(
        w,
        claimIdentity,
        claim(a, b, { basis: { corroborated: { a: onPage(early), b: onPage(late), fact: "the same post" } } }),
      ),
      "arguments_malformed",
      "a fact named in words is not checked",
    );
  },

  // canon:dk21v7 — Identity claims link records and never merge them
  // canon:b2hfhj — There is one entity per person across every role and every source
  "claimIdentity refuses each field as its code says": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    const office = await entity(w, "office", "Town Clerk");
    refusedWith(await act(w, claimIdentity, claim(a, a)), "claim_ends_refused");
    refusedWith(await act(w, claimIdentity, claim(a, office)), "claim_ends_refused");
    refusedWith(await act(w, claimIdentity, claim(a, b, { kind: "maybe" })), "vocabulary_unknown");
    refusedWith(await act(w, claimIdentity, claim(a, b, { grade: "E" })), "vocabulary_unknown");
    refusedWith(await act(w, claimIdentity, claim(a, b, { note: "" })), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const address = "https://db.example.com/?q=jane doe";
    for (const over of [{ note: address }, { basis: { memberWord: address } }])
      refusedWith(await act(w, claimIdentity, claim(a, b, over)), "text_malformed", Object.keys(over)[0]);
    refusedWith(await act(w, claimIdentity, claim(a, b, { basis: { relation: "REL-1" } })), "arguments_malformed");
    refusedWith(
      await act(
        w,
        claimIdentity,
        claim(a, b, { basis: { name: { a: onPage(hidden), b: onPage(hidden), directory: false } }, grade: "C" }),
        w.ctx.bo,
      ),
      "passage_unknown",
    );
    w.hypotheses.add("HYP-2026-0009");
    refusedWith(await act(w, claimIdentity, claim(a, b, { note: "HYP-2026-0009" })), "hypothesis_cited");
    refusedWith(await act(w, claimIdentity, claim(a, b), w.ctx.sessionless), "not_a_member");
  },

  // canon:fr0bs2 — Identity claim
  "a claim's validity is derived, never given: not stated where its documents hold no date of their own": async (s) => {
    const w = await world(s);
    const one = document(w);
    const two = document(w);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Patricia Lee");
    const basis = { name: { a: onPage(one), b: onPage(two), directory: false } };
    const made = await wrote(w, claimIdentity, claim(a, b, { basis, grade: "C" }));
    assert.deepEqual(made.valid, { valid: { from: null, to: null, precision: "day", zone: ZONE } });
    refusedWith(
      await act(w, claimIdentity, { ...claim(a, b), valid: days("2020-01-01", null) }),
      "arguments_malformed",
    );
  },

  // canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
  // canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
  "the cluster is derived transitively, undetermined where a not-same-as sits inside, and follows a withdrawal": async (
    s,
  ) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "P. Lee");
    const c = await entity(w, "person", "Patricia Lee");
    const ab = await wrote(w, claimIdentity, claim(a, b));
    await wrote(w, claimIdentity, claim(b, c));
    const linked = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: a });
    assert.ok("records" in linked);
    assert.deepEqual("records" in linked ? linked.records : [], [a, b, c].sort());
    const apart = await wrote(w, claimIdentity, claim(a, c, { kind: "not_same_as" }));
    const undetermined = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: a });
    assert.ok("undetermined" in undetermined);
    await wrote(w, withdrawIdentityClaim, { claim: apart.id, reason: "Wrong." });
    await wrote(w, withdrawIdentityClaim, { claim: ab.id, reason: "Wrong too." });
    const after = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: a });
    assert.deepEqual("records" in after ? after.records : null, [a]);
    refusedWith(await act(w, withdrawIdentityClaim, { claim: ab.id, reason: "Again." }), "claim_unknown");
    refusedWith(await act(w, withdrawIdentityClaim, { claim: "IDC-2026-9999", reason: "x" }), "claim_unknown");
    refusedWith(await act(w, identityOf, { person: "ENT-2026-9999" }), "entity_refused");
  },

  // canon:96be7r — A possible match is explained field by field, never with a probability
  // canon:a345cf — Identity resolution never passes through a relation
  "candidates share a name or an identifier, each explained field by field with the letter a claim would earn": async (
    s,
  ) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "Kim Ray", ["Pat Lee"]);
    const c = await entity(w, "person", "Someone Else");
    const office = await entity(w, "office", "Town Clerk");
    await line(w, a, office);
    await line(w, b, office);
    value(await act(w, addAlias, { entity: c, alias: "Nobody" }));
    const found = await looked<unknown, readonly Candidate[], string>(w, samePersonCandidates, {
      person: a,
      limit: 10,
    });
    assert.deepEqual(
      found.map((one) => one.person),
      [b],
    );
    assert.deepEqual(
      found[0]?.fields.map((one) => one.field),
      ["identifiers", "names", "posts", "dates"],
    );
    assert.equal(found[0]?.earns.letter, "B");
    assert.ok(!JSON.stringify(found).includes("probab"));
    refusedWith(await act(w, samePersonCandidates, { person: a, limit: 51 }), "arguments_malformed");
    refusedWith(await act(w, samePersonCandidates, { person: office, limit: 5 }), "entity_refused");
  },

  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  // canon:282yp2 — People are held fully: the record holds what cited documents state
  "a person fact is held as the document states it, seen as its document is seen, and corrected by withdrawal": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const fact = (fields: Record<string, unknown>) => ({
      person: pat,
      kind: "locality",
      value: "Harbor Town",
      valid: days("2020-01-01", null),
      cites: onPage(doc),
      ...fields,
    });
    const { fact: id } = await wrote(w, recordPersonFact, fact({}));
    await wrote(w, recordPersonFact, fact({ kind: "contact", value: "pat@quay.example", cites: onPage(hidden) }));
    for (const kind of ["biography", "address"])
      refusedWith(await act(w, recordPersonFact, fact({ kind })), "vocabulary_unknown");
    refusedWith(await act(w, recordPersonFact, fact({ value: "" })), "text_malformed");
    refusedWith(await act(w, recordPersonFact, fact({ person: office })), "entity_refused");
    refusedWith(await act(w, recordPersonFact, fact({ valid: { valid: { from: "nope" } } })), "validity_malformed");
    refusedWith(await act(w, recordPersonFact, fact({ cites: onPage(hidden) }), w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, recordPersonFact, fact({ cites: "page 1" })), "arguments_malformed");
    w.hypotheses.add("HYP-2026-0002");
    refusedWith(await act(w, recordPersonFact, fact({ value: "HYP-2026-0002" })), "hypothesis_cited");
    refusedWith(await act(w, recordPersonFact, fact({}), w.ctx.sessionless), "not_a_member");
    const ann = await looked<unknown, readonly PersonFact[], string>(w, personFactsOf, { person: pat });
    assert.deepEqual(
      ann.map((one) => one.grade),
      [
        { scale: "capture", letter: "C" },
        { scale: "capture", letter: "C" },
      ],
      "each is read from one passage",
    );
    const bo = await looked<unknown, readonly PersonFact[], string>(w, personFactsOf, { person: pat }, w.ctx.bo);
    assert.deepEqual(
      bo.map((one) => one.kind),
      ["locality"],
    );
    refusedWith(await act(w, withdrawPersonFact, { fact: id, reason: "" }), "text_malformed");
    await wrote(w, withdrawPersonFact, { fact: id, reason: "Moved." });
    refusedWith(await act(w, withdrawPersonFact, { fact: id, reason: "Again." }), "fact_unknown");
    const [kept] = await looked<unknown, readonly PersonFact[], string>(w, personFactsOf, { person: pat }, w.ctx.bo);
    assert.equal(kept?.withdrawn?.reason, "Moved.");
    refusedWith(await act(w, personFactsOf, { person: office }), "entity_refused");
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  "no telephone number or street address is taken into a person's fact, whichever kind it is of": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const pat = await entity(w, "person", "Pat Lee");
    const fact = (kind: string, said: string) =>
      act(w, recordPersonFact, {
        person: pat,
        kind,
        value: said,
        valid: days("2020-01-01", null),
        cites: onPage(doc),
      });
    for (const [kind, said, code] of [
      ["contact", "(510) 555-0100", "phone_in_text"],
      ["contact", "pat@quay.example or 5105550100", "phone_in_text"],
      ["locality", "12 Quay Street, Harbor Town", "street_address_in_text"],
      ["birth", "1970; 12 quay street", "street_address_in_text"],
    ] as const)
      refusedWith(await fact(kind, said), code);
    for (const [kind, said] of [
      ["contact", "pat@quay.example"],
      ["locality", "94601"],
      ["locality", "Ropewalk, Harbor Town"],
      ["birth", "1970-05-01"],
    ] as const)
      value(await fact(kind, said));
  },

  // canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
  "a person as of a date gathers the posts held then, the facts valid then and what binds them, or why not": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    await line(w, pat, office, { valid: days("2020-01-01", "2025-01-01") });
    await line(w, pat, office, { valid: days("2010-01-01", "2011-01-01") });
    await wrote(w, recordPersonFact, {
      person: pat,
      kind: "birth",
      value: "1970",
      valid: days("1970-05-01", "1970-05-01"),
      cites: onPage(doc),
    });
    await wrote(w, recordPersonFact, {
      person: pat,
      kind: "name",
      value: "Patricia Lee",
      valid: days("2000-01-01", "2010-01-01"),
      cites: onPage(doc),
    });
    w.bindings.set(pat, [{ obligation: "OBL-2026-0001" as never, as: "obligor" }]);
    const read = await looked<unknown, PersonAt, string>(w, personAt, { person: pat, at: "2022-01-01" });
    assert.equal(read.lines.length, 1);
    assert.deepEqual(
      read.facts.map((one) => one.kind),
      ["birth"],
    );
    assert.deepEqual(read.bound, [{ obligation: "OBL-2026-0001", as: "obligor" }]);
    const unbound = await world(s, { bindingReader: false });
    const kim = await entity(unbound, "person", "Kim Ray");
    const none = await looked<unknown, PersonAt, string>(unbound, personAt, { person: kim, at: "2022-01-01" });
    assert.deepEqual(none.bound, { undetermined: "obligations_unread" });
    refusedWith(await act(w, personAt, { person: office, at: "2022-01-01" }), "entity_refused");
    refusedWith(await act(w, personAt, { person: pat, at: "never" }), "date_malformed");
  },

  // canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a person as of a date read past the fan-out bound says it was cut, and holds no line the caller may not see": async (
    s,
  ) => {
    const w = await world(s);
    const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Seat 1")];
    await line(w, pat, office, { basis: { passage: onPage(document(w, true)) } });
    await legistar(w, pat, "P-1");
    const row = (key: number) => ({
      kind: "holds",
      from: pat,
      to: office,
      role: null,
      capacity: "elected",
      valid: days("2020-01-01", "2025-12-31"),
      system: "person",
      key: `term-${key}`,
      identifier: "P-1",
    });
    for (const start of [0, 500])
      await wrote(
        w,
        importSourceLines,
        { rows: Array.from({ length: 500 }, (_, i) => row(start + i)) },
        w.ctx.scheduler,
      );
    const read = async (ctx: typeof w.ctx.ann) => {
      const at = await looked<unknown, PersonAt, string>(w, personAt, { person: pat, at: "2022-06-01" }, ctx);
      return [at.lines.length, at.truncated];
    };
    assert.deepEqual(
      [await read(w.ctx.ann), await read(w.ctx.bo)],
      [
        [1000, true],
        [1000, false],
      ],
    );
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:4nb9x3 — People, members and sources are three regimes, kept apart
  // canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
  "a source link is read only by the members it names; a later link of the pair governs": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    w.sources.set("SRC-2026-0001", ["ann"]);
    const link = (fields: Record<string, unknown>) => ({
      source: "SRC-2026-0001",
      person: pat,
      evidence: "Their own account.",
      sight: ["ann", "bo"],
      ...fields,
    });
    refusedWith(await act(w, linkSourceToPerson, link({ source: "SRC-2026-0002" })), "source_unknown");
    refusedWith(await act(w, linkSourceToPerson, link({}), w.ctx.bo), "source_unknown", "a source Bo may not see");
    refusedWith(await act(w, linkSourceToPerson, link({ person: "ENT-2026-9999" })), "entity_refused");
    refusedWith(await act(w, linkSourceToPerson, link({ evidence: " " })), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const address = "https://db.example.com/?q=jane doe";
    refusedWith(await act(w, linkSourceToPerson, link({ evidence: address })), "text_malformed");
    refusedWith(await act(w, linkSourceToPerson, link({ sight: [] })), "arguments_malformed");
    refusedWith(await act(w, linkSourceToPerson, link({}), w.ctx.sessionless), "not_a_member");
    await wrote(w, linkSourceToPerson, link({}));
    await wrote(w, linkSourceToPerson, link({ evidence: "Heard again." }));
    const latest = await wrote(w, linkSourceToPerson, link({ sight: ["ann"], evidence: "Confirmed." }));
    assert.equal(latest.evidence, "Confirmed.");
    const read = (ctx: typeof w.ctx.ann, ask: Record<string, unknown>) =>
      looked<unknown, readonly SourceLinkHeld[], string>(w, sourceLinksOf, ask, ctx);
    assert.equal((await read(w.ctx.ann, { source: "SRC-2026-0001", person: null })).length, 1);
    assert.equal((await read(w.ctx.ann, { source: null, person: pat })).length, 1);
    assert.deepEqual(await read(w.ctx.bo, { source: null, person: pat }), [], "Bo was dropped from the sight");
    assert.deepEqual(await read(w.ctx.admin, { source: null, person: pat }), []);
    assert.deepEqual(await read(w.ctx.assistant, { source: null, person: pat }), []);
    refusedWith(await act(w, sourceLinksOf, { source: null, person: null }), "arguments_malformed");
    const unread = await world(s, { sourceReader: false });
    const kim = await entity(unread, "person", "Kim Ray");
    refusedWith(await act(unread, linkSourceToPerson, link({ person: kim })), "sources_unreadable");
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "expunging a claim, a fact or a source link leaves nothing to read; a ground must be complete": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const a = await entity(w, "person", "Pat Lee");
    const b = await entity(w, "person", "P. Lee");
    const c = await wrote(w, claimIdentity, claim(a, b));
    const { fact } = await wrote(w, recordPersonFact, {
      person: a,
      kind: "name",
      value: "Pat Lee",
      valid: days(null, null),
      cites: onPage(doc),
    });
    w.sources.set("SRC-1", ["ann"]);
    await wrote(w, linkSourceToPerson, { source: "SRC-1", person: a, evidence: "x", sight: ["ann"] });
    refusedWith(
      await act(w, expungeOfPerson, { item: { fact }, ground: { ground: "court_order", order: "" } }),
      "ground_incomplete",
    );
    refusedWith(
      await act(w, expungeOfPerson, { item: { fact }, ground: { ground: "confidential" } }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(
      await act(w, expungeOfPerson, { item: { claim: "IDC-none" }, ground: { ground: "confidential" } }),
      "claim_unknown",
    );
    refusedWith(
      await act(w, expungeOfPerson, { item: { fact: "PFA-none" }, ground: { ground: "confidential" } }),
      "fact_unknown",
    );
    refusedWith(
      await act(w, expungeOfPerson, { item: { source: "SRC-2", person: a }, ground: { ground: "confidential" } }),
      "source_unknown",
    );
    refusedWith(
      await act(w, expungeOfPerson, { item: { thing: 1 }, ground: { ground: "confidential" } }),
      "arguments_malformed",
    );
    const demand = (demandKind: string, named = "No. 5") =>
      ({ ground: "lawful_demand", demandKind, demand: named }) as const;
    refusedWith(await act(w, expungeOfPerson, { item: { fact }, ground: demand("takedown") }), "demand_kind_unlisted");
    refusedWith(await act(w, expungeOfPerson, { item: { fact }, ground: demand("takedown", "") }), "ground_incomplete");
    for (const item of [{ claim: c.id }, { fact }, { source: "SRC-1", person: a }])
      await wrote(w, expungeOfPerson, { item, ground: demand("records_subpoena") });
    assert.deepEqual(await looked(w, personFactsOf, { person: a }), []);
    assert.deepEqual(await looked(w, sourceLinksOf, { source: "SRC-1", person: null }), []);
    const cluster = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: a });
    assert.deepEqual("records" in cluster ? cluster.records : null, [a]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while any hold stands, or it cannot be told, nothing here is expunged as confidential, and under an order it is":
    async (s) => {
      const standing = { now: true as boolean | null };
      const w = await world(s, { holds: async () => standing.now });
      const doc = document(w);
      const a = await entity(w, "person", "Pat Lee");
      const { fact } = await wrote(w, recordPersonFact, {
        person: a,
        kind: "name",
        value: "Pat Lee",
        valid: days(null, null),
        cites: onPage(doc),
      });
      const confidential = { item: { fact }, ground: { ground: "confidential" } } as const;
      refusedWith(await act(w, expungeOfPerson, confidential), "hold_in_place");
      standing.now = null;
      refusedWith(await act(w, expungeOfPerson, confidential), "hold_unknown");
      standing.now = true;
      await wrote(w, expungeOfPerson, { item: { fact }, ground: { ground: "court_order", order: "Order 14" } });
      assert.deepEqual(await looked(w, personFactsOf, { person: a }), []);
    },
});
