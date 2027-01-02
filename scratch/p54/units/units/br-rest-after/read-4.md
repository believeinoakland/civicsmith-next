# Reading 4: 9c6a8ff729 (natqnx4sn) and 468150c759 (seven buttons)

## The rule
It was the wrong way round: words asked counted unless a later clause was seen to answer, so each answer not foreseen passed.
Turned round. Words only asked count where EVERY part of the sentence (between marks, and/but/so/because ...) is one of:
- team asks or doesn't know whether X; team looks or asks for THING; team asks "X?"; it is open whether X;
- team or archive finds no THING; THING was not found;
- what the team did to ask, no answer came, it is open, we were referred to somebody, a word of order, one more thing looked for (`PLAIN`, a closed list).
X has one verb; THING says nothing of a thing named as there. Else nothing counts as asked and the whole sentence is stated.
The way out is told in `sentence_fact_not_cited`: say it in a sentence that says nothing else. Questions and quotations of a question stay free.

## Weight 1, mended
1. Any answer with no word that points back: "We asked whether 12 boats left. The clerk agreed."
2. A denial that answers: "..., and nobody disputes it", "the clerk did not deny it" (any "not" or "no" had counted as leaving open).
3. Taken as so after `whether` without "that": "whether the mayor knew Ana took $90,000".
4. Stated before `whether`: "We know the mayor took bribes, and ask whether ...".
## Weight 2, mended
"It isn't known whether" (only "is not known" passed); "did not find it / them"; "and no mention of"; "and for the ...".
One case that the third reading let pass is refused now: "We asked how the boats left, and whether ...", since `how` takes it as so.

## Left, 3 and 4
- 3: an honest sentence with two things to say must be split in two, also where its other part is well cited. The refusal says so, but names the word asked ("12"), not the part that is in the way.
- 3: "whether the agenda was posted before the vote was taken" is refused (two verbs): "before the vote", or the question in quotation marks.
- 3: a noun, adjective, participle or unlisted verb within what was asked still takes a thing as so ("theft of $90,000"; "whether the mayor hides Ana's $90,000"). Said in the specification and at the head of asking.ts. To hold those words too would need the question's own words, which refuses plain reports; not built.
- 4: "Whether 12 boats left is not known" is refused (the other order passes).

## The seven buttons: clean
expunge_from_checks, expunge_docket_entry, expunge_imported (4 places), end_escalation: all "terminal", so the shell doesn't ask by itself; all parsers demand the reason (text; end_escalation {words, drafted}), and each `args` hands it on, which the shell checks. Every other expunging button in ui has "asked" or "none". Of all acts that hand a reason on, a script found none left whose op it could tell to be other than reasoned; for about 80 it couldn't read the op's weight, and those weren't followed up.

## Tried
About 45 sentences of mine and all of the cases, by one script that prints what is left beside (try48.mjs in the scratchpad, no test). Four made-up long texts, the longest about 30,000 words, took under 30 ms together.
## Run
test/asking.test.ts by `once`, once, green (runs/asking-read-4.txt); its code had changed. Avoidable: none.
Types green: slice/case-judging, slice/case-document, slice/filings, slice/case-checks, edge/words, tool/case-checker. origin/main not merged (43 behind).
Sentences in other packages' tests searched by grep: none seen that turns. Suites due: as left.md; slice/case-judging, tool/case-checker and edge/words changed again.
