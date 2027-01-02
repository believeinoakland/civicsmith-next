# The 124 closable notices, second reading (30 December 2026, origin/main at 28b9ee32b)

123 hold (verified-ids.txt). One taken out. Read in the code; nothing run, changed or closed.

## Taken out

- `nqepvvgwv` edge/words, vkn739 (cdkaqbdxk). The codes cited are right, but three sentences of the package still say what the entry no longer does. It now has one place where a person's home address and number are published: the copy of a document that was public and itself prints them.
  - `src/words/screens.ts:12233` `screen.case.home-say`: "A published case never shows where a person lives or their telephone number." It is shown on a document not found public, but it speaks of the whole case, and a public document in the same case goes uncovered (`screen.case.home-public`, a few lines below it, says so).
  - `src/words/screens.ts:13110` `screen.docket.publish-look`: "No person's home address or phone number may be published." Shown before a filing with a document is listed, whether that document was public or not (`ui/case` src/docket-filing.ts:291).
  - `src/words/acts.ts:1838` `place_entry`: "Look first for a person's home address or phone number in its words and in what it carries: none may be published." A public document that the entry carries goes as it is.
  Asked: these three say "but in a document that anybody could get, which goes as it is", or the like. `screens.ts:13103` `screen.docket.printed-help` says it already. No other package has to change. The first reader looked at the codes alone.

## Doubts, none of which keeps a notice open

- `n2d3z7jkp`, `nz3ez7gcq` substrate/analysis (9pqt3j, 4xbafs): the comment at contract.ts:380-382 still says "measures over uses of powers" and "before and after a norm changed". The entries now also take in the acts that a duty covers, and only the norm's own days say that it changed. A comment alone: the kind's code and its words say only "Before and after". Worth mending with the next change of the file.
- `ncnt17cz3` slice/import-keeping (flaw): `outcomesInHand` hands out the act, but it never settles until a case carries the act as data (`actUnsettled`, src/findings.ts:130). What is left is written as B 1 of docs/engineering/slices/port/owed/act-named.md, Port's, and names this file.
- Several notices are held only because the entry says "not built yet" of the new sentence (4v8k5m, q0306b, zsh6r9, vcecev, e7r034, bas156). Nothing on these packages will remind whoever builds it but that line of the entry.
- Many citations of vkn739 have its old title ("... is ever published"), `ng68fxx42`'s ui/subjects among them. Not counted as work, as the first reader did.
