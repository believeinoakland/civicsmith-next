V1 gap packages/slice/case-document/src/content.ts:902-905,2000-2003 (contract.ts:635-638)
"Beneath" is only `chain` minus `findings`. A leg on a published edition or another team's accepted finding (`published_case`, `imported_finding`) also puts a finding beneath the case's own; what it rests on was not looked through either (`conflictsToDisclose`: one level, no deeper). Such a finding is never in `chain`, though the document holds the leg.
Probe: own finding with only those two legs, no contradictions: neither text nor complete edition has `contradiction.beneath`. With such legs AND a chain finding (everyForm with `lease` alone), the sentence names only "finding dredging", so its list seems whole and isn't.
Breaks: task / n8k331wqm ("wherever a case has a finding beneath those that it puts forward"). g2hjvc's general sentence still stands.

V2 gap packages/tool/case-checker/src/specification.ts:118 (and 110)
The published specification's row on `contradictions` does not say how far they were looked for, nor that a finding in `chain` and not in `findings` means what it rests on was not looked through. contract.ts:635 now gives the field that meaning. Somebody with only the file and the specification can't tell it from the data. No open notice on tool/case-checker says so.
Breaks: ndm7nh; case-checker CLAUDE.md ("Change them together"); the task (its published description goes with it).

V3 standard (words) packages/slice/case-document/src/words.ts:494-496
"This case also holds findings that those it puts forward rest on: finding b; finding c." is hard to parse for a stranger. In a chain of three (a on b on c) it calls c, too, one that the case's own rest on; that c's own claim was not compared follows only if the reader works out that c is among "what these rest on in their turn".
Breaks: the task's "plain words that a reader outside the team understands".
