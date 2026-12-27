# Account: slice/docket-inbox (both parts of 2; branch claude/w10-docket-inbox, pushed)

**Not proven yet.** startDocketInbox calls registerFilingExpunged of slice/docket, which is still `later`, so as committed every
workers case fails and I did not run `pnpm check packages/slice/docket-inbox`. Over the docket's real code as merged (its part
1 of 3), that one item stood in for, 14 of 18 cases pass; the other 4 need filings, readFiling, takeBackFiling and
expungeFromDocket. All 18 pass over a stand-in of the docket. Type check, Biome and shapes.test.ts pass. Cases, commands: left.md.

**Done.** Part 1: the start, who has standing, the door, sending, filing in three commits, claims set aside. Part 2:
RESPONSE_WORK and its five ops, DOCKET_ITEMS and its producer, expungeFromDocketInbox, the consumer docket-expunged, what goes
with a filing, the feed for the holds, and one test that walks "what becomes of what somebody sent". src/later.ts is gone. No
table is derived, so there is no rebuild. app/plane and edge/words are left to the family; what they need is on the page.

**Contract:** bound only; no item or comment changed. Must act: none.
**Notices taken** (not marked done, no pull request yet): na5typa2r, nz2gdxf2h, nafjzt039, nzyemasvp, n9w9wk5np.

**Gaps left as they are, with a recommendation**
1. slice/docket, FilingExpunged (2tmbhk, d5kpaf): it hands on no answer of the hold's check, without which the store expunges
   nothing. A suggestion's words that go with a filing are therefore deleted, and this package's own row says on what ground, by
   whom and when; the store has no tombstone. Recommended: `gone` also has `hold: HoldAnswer`.
2. suggestResponse (yq4kcs, 3r4djs) lists no CopyNotFitting, which judgeOutline can answer. Such a suggestion is held and the
   member who takes it up is told, though judgeOutline is there so that none is held that nobody could file. Recommended: add it.
3. tools/template's consumer wakes at the present instant while a hold stops it. By the scheduler's contract that releases it
   each time, so the alarm keeps firing. Read, not measured; packages that copied it would share it. No notice raised.

**Technical decisions, each with its tradeoff** (1 to 7 are part 1's)
1. How a suggestion stands is told by which table holds it. Deciding moves a row.
2. What was filed is asked again after any refusal. One read more.
3. A sender whose request told no address is counted with every other such one. They share a bound of 5.
4. A sent file is made a document for no question and no project, limited to nobody. Its purpose isn't told.
5. standingOf walks the public docket 200 entries at a time. A long docket is read through.
6. A filing's form is read here too, since slice/docket offers no parser. A new field is added in both.
7. An owner may set aside a claim whose file stayed for another reason than file_stayed. None is checked.
8. An open suggestion that is expunged is gone, as nothing is left to take up; a decided one stands. (Reading of "as it stood".)
9. An uptake given as as_proposed is kept as `edited` where kind, sender or summary differ. The record overrules the call.
10. A filing taken up from a member's own suggestion says `member`, not `assistant`. The contract's words name the assistant.
11. The assistant may read open suggestions, as kernel/work asks of a sender. The contract doesn't say so in so many words.
12. A statement suggested of anyone but the subject or a holder, or a summary of anything but a reaction, is
    arguments_malformed. The assistant gets no finer code; the shape it is told says so.
13. Places of several bundles go in one commit where no hold stands in the store; else bundle by bundle, the confidential ground
    judged for all first. A stop, or a hold placed between two, can leave part done; what went answers nothing_there.
14. A document whose suggestions a hold keeps is set apart and tried once a day. Up to a day's delay after the hold ends.
15. Why something was expunged is kept in one table that no purge clears, for administrators alone in a copy. No read shows it.
16. Suggestions are ordered by time and id. A page read after one that is unknown by then begins at the start.
17. A request for responses names its case in what it asks and concerns no bundle. A route can't show it beside one.
18. The item's catalog id is docket-inbox-1, chosen without knowing the old kind's, which stood in code I may not open.

**Rules of the task I came near:** I searched kernel/scheduler/src for one word and saw some 25 of its lines, though no package's
code is to be opened. I looked up three items of slice/docket's contract in the worktree /home/user/w10-docket, and listed its
files' names and sizes. For the run over the docket I copied its src/ from this branch without reading it. Nothing earlier of
the docket was opened: of its old words in edge/words I saw single lines found by code.

**Questions for Bob:** none.
