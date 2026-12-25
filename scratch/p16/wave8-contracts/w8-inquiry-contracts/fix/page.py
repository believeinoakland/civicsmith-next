p='/home/user/w8-inquiry-contracts/docs/engineering/slices/port/owed/w8-inquiry-contracts.md'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
import sys
S=sys.argv[1:]  # f b ×4
f=lambda x:f"{int(x):,}"
r("| 65,448 | 67,018 |",f"| {f(S[0])} | {f(S[1])} |"); r("| 42,616 | 44,535 |",f"| {f(S[2])} | {f(S[3])} |")
r("| 72,312 | 74,272 |",f"| {f(S[4])} | {f(S[5])} |"); r("| 72,233 | 74,891 |",f"| {f(S[6])} | {f(S[7])} |")
r("Each piece has one checker. `slice/citing` is 109 bytes under the 75,000: if its binding comes out longer it has two, and the halves part at the section \"accounts of the support\".",
f"`slice/citing`, over 75,000 bytes bound, has two checkers, and the halves part at the section \"accounts of the support\". The others have one each. `slice/question-reading` is {75000-int(S[5])} bytes under: if its binding comes out longer it has two as well, parted at \"reading strength\".")
r("178 read as they did","166 read as they did"); r("The other 50 are changed as said under \"Met\".","The other 62 are changed as said under \"Met\".")
r("passed on by `slice/inquiry` (39 items) and `slice/citing` (3)","passed on by `slice/inquiry` (39 items, and the new `QuestionOver`) and `slice/citing` (3)")
r("  - C5, `nh6bnf90p`: `slice/question-reading`, `LegUncitable`; `slice/citing`, the argument `limited`.",
"  - C5, `nh6bnf90p`: `slice/question-reading`, `LegUncitable`; `slice/citing`, the argument `limited`, on `narrowLeg` too, where it speaks of the leg narrowed.")
r("`writeVersion` and `LegIn`; `writeHeld` refuses to write such a leg unmarked.",
"""`writeVersion` and `LegIn`; `writeHeld` refuses to write such a leg unmarked. What follows from it:
    - A thing is a hunch in both roles or in neither (`hunchOwed`). None becomes a hunch beside a leg on the same thing that is none (`held_unmarked`), and `clearHunch` clears the thing, in both roles and for what was withdrawn. *Tradeoff:* to make a hunch of a thing cited in both roles, a member withdraws one leg, changes the other and puts the first back.
    - A leg put back, narrowed or moved onto such a thing becomes a hunch, and wherever one becomes so a letter stated on it comes off.
    - A version older than the hunch, which has that thing as evidence, is neither accepted nor concluded on (`hunch_uncleared`), and `VersionStanding.unmarkedHunch` tells a project of it. *Tradeoff:* the member writes another version first, which is one act.""")
r("`slice/question-reading` shows them.","`slice/question-reading` shows them. Why a question was set aside, or a version moved, is `null` once expunged.")
r("- `ne355a6s9`, `n967ph92p`",
"""- What no design named, and the papers now say:
  - A leg changed where it stands cites nothing new (`standing` of `LegToJudge`), so one on what was since dismissed, removed or limited can be changed, or cleared, like any. It keeps how the thing stood when it was cited, by which what became of it is still told.
  - An act within another package's transaction judges a carried leg by `citableStill`, which takes the leg itself.
  - An act of a member's whose words would make the question longer than the record holds answers `question_over`, where it adds neither a leg nor a version.
  - The statements of a project's lens come off by `writeHeld` itself as a question opens, by `takeUpForTeam` too, and the change is told, so that a search's letters follow.
  - The parts of a question surfaced in a member's own private matter have that member for their asker, whoever divides it.
  - A suggestion held to a hidden project is unknown to whoever may not read that project, by its id too, and its expunging has a line of the history which that project alone sees. *Tradeoff:* an expunging that names nothing else leaves the rest of the question's past as it is.
  - A suggestion set aside is read by every read that takes a version, as `versionsOf` lists it.
- `ne355a6s9`, `n967ph92p`""")
r("and refuses `person_unacknowledged`.","and refuses `person_unacknowledged`, `hunch_uncleared` and `question_over`.")
r("`slice/projects` calls `drawingsAllTold` once its rebuild has told every drawing, takes `limited` in `conclude`,","`slice/projects` calls `drawingsWillBeTold` in its start and `drawingsAllTold` once its rebuild has told every drawing; takes `limited` in `conclude`, and refuses `hunch_uncleared` there and wherever it comes to stand on a version whose standing says `unmarkedHunch`;")
r("  and drops what it wrote about quiet waits." if "  and drops what" in s else " and drops what it wrote about quiet waits."," and drops what it wrote about quiet waits.")
r("`questionBegun` to publication.","`questionBegun` to publication. `startQuestionReading` takes the reader of who may contribute, for `settleFlag`.")
r("the new refusals `drawings_untold`,","the new refusals `held_unmarked`, `question_over`, `drawings_untold`,")
r("`target_limited` and `person_unacknowledged` where they are new;","`target_limited`, `hunch_uncleared` and `person_unacknowledged` where they are new;")
r("The arguments that are new in `writeVersion`, `moveVersion`,","The arguments that are new in `writeVersion`, `moveVersion`, `narrowLeg`,")
r("a screen that concludes gives both.","a screen that concludes gives both, and one that narrows gives `limited` once the member has said so.")
r("`question-keeping` 65 (67 bound), `inquiry` 43 (45), `question-reading` 72 (74), `citing` 72 (75)",f"`question-keeping` {round(int(S[0])/1000)} ({round(int(S[1])/1000)} bound), `inquiry` {round(int(S[2])/1000)} ({round(int(S[3])/1000)}), `question-reading` {round(int(S[4])/1000)} ({round(int(S[5])/1000)}), `citing` {round(int(S[6])/1000)} ({round(int(S[7])/1000)}, two checkers)")
r("- `drawings_untold` is set only by a copy put back and ended only by `drawingsAllTold`. Until `slice/projects` has its code nobody calls it, so no question can be set aside in such a copy. Nothing is installed before then.",
"- `slice/inquiry`: `inquiryRebuild` marks the drawings untold only where a package has said that it tells them (`drawingsWillBeTold`), and `drawingsAllTold` ends that. Until `slice/projects` has its code no project draws on anything, nobody says so, and nothing is refused.")
r("- `slice/citing`: `carry` is one function,","- `slice/question-reading`: `citableStill` judges a carried leg with no `LegJudged`, and is the one judge that `acceptOwnVersion` and `concludeFor` have. `question-letters` goes upward from a question as many steps as a reading goes down.\n- `slice/citing`: `carry` is one function,")
r("the rest go to `expungeHeld`, in one transaction, under one `askHold`.","the rest go to `expungeHeld`, in one transaction, under one `askHold`. The removal of a suggestion held to a hidden project is a call of its own, with `over`.")
r("and writes by `writeHeld` or `openHeld` once.","and writes by `writeHeld` or `openHeld` once. `changeLeg` and `clearHunch` ask `judgeLeg` with `standing`, for the letters alone, and keep `LegStood`.")
open(p,'w').write(s)
