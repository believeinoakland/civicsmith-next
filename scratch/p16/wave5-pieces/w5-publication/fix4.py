R='/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/'
exec(open(R+'fix1.py').read().split("D='packages")[0])
sub('packages/slice/public-docket/test/workers/documents.cases.ts',[
('foreseeEntry(w.docket, ending, ANA_M, { brings: REPORT })','foreseeEntry(w.docket, ending, ANA_M, { brings: documentOf(file("ending")) })')])
Q='packages/slice/publication/test/workers/'
s=open(Q+'documents.cases.ts').read()
k=s.index('  "each document of an edition deleted as unlawful')
i=s.rfind('\n\n',0,k)+2
new='''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive that the record learns of after the order is withheld at the next firing": async (state, env) => {
    const w = await world(state, env);
    const one = newCase(w);
    await publish(w, caseOf(one));
    const zipped = "the lease, zipped";
    await place(w, one, response(zipped));
    const by = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: LEASE }])) };
    await runCaseFiles(w);
    value(await readPublishedFile(w.publication, file(zipped), whole));
    w.now.archives.set(LEASE, [file(zipped)]);
    await runCaseFiles(w);
    refused(await readPublishedFile(w.publication, file(zipped), whole), "file_withheld", { order: by });
  },

'''
s=s[:i]+new+s[i:]
if '  LEASE,\n' not in s: s=s.replace('  LEASE_ID,\n','  LEASE,\n  LEASE_ID,\n',1)
open(Q+'documents.cases.ts','w').write(s)
sub(Q+'publish.cases.ts',[
('''    await assert.rejects(readyEdition(w.publication, w.ctx, verified as unknown as ClearedEdition), TypeError);
  },
''','''    await assert.rejects(readyEdition(w.publication, w.ctx, verified as unknown as ClearedEdition), TypeError);

    // An entry that another record's docket cleared brings no file here.
    const of = newCase(w);
    await publish(w, caseOf(of));
    const another = startPublicDocket(w.docketGiven);
    const held = { project: PROJECT, newest: sha256("theirs"), publishedAt: [now(w)] };
    const theirs = { caseHeld: () => held, carrying: () => [], isGoing: () => false } as unknown as EditionsAsked;
    value(registerEditions(another, theirs));
    const entry = value(await clearingEntry({ ...w, docket: another }, entryOf(w, of, response())));
    await assert.rejects(carryFile(w.publication, entry, file(REPLY), bytesOf(file(REPLY))), TypeError);
  },
'''),
])
