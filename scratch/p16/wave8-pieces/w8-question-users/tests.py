def sub(p,a,b):
    s=open(p).read(); assert s.count(a)==1,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
sub('packages/edge/words/src/words/remedies.ts','''  conclude_question: { question_aside: "Reopen the question, then conclude it." },
''','''  conclude_question: {
    hunch_uncleared: "Write another version from this one, in which that stays a hunch, and conclude on that.",
    question_aside: "Reopen the question, then conclude it.",
  },
''')
sub('packages/slice/inquiry/test/workers/versions.cases.ts','''  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:711200''','''  // canon:crekvg — Clearing a hunch means the case still holds without it
  "an account older than a hunch is not concluded on, and one written from it holds that as a hunch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one, two } = await asked(w);
    await w.version(question, "old", { claim: CLAIM });
    await w.done("ann", C.moveVersion, { question, version: "old", to: "accepted", reason: null });
    const { basis } = await w.shown(question);
    const was = basis.legs.find((leg) => leg.leg === one)?.at ?? "";
    const stated = { capture: null, connection: null };
    const change = { question, leg: one, was, role: "supports" as const, stated, hunch: true, note: "A guess." };
    await w.done("ann", C.changeLeg, { ...change, drafted: null, reason: "Nobody saw it." });
    const concluding = async (version: string) => ({
      question,
      seen: await w.seen(question),
      version,
      falsifier: { none: true as const },
      drafted: null,
    });
    assert.equal(await w.refused("ann", C.concludeQuestion, await concluding("old")), "hunch_uncleared");
    await w.version(question, "new", { derivedFrom: "old", legs: [one, two], claim: CLAIM });
    const { basis: written } = await w.done("ann", C.readVersion, { question, version: "new" });
    assert.deepEqual(
      written.legs.map((leg) => [leg.leg, leg.hunch]),
      [
        [one, true],
        [two, false],
      ],
    );
    assert.equal((await w.done("ann", C.concludeQuestion, await concluding("new"))).conclusion.claim, CLAIM);
  },
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:711200''')
P='packages/slice/contradiction/test/workers/questions.cases.ts'
sub(P,'import { concludeQuestion, divideQuestion } from','import { changeLeg, concludeQuestion, divideQuestion } from')
sub(P,'''    await w.version(question, "silent", null);
    assert.equal(await refused({ version: "silent", seen: await seen() }), "claim_missing");
''','''    await w.version(question, "silent", null);
    assert.equal(await refused({ version: "silent", seen: await seen() }), "claim_missing");
    const [side] = (await w.done("ann", readQuestion, { question })).basis.legs;
    if (side === undefined) assert.fail("no leg");
    const { leg, at: was, role } = side;
    const change = { question, leg, was, role, stated: { capture: null, connection: null }, note: "A guess." };
    await w.done("ann", changeLeg, { ...change, hunch: true, drafted: null, reason: "It may be another ledger." });
    assert.equal(await refused({ seen: await seen() }), "hunch_uncleared");
''')
# the page
D='docs/engineering/slices/port/owed/w8-question-users.md'
sub(D,'''- `slice/contradiction-acts`: passes `QuestionOver` on with the other refusals of `concludeCandidate`.
''','''- `slice/inquiry`, on `main` still the one that concludes: what `concludeCandidate` promises had to be true there. `concludeQuestion` and `concludeFor` refuse a version that has as evidence what the question now holds as a hunch (`hunch_uncleared`), and a conclusion too long for the question as `question_over`, which was `text_malformed`; `writeVersion` writes such a leg as a hunch, by which the member goes on (`nmrthqe10`). All three as `slice-citing.ts` has them.
- `slice/citing`: passes `QuestionOver` on.
''')
sub(D,'''- `edge/words`: `question_over` is declared by `slice/contradiction` today. Once `slice/question-keeping` declares it too, `SAME_CONDITION` of `test/read.ts` names both; it is one condition, and one sentence serves. A word''','''- `edge/words`: a word''')
sub(D,'''- `slice/contradiction`: nothing. `QuestionOver` stays declared in its contract until wave 9, whose paper takes it from `slice/inquiry`; `target_limited`''','''- `slice/contradiction`: nothing. `target_limited`''')
sub(D,'''- `slice/contradiction` `concludeCandidate`, `QuestionOver` -> none''','''- `slice/inquiry` `concludeQuestion`, `concludeFor`, `QuestionOver`, `HunchUncleared`, `writeVersion` -> none: `slice/contradiction` and `edge/words` are in step here, and the pieces' papers say the same.
- `slice/inquiry` * -> none: the other items are as they were.
- `slice/citing` `QuestionOver` -> none: it is only passed on.
- `slice/citing` * -> none: the other items are as they were.
- `slice/contradiction` `concludeCandidate` -> none''')
sub(D,'''- `slice/contradiction-acts` `QuestionOver` -> none: it is only passed on, and nobody takes it from there yet.
- `slice/contradiction-acts` * -> none: the other items are as they were.
''','')
