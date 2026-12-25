f='/home/user/p16-copies-declared/packages/substrate/people/test/workers/locked.cases.ts'
s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r('''    assert.equal(there.expungings(), counted);
''','''    assert.equal(there.expungings(), counted);
    const [first] = there.seen(w.ctx.bo) as readonly [LockedRow];
    const altered = { ...first, row: { ...first.row, source: "SRC-9" } };
    assert.equal(there.putBack([altered], OPENED), 1, "another link under an id held here is left out");
''')
r('''    const [first] = bo;
    assert.equal(there.putBack([...bo, { ...(first as LockedRow), row: { link: "no id" } }], OPENED), 1);
''','''    assert.equal(there.putBack([...bo, { ...first, row: { version: "no id" } }], OPENED), 1);
''')
i=s.rindex('});')
s=s[:i]+'''
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "whoever could read a link expunged keeps it out by their own part, and nobody else is told that there was one":
    async (s) => {
      const { w: from, pat, link } = await linking(s);
      await link("SRC-1", "Bo's alone.", ["bo"], from.ctx.bo);
      const { seen } = peopleLocked(from.people);
      const early = seen(from.ctx.bo);
      await link("SRC-1", "Ann's alone.", ["ann"]);
      const hidden = String(early[0]?.key);
      assert.ok(!JSON.stringify(seen(from.ctx.ann)).includes(hidden));
      await wrote(from, expungeOfPerson, { item: { source: "SRC-1", person: pat }, ground: UNLAWFUL });
      const [ann, bo] = [seen(from.ctx.ann), seen(from.ctx.bo)];
      assert.equal(ann.length, 1);
      assert.ok(!JSON.stringify(ann).includes(hidden));
      assert.deepEqual(
        bo.map(({ key }) => key),
        [hidden],
      );

      await s.storage.deleteAll();
      const w = await world(s);
      const there = peopleLocked(w.people);
      for (const part of [bo, early]) assert.equal(there.putBack(part, OPENED), 0);
      assert.deepEqual(await linksOf(w, pat, w.ctx.bo), []);
      assert.deepEqual(there.seen(w.ctx.bo), bo, "a further copy is told so too");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "parts opened in either order leave the same link governing, which can be expunged": async (s) => {
    const { w: from, pat, link } = await linking(s);
    const { seen } = peopleLocked(from.people);
    const item = { source: "SRC-1", person: pat };
    await link("SRC-1", "Bo's, earlier.", ["bo"], from.ctx.bo);
    const earlier = seen(from.ctx.bo);
    await wrote(from, expungeOfPerson, { item, ground: UNLAWFUL }, from.ctx.bo);
    await link("SRC-1", "Ann's, later.", ["ann"]);
    const later = seen(from.ctx.ann);
    await wrote(from, expungeOfPerson, { item, ground: UNLAWFUL });
    const said = seen(from.ctx.ann);
    for (const parts of [
      [later, earlier, said],
      [said, later, earlier],
    ]) {
      await s.storage.deleteAll();
      const w = await world(s);
      for (const part of parts) assert.equal(peopleLocked(w.people).putBack(part, OPENED), 0);
      assert.deepEqual(await linksOf(w, pat, w.ctx.ann), []);
      const read = await linksOf(w, pat, w.ctx.bo);
      assert.deepEqual(
        read.map((one) => one.evidence),
        ["Bo's, earlier."],
      );
      await wrote(w, expungeOfPerson, { item, ground: UNLAWFUL }, w.ctx.bo);
      assert.deepEqual(await linksOf(w, pat, w.ctx.bo), []);
    }
  },
});
'''
s=s.replace('    const ground = { ground: "unlawful_to_hold" } as const;\n','').replace(', ground });',', ground: UNLAWFUL });')
r('const OPENED =','const UNLAWFUL = { ground: "unlawful_to_hold" } as const;\nconst OPENED =')
open(f,'w').write(s)
