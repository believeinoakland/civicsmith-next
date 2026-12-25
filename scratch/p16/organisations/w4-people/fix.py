import re
def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/identity.ts',
('''/** Whether two lines corroborate a name: each standing and seen, one from each record, of one corroborating kind to
 *  one entity, and each holding at its own passage's document's date. What civil time does not settle does not. */
''','''/** The lines a basis names that the call may see. One it may not see is as one not held: the claim never rests on it, so
 *  neither its grade nor who sees it later tells the member that the line is there. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const linesSeen = (state: PeopleState, ctx: CallContext, basis: ClaimBasis): readonly string[] =>
  "corroborated" in basis
    ? [basis.corroborated.fact.a, basis.corroborated.fact.b].filter((line) => lineSeen(state, ctx, line))
    : [];

/** Whether two lines corroborate a name: each standing and among those the claim rests on, one from each record, of one
 *  corroborating kind to one entity, and each holding at its own passage's document's date. What civil time does not
 *  settle does not. */
'''),
('''  basis: Extract<ClaimBasis, { corroborated: unknown }>["corroborated"],
  a: EntityId,
  b: EntityId,
''','''  basis: Extract<ClaimBasis, { corroborated: unknown }>["corroborated"],
  lines: readonly string[],
  a: EntityId,
  b: EntityId,
'''),
('''  const seen = async (id: string, from: EntityId): Promise<Line | null> => {
''','''  const seen = async (id: string, from: EntityId): Promise<Line | null> => {
    if (!lines.includes(id)) return null;
'''),
('''  basis: ClaimBasis,
  a: EntityId,
  b: EntityId,
''','''  basis: ClaimBasis,
  lines: readonly string[],
  a: EntityId,
  b: EntityId,
'''),
('corroborates(state, ctx, basis.corroborated, a, b)','corroborates(state, ctx, basis.corroborated, lines, a, b)'),
('earned(state, ctx, basis, a.id, b.id)','earned(state, ctx, basis, lines, a.id, b.id)'),
('''  const documents = documentsOf(basis);
''','''  const documents = documentsOf(basis);
  const lines = linesSeen(state, ctx, basis);
'''),
('''/** What a claim rests on: the documents its basis cites, and the lines it names as corroborating it, which earned its
 *  grade. */
''','''/** What a claim rests on: the documents its basis cites, and the lines it names that its maker could see. */
'''),
('''  const basis = json<ClaimBasis>(row.basis);
  const lines = "corroborated" in basis ? [basis.corroborated.fact.a, basis.corroborated.fact.b] : [];
  return { documents: json<string[]>(row.documents), lines };
''','''  return { documents: json<string[]>(row.documents), lines: json<string[]>(row.lines) };
'''),
('valid, documents, author, made_at) VALUES','valid, documents, lines, author, made_at) VALUES'),
('${JSON.stringify(documents)}, ${ctx.caller}','${JSON.stringify(documents)}, ${JSON.stringify(lines)}, ${ctx.caller}'),
)
sub('src/tables.ts',
('valid TEXT NOT NULL, documents TEXT NOT NULL,','valid TEXT NOT NULL, documents TEXT NOT NULL, lines TEXT NOT NULL,'),
(''' *  note, derived validity (as JSON), who made it and when, and its withdrawal. */''',''' *  note, derived validity (as JSON), the documents it cites and the lines it rests on (as JSON), who made it and when,
 *  and its withdrawal. */'''))
sub('src/sight.ts',
('held or since expunged. What names no line hides nothing. */','held or since expunged; never what is no line. */'),
('  if (by === null) return true;','  if (by === null) return false;'))
sub('src/resting.ts',
(''' *  left behind, so it adds something only while it hides the claim. */''',''' *  left behind, so it adds something only while it hides the claim. One that part of what it is seen by hides already
   *  adds each part, so that the claim it hides counts for nothing though another part goes. */'''),
('''    const stands = outsideTogether([
      ...by.documents.map((document) => (by.held ? this.#document(document) : this.#whenHeld(document))),
      ...by.events.map((event) => this.#event(event)),
    ]);
    return by.held || stands === "hidden" || stands === "goes" ? [stands] : [];
''','''    const on = [
      ...by.documents.map((document) => (by.held ? this.#document(document) : this.#whenHeld(document))),
      ...by.events.map((event) => this.#event(event)),
    ];
    if (on.includes("hidden")) return on;
    const stands = outsideTogether(on);
    return by.held || stands === "goes" ? [stands] : [];
'''))
sub('test/shapes.test.ts',(''', {
  request: `work-${"0".repeat(32)}`,
  "open_people_proposals.after": `proposal-${"0".repeat(32)}`,
});''',');'))
sub('test/workers/resting.cases.ts',
('  entity,\n  line,','  entity,\n  hiddenEvent,\n  line,'),
('''  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how a claim or''','''  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a claim that a line's event hides already is not left behind as the line's own document goes, expunged or held":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere] = [document(w), document(w)];
      const { pat, patricia, office } = await records(w);
      const event = await hiddenEvent(w, "appointment", "2020-01-01");
      const a = await line(w, pat, office, { ...from(doc), ...since(event.id) });
      const b = await line(w, patricia, office, from(elsewhere));
      await claim(w, pat, patricia, {
        corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a, b } },
      });
      assert.deepEqual(resting(w, doc), []);
      await wrote(w, expunge, { item: { line: a }, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(resting(w, doc), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how a claim or'''))
sub('test/workers/removed.cases.ts',
('''  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
''','''  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a claim naming a line its maker may not see, held or expunged, stands for them as one naming no line": async (s) => {
    const w = await world(s);
    const [open, hidden] = [document(w), document(w, true)];
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const office = await entity(w, "office", "Town Clerk");
    const basis = { passage: onPage(hidden) };
    const [held, gone] = [await line(w, pat, office, { basis }), await line(w, pat, office, { basis })];
    const b = await line(w, kim, office);
    await wrote(w, expunge, { item: { line: gone }, ground: UNLAWFUL });
    for (const a of [held, gone, "LIN-2026-unknown"]) {
      const corroborated = { a: onPage(open), b: onPage(open, 2), fact: { a, b } };
      const asked = { a: pat, b: kim, kind: "same_as", basis: { corroborated }, grade: "C", note: "One clerk." };
      const { id } = await wrote(w, claimIdentity, asked, w.ctx.bo);
      const cluster = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, w.ctx.bo);
      assert.deepEqual(
        cluster.claims.map((one) => one.id),
        [id],
        a,
      );
      await wrote(w, withdrawIdentityClaim, { claim: id, reason: "Read wrongly." }, w.ctx.bo);
    }
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
'''),
('  removedOfPerson,\n} from','  removedOfPerson,\n  withdrawIdentityClaim,\n} from'))
