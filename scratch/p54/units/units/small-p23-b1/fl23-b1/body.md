When a member concludes, Civicsmith now asks whether the conclusion is a finding against an office, and keeps the answer with the conclusion (`ghfdbc`, `3w90h4`; harvest map §6 item 904, Bob, 26 December 2026). This is one unit of three: `slice/case-facts` has the published form already (`fl23-b2`), and `slice/case-checks` is to state the answer in it.

**What it does**
- `slice/basis`: the form of the answer, a no; or a yes that names the office, the legs that say what it had to do and what it did, the cause, the effect and the action recommended (`OfficeAnswer`, `readOfficeAnswer`). `OfficeKept` is what a conclusion keeps; `not_asked` stands only on a conclusion older than this, and is never read as a no.
- `slice/citing`: `againstOffice` tells whether it is asked, the offices found, and, for each leg, the rule and the act side by side with what bears on whether the rule applied. `judgeOfficeAnswer` and `officeAsked` serve the packages above; `registerOfficeFinder` is the slot. `concludeQuestion` and `concludeFor` refuse without an answer where one is due, and ask again about a yes that names no rule where a leg is on one that binds the office or may, or on a duty it owes (`office_duty_unnamed`).
- `slice/project-stances`, `slice/question-keeping`, `slice/question-reading`: keep the answer, show it, and expunge its words. It is `withheld` whole from a reader who may not see something that it names.
- `slice/contradiction-acts`: `concludeCandidate` owes the answer. `ui/document`: the screen Two documents in tension shows rule and act, and asks with neither answer chosen.
- `app/plane` (`src/offices.ts`): the finder, over norms, obligations, events and money. `edge/words`: the words.

**How it was checked**
`pnpm check` with no failure on `slice/citing`, `slice/contradiction-acts`, `slice/contradiction`, `app/plane`, `ui/document`, `edge/words`, `slice/basis`, `slice/project-stances`, `slice/question-keeping` and `slice/question-reading`; after the merge of `main`, on `app/plane`, `edge/words` and `slice/contradiction`, and a type-check of everything; after the last commit, on `slice/citing`, `app/plane` and `edge/words`. A blind reading found ten flaws, all fixed. The fixes were read again before landing, which found one more, fixed too: an act done by a person, or by nobody named, was told as no office's, and now counts as what can't be told, so an answer is due. That mend was read by another worker before landing, who added the asking again about a yes with no rule named, which `fl23-b2` asks of `slice/citing` and `slice/project-stances`; nobody but its writer has read that last commit.
By no test: a figure from a table's row, a norm whose text isn't held, a contract's commitment, a linked use of a power, and money that an office paid read at a passage.

**Contract changes, and who must act**
- `slice/project-stances` `conclude`, `ConclusionEntry` -> `slice/case-checks`: state the answer in `findingStated`, as `docs/engineering/slices/port/owed/fl23-b1.md` says. The merge raises that one notice, and the last unit of the three takes it.
- `slice/citing` `concludeQuestion`, `concludeFor`; `slice/contradiction-acts` `concludeCandidate`; `slice/question-keeping` `ConclusionMade`; `slice/question-reading` `OwnConclusion`, `conclusionRead` -> none: every caller is in step here. `slice/basis` and the rest of `slice/citing` are new -> none.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **How a conclusion is asked whether it is against an office** (26 December 2026). Under item 904. (1) One read and one judge in `slice/citing` serve a question's own conclusion and a project's. (2) *Reading* of `ghfdbc`: it is asked over a law, a policy, a standard or an occurrence of a duty; over a passage that the record reads a rule, a duty or an office's act from; and over a question whose own conclusion rests on one, to 100 questions beneath. (3) What can't be told is asked all the same, and the member is told that something couldn't be: a calculation, a connection, a finding from elsewhere, a leg withheld, an act by a person or by nobody named. *Tradeoff:* some conclusions are asked over nothing. (4) *Reading* of `hq9mq7`: a public body counts as an office. One whose sector nobody stated is offered too, and the member judges. (5) A yes needs the office, a leg for what it did and an action; the cause and the effect may be left out. *Tradeoff:* a member with nothing to recommend can't say yes. (6) A conclusion older than this says `not_asked`, never no. (7) An answer that names a leg kept from its reader is withheld whole, since its words tell of what the leg rests on. (8) A yes that names no rule is refused while a leg the member sees is on a rule that binds the office that day, or of which that is undetermined, or on a duty it owes, since the case would be held back for saying that none is cited. *Tradeoff:* a member who holds that such a rule had no bearing has to take the leg out.

**Left open**
- The unit after this one, `slice/case-checks`; until then nothing published states the answer. The screen where a project concludes isn't built yet.
- Known faults: none.

**Notices**
- Closed by this: n26b73pzg, nqahw480a (`slice/citing`); necj4seb3, nsn49pykv (`slice/question-keeping`); ne831swm0, nx8c354we (`slice/question-reading`), all item 904's. Asking nothing of the code as it is: nbtqrtpws (`slice/contradiction-acts`), n175gtpax (`slice/contradiction`), on `nh6ewp`, the published form; ny1866w0w (`ui/document`, `5871np`), about which key goes along in a team's copy, while the screen cites the entry for words left behind.
- Landed past, on packages this changes: ntht3sm8e (`slice/contradiction-acts`) and nct1bdf11 (`slice/contradiction`), that `referencesIn` no longer keeps from the assistant what is kept inside the team. This doesn't touch that, and pull request 946, which lands next, meets both.
- Landed past, on packages this doesn't change: those of `vkn739` and `5871np`, of `slice/filings`, of `slice/case-checks` (nnp66pceb, njtd3tgv7, n9v8469zv, ng8hb8z2k, for the last unit), and of the kernel, the intake and the dimensions beneath. Four came up since: nak4cnqct (`substrate/organisations`), n3svbmjgc (`substrate/people`), n36ptdmte (`substrate/judgments`) and nzzpjxnw5 (`slice/determinations`), faults in how those keep what they hold from a reader, which this neither asks of nor touches.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
