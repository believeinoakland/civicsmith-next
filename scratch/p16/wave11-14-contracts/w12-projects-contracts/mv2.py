s=open('s.mjs').read(); j=open('j.mjs').read(); p=open('p.mjs').read(); b=open('build.mjs').read()
def r(t,a,c,cnt=1):
    assert t.count(a)==cnt,(t.count(a),a[:90]); return t.replace(a,c)
b=r(b,'slice-question-keeping"','slice-inquiry"')
s=r(s,'''// A stance. Every row writes one entry, moves the last act (\\`Moved\\`), tells \\`slice/inquiry\\` the drawing anew with a
// number that rises, and is refused from any other state.''','''// A stance. Every row writes one entry, moves the last act (\\`Moved\\`), has \\`slice/inquiry\\` told how the drawing then
// stands, with a number that rises, and is refused from any other state.''')
s=r(s,'''//   concluded                   withdrawConclusion   open           the version stays; statements on the claim end
//''','''//   concluded                   withdrawConclusion   open           the version stays; statements on the claim end
//   any but left                applyInProject       the same       a statement on a leg, or, where it stands concluded,
//                                                                   on the claim it adopted
//''')
s=r(s,'E.LookAgain={','''E.ConclusionEntry={why:"C1: the claim is read where it is held",doc:[["its claim, word for word, `null` once expunged;","its claim, word for word, read at each reading from `slice/citing`, which holds it (`versionStanding`), and `null` once it was expunged there;"]]};
E.LookAgain={''')
s=r(s,'''one withheld from them is neither, and stays for whoever sees it. The record's flag on the stance is cleared with it."]]''','''one withheld from them is neither, and stays for whoever sees it. The record's flag on the stance is cleared with it."],
 ["the team's (`slice/understanding`)","the team's (`slice/reevaluation`)"]]''')
# purged
i=s.index('n("WordsAsked"'); 
s=s[:i]+'''n("WordsNamed",null,"`arfayn`: words that a purge withholds from everybody can still be expunged",`/** Which words are to be expunged: those that acts wrote; or those that are withheld from every member since something
 *  they are on was purged, by that thing's id. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type WordsNamed = { readonly acts: readonly string[] } | { readonly purged: string };`);
'''+s[i:]
s=r(s,'''/** What became of the acts named to be expunged, as one of the three packages of a project's answers: those whose words it
 *  holds, and those whose words it held until they were expunged. An act in neither is another's, or names nothing. */''','''/** Which words asked for one of the three packages of a project's has, by the acts that wrote them: those it holds, and
 *  those it held until they were expunged. An act named and in neither is another package's, or names nothing. */''')
s=r(s,'''a project, acts and a ground, and answers which of the acts wrote
 *  words that this package holds, or held,''','''a project, which words and a ground, and answers which of
 *  them this package holds, or held,''')
s=r(s,'''  acts: readonly string[],
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked''','''  words: WordsNamed,
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked''')
s=r(s,'''/** Takes the same with why, and removes those words,''','''/** Takes the same with why, and the acts answered as held, and removes their words,''')
s=r(s,'"WordsAsked","askStanceWords"','"WordsNamed","WordsAsked","askStanceWords"')
j=r(j,'''a project, acts and a ground, and answers which of the acts wrote
 *  words that this package holds, or held,''','''a project, which words and a ground, and answers which of
 *  them this package holds, or held,''')
j=r(j,'''  acts: readonly string[],
  ground: ExpungeGround,''','''  words: WordsNamed,
  ground: ExpungeGround,''')
j=r(j,'/** Takes the same with why, and removes those words,','/** Takes the same with why, and the acts answered as held, and removes their words,')
j=r(j,"What may not be held is removed by `expungeFromProject` of `slice/projects`, which only their writer can have remove them.","What may not be held is removed by `expungeFromProject` of `slice/projects`, at their writer's own act alone.")
p=r(p,'''it passes over what is gone already and goes on.\\n\\n"],''','''it passes over what is gone already and goes on.\\n\\n"],
 ["Takes a project, the acts whose words are to go,","Takes a project, the acts whose words are to go, or else the id of something purged,"],''')
p=r(p,'''["It asks for''','''["It asks for''') if False else p
p=r(p,'''"It asks for the password. Rung: terminal; it can never be undone."]],canonAdd:["0ww3af","21ce86"]};''','''"It asks for the password. Rung: terminal; it can never be undone.\\n\\nBy something purged go the words that are withheld from every member since: those of the stance on a question, of a report on it, and of whatever else is on that thing alone. Nobody can be shown them, so the thing is named instead. The answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the caller or names nothing: that there was nothing there, or that a hold keeps the words, is not told."]],
 codeRep:[["    readonly acts: readonly string[];\\n","    readonly what: AsData<WordsNamed>;\\n"],["  { readonly expunged: true },","  { readonly expunged: true | \\"not_said\\" },"]],canonAdd:["0ww3af","21ce86","arfayn"]};''')
open('s.mjs','w').write(s);open('j.mjs','w').write(j);open('p.mjs','w').write(p);open('build.mjs','w').write(b)
