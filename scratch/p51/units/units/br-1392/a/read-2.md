# Second, narrow reading of claude/br-1392-a (at 11987869c8): who learns what they may not about somebody who gave a paper?
Table drawn before left.md's text was judged. "Case" is the review copy and the published edition too: both are made of the same `CopyMaterial`.
Ways: F fetched; D downloaded; O an office; N a person who may be named; W one withheld; A one said only in Add; 0 nobody; ? not said; X(..) cut from an archive that came so; R(..) a redacted copy of it. D is by its answer in Add one of O, A, 0.

| Two arrivals | Who, how, hour in a case | That somebody unnamed exists | Code at 11987869c8 |
|---|---|---|---|
| F,O,0 among themselves | the fetch's hops, else the office or the member, hours | nobody does | right |
| F + W/A/? | the fetch alone; each hour is the fetch's | never told | **file's name, address** could be W's; release and acknowledgment days before the fetch told as they were |
| O or 0 + W/A/? | the office or the member alone, its hour | never told | the same; **and Matter's words** on who and when |
| O or 0 + N | the office's or member's; hours as they are | nobody does | name of N's file was told: now not |
| N + N | the first who may be named | nobody does | right |
| N + W/A/? | N alone; days only | never told | **custody gave the bringer and the day of the first arrival, W's too; W's signed account; W's file name** |
| W/A/? among themselves | "Withheld", the day, no bringer's hour | told, as it must be | right; the file's name is told, and the owner who signs is told to read it (below) |
| X(W) beside O | the office by itself, nothing of an archive | never told | receipt right; **the name in W's archive, `cutFromServed` by the archive's address** |
| X(W) + X(O) | the office's archive | never told | the same |
| R(any) | as the original's ways; "the team" where the copy's own hop is all | as the original | **the name falls back on the original's: now by its told arrivals** |

| Who reads | What | Judged |
|---|---|---|
| Docket | nothing outside of who gave; inside, arrivals the call may see | right; `no_one`'s sentence for the lander |
| Matter, outside | from whom and the day | went by `isSourceUnnamed`, `false` beside an office: mended |
| Matter, inside | that words aren't asked since a source isn't named | below, open 1 |
| Document's page, may see the archive | each arrival, what was written | right |
| Document's page, may not | `originUnseen`, nothing | right; `officeGiven` too |
| A copy put back, part closed | all stated reads `unstated`: a case withholds | Matter's words went outside: mended |

## Found at 11987869c8
1. Weight 1. A document's name and address in a case were those of its first arrival, whoever's. Four places read them (materials, titleOf, left-out, unfree), and case-evidence judged by them whether an archive's copy is missed.
2. Weight 1. Of a source who may be named beside one who isn't, a case told who brought in the FIRST arrival and its day, and every signed account. The mend of 11987869c8 was for `no_source` alone.
3. Weight 1. Matter's agreed words on who handed a paper over, and when, went outside where an office, or nobody, gave the same bytes as somebody withheld.
4. Weight 2. The day a scan hold was released, and when an owner acknowledged a document, before the arrival told: that the team had it from somebody else.
5. Weight 2. A copy put back with a part closed: Matter's words went outside though the source may have been stated and unnamed (left.md's point).
6. Weight 2. An arrival that no receipt states (read-1, 10) was read by the receipt of the one before it: its words, and its "an office gave it".
7. Weight 3. A test's account scenario in the task: a signed account is shown only of a member who captured the document or vouches, so beside a fetch and not beside an office alone.

## Made one
- `intake/sources` `Attribution.called` (src/called.ts): name, address, whether cut back, whether cut from a served archive, by the arrivals a case tells of. case-evidence and the four places of case-checks ask it alone.
- `HandedIn` is answered of a named source too; `toldBy`/`asItCame` in case-checks go by it for every source that isn't withheld.
- `mayTellHanded` (intake/sources): the one judge of Matter's words outside, through `offices.mayTell`. `isSourceUnnamed` stays for what is asked of members inside.
- `receiptSays` (origin.ts): the one reader of an arrival's receipt, by `Arrived.stated` of intake/capture.

## Decided
- Only withheld arrivals: the owner who signs is shown already, in the notice of what only a reader can judge ("The title of the document", `document_title`), that the title is theirs to look at. Nothing more is built, and no notice is due.
- intake/capture's contract had to grow by two fields of `Arrived` (`stated`, `name`), its prose shortened by as much: 99,995 bytes.
- The other open points of left.md: Matter's words after a put-back, and the arrival that no receipt states, are mended. Matter's `closed` inside the team stays open (left.md).

## Ran
given-by-office and how-it-came once each, passed (once2-*.txt). Types are green but for app/plane, whose lines are the lander's. No suite.
