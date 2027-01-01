# Item 1261, step 4: slice/register-imports and slice/wizard-scripts (paper, stage 1; no code written, nothing run)

Notices: n3v6fnjdj, nadpqm78t (register-imports); n40tqppme, ntent8925 (wizard-scripts). All four read whole. They carry the canon's new text of `5qbxm3` and `b386fv` (changes c7tt3ksvy, crxtvdq57, cmg6826pa) and ask each package that receives proposals for the five things of `kernel/work`.
RI = packages/slice/register-imports, WS = packages/slice/wizard-scripts.

## 0. Is any AI given these ops today?
- **RI: no, but the row stands.** `ofRegisters(proposeForRegisters ...)` in app/plane src/tools.ts:744 is empty while `REGISTERS_WAIT.assisted` is set (register-list src/declare.ts:39), and RI itself refuses every proposal then (`State.assistedWaits`, src/state.ts:40). So **no row has ever been held**, by anybody: nothing old has to be read. The day the wait ends, all of it is live at once, so it has to be right before.
- **WS: no.** No row in tools.ts; `SCRIPT_WORK` isn't in `WORK_TAKEN` (assisting.ts); `askForScript` isn't in `OFFERED`; ui/wizards asks neither `askForScript` nor a proposal. app/plane src/asked.ts:350 only words the request for a member. So no AI's script can be held in a team today.
- **But one is meant to be.** Canon `37g14z` (settled): a member authors a script "by asking the assistant"; `ktrr5h`: "The assistant proposes; a member confirms". owed/wizard-scripts.md lists the assistant's run for `wizard_script` as still owed by run-kinds and assistant. The op admits the assistant's class now, and ui/projects lists proposed scripts set aside. The paper of step 1 (p19/b16-why/paper.md:150) counted WS among ours: "declares its whole body: no run is given that kind today, but its forgetter is then owed too".
- **What the two WS notices then ask, and the smallest true end.** Three ends were weighed:
  - A. Take the assistant's class off `proposeScript` until its run is built. A line, but it undoes what is built, contradicts `37g14z`, and the work comes back with the run.
  - B. **Proposed: the five things, in their smallest form.** Every word of a script is the proposal itself, and every way to a proposal goes by one function (`proposalSeen`) and one list, so it is one judge, one constant, one forgetter: about 70 lines of code, no column, no table, no migration, no screen, no row in tools.ts.
  - C. The constant and the judge without the forgetter. Leaves the notices open for 25 lines.
  B closes both notices truly: what whoever gives the op later has left to do is the row, with `free: SCRIPT_FREE_WORDS`.

## 1. Every field in which a machine may send any text
### RI `RegisterProposal` (contract.ts:1275; parser declare.ts:258; judged in assisted.ts `judge`; filter by registers src/filter.ts `normalFilter`)
| Field | |
|---|---|
| why | free B |
| propose | held: closed list |
| search: registers[] | held: each looked up (`areKnown`) |
| search: filter.names[], organizations[], places[], entryKinds[] | free W |
| search: filter.identifiers[].value | free W: any text with a digit in it |
| search: filter.identifiers[].is, space | free W: held to a column only where one register is asked; of several any text passes |
| search: filter.amount.from/to, days.from/to | held to a form (a decimal; a calendar day), else `filter_malformed` |
| match: row | held: looked up (`readRow`) |
| match: heading | held: a column's of that row, but for case and outer blanks |
| match: entity | held: looked up |
| watch: register | held: looked up |
| watch: is | held: closed list |
| watch: value | free W: any text with a digit, up to `identifierChars` (as `subject.identifier` in slice/following) |
| watch: project | put in by the run where it is over one; else seen by the call |

So a search with words or a number in its filter, and every watch, is the AI's words itself; a match, and a search by days, amounts or registers alone, stands without its `why`.
### WS `ScriptProposal` (contract.ts; judged by `cleaned` and `usable`)
| Field | |
|---|---|
| script | held: looked up |
| body.name, steps[].what, why, draft | free W |
| steps[].screen | held: a screen of the interface |
| steps[].act | free W: `usable` is given no acts for a proposal (judge.ts `known`), so any text passes until a member takes it up |
| steps[].trip | held: a wizard offered |

A name is never blank, so every proposed script is `whole`. Nothing is `beside`, so thing 4 (a text of nothing) doesn't arise; a proposal without `what` or `why` stays refused (`step_unexplained`).

## 2. Every place that tells a proposal
"All": may see all that the run had read. "Not all": sees the project (and is the asker, of a search) but not all of that.
### RI
| Place | Today | After, to all | After, to not all |
|---|---|---|---|
| `openRegisterProposals`, open | whole | as today | search/watch with words: nothing; match and the rest: `why` "" |
| the same with `aside` | with reason, who, when, `taken` | as today | the same rule; another's reason `null`, one's own told; of one taken up as proposed the words are the member's and told, another's reason still `null` |
| the page's length, `next` | filled past what isn't seen | as today | filled past what isn't told too |
| `after` (a place) | `position_malformed` where unseen | as today | the same for one not told, while its words stand and once they went |
| `acceptForRegisters`, `declineForRegisters` | `proposal_unknown` where unseen | as today | the same for one not told, before anything else of it is judged, so no refusal of the act tells of it |
| `proposeForRegisters` | the new id | as today | as today: it compares with nothing held |
| `registerWordsExpungedUnderHold` | acts on a register's words | as today | internal; the AI's words get a feed of their own (4) |
| a request (`WORK_ASKED`) | told by no read | - | - |
| follows and matched rows made of one | the member's own act; neither says that a proposal was there, nor why | as today | as today |
| the assistant's own read of open ones | as a member's | the run sees its own (`runReads`) | another run isn't told |
| a run's count (`slice/assistant` read.ts) | all counted, `free` missing | all | every one of this op is left out, matches too: the count goes by the tool and not by the proposal, as with each op that has any `whole` |
| history, items, export | none | none | none |

### WS
| Place | Today | After, to all | After, to not all |
|---|---|---|---|
| `openScriptProposals`, open or `aside`, and `next` | whole, where the project is seen | as today | nothing; of one taken up after it was set aside with every word left: the script, and another's reason `null` |
| `after` | `arguments_malformed` where unseen; one whose text went is still a place | as today | none, whether its text stands or went (today it would be one again once it went: finding 3 of words-gone) |
| `acceptScriptProposal`, `setAsideScriptProposal`, their dry runs | `proposal_unknown` where unseen | as today | the same |
| `expungeScriptWords` by the proposal's id | `proposal_unknown` where unseen | as today | the same, also once its text went ("nothing_to_expunge" would tell that it stood) |
| `stillHeld` of an expunging | leaves out one not seen | as today | leaves out one not told |
| `VersionHead.began` (every read of a version, its copies and revisions) | proposal's id, machine, how taken up | as today | as today: the version is a member's, and that it began as the machine's is its label (`nzhmby`); the id answers as one not there |
| `scriptHistory` | "proposal_taken_up"; no line for a proposal's own words going | as today | as today |
| `scriptWordsExpungedUnderHold` | that words went, never of what | also of the forgetter's | internal |

Fetching sight: in RI the list waits for `isGrounded` (a read of each row) between rows. So a page is grounded first, then its rows are read again and told in one go, by one `proposalsTold` made after the last wait; else words expunged during the wait, or a sight lost, would still be told.

## 3. Acts on a proposal
**Take up, RI.** What is taken is what was told: `told.proposal`. As proposed with `why` "" passes: `judge` no longer holds a machine's `why` to be said, and an edit whose `why` is as told counts as the machine's words left, not as the member's (`content.why === told.why`, today `held.proposal.why`). A member's own blank `why` stays `reason_malformed`. Kept as `uptakeKept(held, told, taken)` in `decided.taken`, whose `content` stands there already: no column, no old rows. The act itself (follow, match, search) is the member's and carries no word of `why`.
- `decides` re-reads the row to keep who had set it aside. It must read the **held** row and not the told one, or taking up would lose another's reason that the taker isn't told.
- What an edit left as it was counts as the member's only while what the edit names stands for the call: the project (never another than the proposal's), and of a match its row and entity. Where the edit's own row was removed or its entity is gone, the words are judged as the AI's. (Point 2 of 15:16.)
- A claim in hand: words that the forgetter takes while the act runs are gone; the act goes on with what the member was told and holds; `decides` then writes the member's own uptake and nothing of the AI's.

**Take up, WS.** All is `whole`, so what is told is what is held, and `uptakeKept` changes nothing (called all the same, for the rule). How it was taken up is read from the version it became: `VERSION.began.uptake`, and for an edit that version's `BODY` as the content (the row with `how` "proposed" of `DECISION.script` or `TAKEN.script`). Words left in an edit are the member's, and every member who sees the proposal reads every script (point 2 holds). Where that version's text was expunged, all counts as changed: too much hidden, never too little. No column.
**Set aside.** RI: a match may be set aside by whoever isn't told its `why`; their reason is theirs. A search, a watch, a script: `proposal_unknown`.
**Expunge.** RI has no act that names a proposal: words go with the row that a match is about, or by the forgetter. WS: above. What a member made of a proposal (version, follow, matched row) is touched by neither (point 3).
**Withdraw.** Neither package has it.
**A machine's `why` may be ""** (RI, `proposeForRegisters`), whatever its kind; `null` stays malformed. The words for the model don't change: it is still asked for a reason.
**A row from before:** RI none can exist. WS: `began` says how, so an old edited one is judged as a new one; a proposal by a member (`machine` 0) is told as today.

## 4. The forgetter
Each registers one with `kernel/work` as it starts (refusal: `registration_refused`, "kernel/work"). Both act by proposer and instant (`by_actor = by AND at >= from AND machine = 1`), ask the hold of the whole store, in one transaction; a second asking finds nothing and answers `false`.
| | RI (`forgetsWords` of kernel/passages) | WS (own `askHold`, `expunge`, `UNDER_HOLD`, as slice/guides) |
|---|---|---|
| open, words are the proposal | the row goes | `PROPOSED` goes; `PROPOSAL` (who, when) stands empty, told to nobody |
| open, words beside | `why` becomes "" | - |
| set aside, whole | `content` becomes JSON `null`, the reason `null`; by whom and when stay; told to nobody | `PROPOSED`, `ASIDE_REASON` go; `DECISION` stands |
| set aside, beside | `why` "", reason `null`; stays listed | - |
| taken up as proposed, or every word left | the words stay; a reason of setting aside goes | the same |
| taken up, a word of `whole` changed | `content` `null`; the member's own content in `decided` stays; reason goes | `PROPOSED`, `ASIDE_REASON` go; the version stands |
| taken up, only `why` changed | `why` "" ; the member's content stays | - |

- **Hold:** on the confidential ground nothing goes while any hold stands in the team, and the answer is the hold's; meanwhile the words are told to nobody, since `runReads` answers no for good once a source went. On the other grounds it goes and is told to whoever keeps the holds.
- **The feed.** WS: `UNDER_HOLD` as any removal (one entry for each asking that took something). RI: `UNDER_HOLD` can't take it, since `registerImportsRebuild` works out the last position from the number of acts in `WORDS_EXPUNGED`, and `holds.ts` reads `position` of each line. So a second feed, `registerProposalsExpungedUnderHold`, by `despiteHoldWithWords(store, owner, [], [PROPOSAL], ...)`, set after the first in app/plane by `both`, which takes a position kept from before.
- **Stop midway:** one commit, so all or nothing; the assistant asks again.
- **A file that gives way** comes by the same way (`from` is when the run first read it): nothing of ours.
- **The document that a proposal names:** neither kind cites one. A match names a row: `forgetRowWords` (assisted.ts) empties it once the row is removed. **It has to change:** `spoken` finds rows by `why <> ''`. With a `why` of nothing allowed, one without `why` that a member set aside with a reason quoting the row, or took up with a `why` of their own, would keep those words for good. It will find a match by any of `why`, `decided.reason`, `decided.aside.reason`, `decided.taken.content.why`.
- A copy put back: RI's proposals never travel. WS's do, with their tombstones; there `runReads` knows no run, so an AI's words are told to nobody unless a member made them theirs.

## 5. Screens
- ui/projects, the list of what was set aside: registers (aside-kinds.ts:505) shows `explained(why)`, scripts the name; the reason goes by `setAside` of ui/shell. **It says "No explanation is shown." already; nothing to change.**
- ui/find: asks for imports, alerts and `identifierSubject`, for no proposal. ui/home, ui/subjects: the same.
- ui/wizards (Port #38's): shows no proposal; `src/removing.ts:59` only counts those in `stillHeld`, which is then one fewer for whoever isn't told it: right as it is. **No notice is needed.**
- No page offers either kind to be taken up: `b386fv` says so ("Not built yet").

## 6. app/plane, tables, contracts
- app/plane: tools.ts, `free: REGISTERS_FREE_WORDS` in the row that waits; holds.ts, RI's second feed by `both`. WS: no row, since the op is given to no AI. compose.ts: nothing, `work` is given to both already.
- Tables, columns, migrations: **none** in either. `content` `null` in RI is the text `null` in a column that is NOT NULL.
- RI contract (85,689 bytes, about +1,500): `REGISTERS_FREE_WORDS`; the feed and its position's type; the rule in the words at `RegisterProposal`, `proposeForRegisters`, `openRegisterProposals`, `ProposalUnknown`, `acceptForRegisters`, `startRegisterImports`.
- WS contract (46,989, about +900): `SCRIPT_FREE_WORDS`; the words at `proposeScript`, `openScriptProposals`, `ProposalUnknown`, `expungeScriptWords`, `scriptWordsExpungedUnderHold`, `startWizardScripts`.
- No new code, so no words in edge/words. pnpm-lock.yaml: untouched (`kernel-passages` stands in RI's package.json; WS needs nothing new).
- Files: `src/free-words.ts` new in each; assisted.ts, start.ts, words.ts of RI; proposals.ts, removing.ts, start.ts of WS; both CLAUDE.md; owed/b16-why.md (our two names in its list) and an owed page of our own.

## 7. Cases
**Old ones that the change makes untrue:**
- RI test/workers/interests.cases.ts:384-540, one case, all of its proposals by `aiIn`: with no reader of runs registered, searches and watches vanish (lines 425, 438, 451, 497, 502-517). The assertions stay right once test/workers/world.ts:536 registers one (everybody may see all, as far as a case says nothing). No assertion changes. Line 539 (a reason goes with its row) holds.
- WS test/workers/scripts.cases.ts:386-445, 447-463, 465-501, 504-541, 546-560: the same, mended by test/workers/world.ts alone (a kernel of work with `registerRunReads`, as `runs.ts` of slice/filings).
- slice/case-checks starts RI in its world and proposes nothing there. app/plane test/tools.test.ts names no constant. Whatever pins the list of feeds in app/plane is searched before the first run.

**New, RI, test/free-words.test.ts:**
1. A watch and a search by an AI are told to who may see all, and to another member of the project not at all: list, place, taking up, setting aside, all as an id never there.
2. A match without its `why`, for who may not; another's reason `null`, their own told; taken up as proposed and kept as an edit without words, so the AI's `why` stays hidden from others.
3. Taking up one that another set aside with a reason the taker isn't told keeps that reason (`decides`).
4. An AI may give no reason; a member may not.
5. The forgetter: open, set aside, taken up as it was and otherwise; the member's follow stands; an id gone is no place; the second asking `false`; a hold keeps all, and the feed tells once under another ground.
6. A match with no `why`, set aside with a reason that quotes the row: the reason goes once the row is removed (`spoken`).

**New, WS, test/free-words.test.ts:**
7. An AI's script: told to who may see all; to another none in the list, as a place, to take up, set aside or expunge, in `stillHeld`; the same once its text went.
8. Taken up as it was, told to all; with one word changed, to who may see all alone; the version is read by everybody.
9. The forgetter: open, set aside, edited; not one taken as proposed; the version stands; a hold, and the feed.

## 8. Decided here, no ruling says it (each as a ruling, a session's, not Bob's)
1. **A number to watch and the words of a search that an AI proposes are its words themselves, so whoever may not see all that it had read isn't told that there is one.** *Tradeoff:* a member of the project may miss a useful watch because of one limited paper. (As reading 10 of 1261, for citations and names.)
2. **The match of a register's row with a person or organization stays for everybody, without why.** *Tradeoff:* now and then a match that nobody can explain; but its number stands in the row, for the member to look at.
3. **A wizard script that an AI proposes is its words as a whole**, so it is told only to whoever may see all that it had read; a script that a member took up is read by everybody, as any. *Tradeoff:* a proposed script vanishes for some though nothing in it is limited.
4. **What was decided of a proposal whose words went stays in the record, by whom and when, and is told to nobody.** *Tradeoff:* a member who set it aside sees it no more.
5. **The place in a list that such a proposal was is no place any more.** *Tradeoff:* whoever stood exactly there begins the list again.
6. **Wizard scripts follow the rule before any AI is given that work,** so that giving it is a line. *Tradeoff:* some 70 lines that nothing uses yet.

**For the coordinator (nothing here is Bob's):**
- End B for wizard-scripts, or A? I recommend B, by `37g14z`.
- Seen, not one of the five things: RI's `PROPOSAL` table names no bundle column (tables.ts, `NEVER`), so a purge of a project takes nothing of what was proposed for it, `why` included; in slice/sweeps, slice/following and WS the project is the bundle. None is held today. By reading alone, no ruling looked for. Mend it here (`bundleColumn: "project"`, one word and one assertion), or raise it as a flaw on RI? I recommend here, before any row is held.

## The coordinator's answers (Port B #18)
(a) slice/wizard-scripts: the five things in their smallest form, as proposed. The class stays (37g14z).
(b) The PROPOSAL table's missing bundle column is mended here, if the blind reader finds by the code that a purge really leaves the proposals.
