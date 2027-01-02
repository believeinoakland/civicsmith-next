Found by reading claude/sm-b14-binds (unit 8b, item 1240), 30 December 2026; no run was made.

Nothing here tells which offices were read as a given one for a while. `officesReadAlike` answers by the corrections that stand now, `officeReadings` goes from an office whose id the caller has, and `lastOfficeAct` says only that some office was acted on. So a package that keeps what an office is part of can't tell that another office, with lines of its own, was corrected to it and that this was taken back between two looks.

What it breaks: `4v8k5m` (a held check is void as soon as anything it covered changes, and stays void though the change is undone). In `slice/case-checks` (`isTurned` of `src/measured.ts`) a prepared case whose standard bound the body otherwise for that while isn't ended. No case can be signed on the wrong answer by it, since signing asks again; the case only stands where it should have ended.

What to do: an answer of every office that was read as this one by an act after a place given (`officesReadAlike` with a place, or beside it), from the same acts. `isTurned` then asks that in place of `alikeOf` as it stands, and `unsteadyBodies` and `turnedSince` of `slice/determinations` may ask it too.
