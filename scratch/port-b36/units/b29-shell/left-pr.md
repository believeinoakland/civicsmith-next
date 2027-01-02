# The description of 1398: what isn't done yet (stopped at 400,000 tokens, 1 January 2027)
Branch claude/sm-b30-read-c; my one commit of mends is its head. Biome ran; no types and no test (comments and a page alone).

## Rulings not held against the code to the end
- 4: the count of some 260 lines is taken from the prompt, not counted; "by some browsers ..." is taken from pr-a.md.
- 14: `isStanding` (slice/question-keeping src/raised.ts) and `runMember` (slice/assistant) were not read: who is told after setting aside, after a member has left, and of a run over the whole record rests on pr-asked.md. That table was left out of pr.md.
- 8: `acknowledge_for_case` was not found under the name I searched; the other four show `reason: "none"` in one use.
- 15: held: both keys, `chosen` and `proceeding`, stand in the screens.
- 22 to 27 (Port's two branches): the code was read, of its tests nothing. "First 50 documents" and "300 characters" are not in pr.md.
- The diff of ui/find, src/told-apart.ts from its line 30 on, and the naming.ts that ui/projects, ui/action and ui/matter share were not read.
- Part C's last cases (claude/sm-b29-rest f9c3dea7e1) are not joined into this branch. By the diff's names they are six new test files, and change no old case.

## Cites not looked at
- 5cnh6y: of 144 only slice/question-keeping, app/plane compose.ts. 72p2gr: app/plane, ui and kernel/work, not the other slices. r36beb: not found/recognisers. qbsdjh: contracts and loans.ts, not the other src of ai-accounts. f49wsh: none. No case's comment was read for any entry.
- CLAUDE.md of ui/home, ui/document, ui/action, ui/matter, ui/projects: whether "imported for its types alone" still names ui/apart rightly.
- "Owes" therefore rests on these places; that `slice/determinations` owes is seen (src/determining.ts:115, "reasoned").

## Seen and not mended
- edge/words marks.ts: `reversible` says "You can undo this.", which is no longer true of every unmarked act. No screen draws it.
- substrate/time `bring_event_back` is on main since 1466, so pr.md leaves it out (44 ops, not 45). pr-d.md still has it.
- docs/engineering/slices/port/owed/b29-shell.md states `substrate/analysis` `Calculation`, which is on main already.
- The five choices by the name alone (`askChosen`, left-b.md): no notice raised. The notice on materialTitle of ui/published is nv7hw1rr3, open, not met here; `itsFile` of ui/matter: not looked up.

## ids.txt
Two rest on Port's account and the code of it, not on a reading against the notice's whole text: nbmn7yyhn (read up to its first paragraphs) and nm2620ms1 (a later edition alone; the 20 seconds never measured). Of those from br-looking only nmyakq5ef, nqvhe7y3p and ncgn9nxaj were held against what I read.

## suites.txt
- The packages whose own files differ both from main and from Port's joint head (36, without ui/shell, which runs in ci), and ui/interface, named by left-b.md and left-c.md.
- Left out, since they are as on main: substrate/calendar, norm-binding, obligations, time, ui/subjects.
- NOT worked out: the packages that only rest on a changed one. `beneathOf(root)` of tools/build-cache/src/beneath.ts gives each package's list; run it over this head with Port's and main taken in, and over Port's head, and compare. `pnpm check` names them by itself.
- ui/shell's contract gave types new fields (`Reading`, `ToKeep`, `ActOptions`, `GuideDesk`), so every ui package is to be expected, ui/subjects among them; and users of slice/question-keeping `MachineRaised`, slice/case-drafts `DraftWritten`, slice/find `FoundHere`.

## Not run
The wide types after 2fc458f86b, `canon package-keys --check --since origin/main`, `canon merged --dry-run`.
