# The AI part of B3: a paper's own day, published cases, rows of a table, and what the assistant's panel says

Three pieces land together: what answering from the record still lacked before the next trial (item 1420), what an AI may read of a published case (item 1421), and the flaws that the second internal walk found in `ui/ai`. They rest on item 1418, whose `daysStated` takes the day that a reader found.

### What changes for a member
**Now**

*The assistant and published cases*
- Where the assistant drafts a case's account, or reads a document out, it can use a case that the team has published, whatever papers the case names and whatever project its question is limited to. Before, one paper, table or question in it that the run couldn't see took away the case, and the whole list of published cases with it. A paper that a case names stays as closed as it is. A plain question to the assistant doesn't reach a published case yet, as before.
- Nothing of a published edition that was withdrawn passes the check of an answer as a fact any more, nor what a list tells of it.
- Where a project keeps its material from AI, its page says that every case it has published follows the team's setting, as what it shares does.

*The assistant's panel*
- Before work begins it says truly what is kept of its searches: "Where it looks for what your documents say of one person, body or place is kept in your team's log of searches. What it looks for by words in what your team holds isn't put there." Of each search of the open web the log keeps when, by which engine and what came of it, without its words, as before.
- "Show where it looked" stands only where it looked in what the team holds or searched the open web, and explains itself as "Shows what you may see of this work in your team's log of searches." Where the log shows nothing, in place of "Nothing here" stands: "The log of searches shows you nothing of it. What it looks for by words in what your team holds is never put there. It worked over:" and the question, project or record.
- Passages that it marked lead to the document it was asked about, in place of "something your team holds". Where it was asked about no document, and for a teammate's work, their number stands alone.
- As a page opens, nothing says any more that what was asked isn't kept here before this device was read. Where the device can't be read, only that is said. In the list of work elsewhere, what was asked is then left out.
- What is left of an account is read again every 45 seconds, so that a refusal goes away by itself once the work that took the room has ended.
- "Its member stopped it" is now "It was stopped", for everybody.

*Limits and costs*
- An estimate is told to the cent, or to two digits that count below one unit: "$1.18–$21.77", "$0.0034", "$0.50". Two ends that read alike stand once. So are the typical costs of listed and tested AIs. What was spent, limits and prices keep every digit.
- A limit that stops work isn't told as reached, since an account may stop a little before its limit: "A limit leaves no room for more of what it covers.", of a loan "A limit on a loan leaves no room for more of what it covers."; "A limit leaves the account no room for this.", with "and no other serves it" where that is so; "because a limit on the account before left no room"; and of work that waits, "A limit leaves the account it works on no room, or its free amount is used up." An alert says "Use, with anything set aside for it, came to an amount you asked to be told of."
- Whose use counts isn't asked of a member's own account that is lent to nobody. The limit counts all use, and a new amount takes the place of an earlier one of its kind, also where that counted each member by themselves.
- A question may ask its AI 27 times as is usual, a check of the record 58 times and the explaining of a rule 11 times, where it was 30, 60 and 12. A member may still allow up to 100, 250 and 50.
- Testing an AI that was added as one that takes no key no longer asks about a key, nor tells what a key could do.

**Once the jobs are offered** (none is offered to any team yet)
- Sentences that answer a question come with their paper's day also where nobody has cited the paper: a meeting's day for an agenda or minutes, the day that a staff report bears. Before, such a paper counted as having none. Where a date that is held differs from it, no day is told. A policy's day isn't told this way, since it is the day on which the policy takes effect.
- Each row of a table in a paper is a sentence of its own. Rows that were all about equally long reached an AI as one sentence with one number, so that it couldn't name the one row that answers.
- Conditions of which one is enough are no longer carried out as if all had to hold, however an AI wraps them in an "or". They go back to it.
- Where no page was read, a member is told what the search came to, in place of "How far this answers what you asked wasn't settled.": where words were searched for and no page was found, "Nothing was found in the text that was searched. That doesn't show that there is nothing."; where pages were found and none was read, no paper has text, or no search was made, "No page was read for this, so nothing here answers it. That doesn't show that there is nothing." Beneath it stands, as before, what was searched for, cut, not searched, not read or without text, and always that texts for members only weren't counted. A paper that is hidden or kept from the AI isn't among the pages found, so such a search reads as any other that found nothing. "Other papers may have more." isn't said there.
- A month of a year, such as "June 2051", is searched with one word between the two at most, so that "June 14, 2051" is found too. A name with an "&" in it, such as "AT&T", is searched whole, and with "and" for its "&"; before, it was dropped or cut into letters.

No words of a job change, no digest of a pin moves, and no check is loosened; one is stricter (ruling 21).

### Rulings
Technical, by sessions under Bob's delegation, but where another is named.

**What an AI may read of a published case**

1. **An AI is given a published case as any stranger reads it** (item 1421, as Arch #46 read Bob's answer, for Bob to overturn): the ids of its questions and the project's id in the signed text included, no draft and no later version that isn't published. Nothing is said of a question being limited or of a project kept from AI, and the code has no branch for that. *Tradeoff:* whoever keeps a project from AI and wants nothing of its subject worked on by one has to limit its papers too.
2. **It is given whole also where it names a paper limited to a project kept from AI** (Arch #46). What a run reads in it rests on nothing that is judged (`OF_ANYBODY`, app/plane src/named.ts); the paper itself stays closed unless it may be read anyhow. To leave out only the limited papers wouldn't do: an open one that is limited later would take the case away from a run at work. *Tradeoff:* the AI learns that such a paper exists, and what the case says or quotes of it, as any stranger does; what it took from the case stays when the paper is expunged, as the published edition does (`7jqj2r`); and every teammate who sees what the work is over sees that the case was used.
3. **A case that another team published is judged as before by the documents that it names,** since the answer also holds this team's own acceptance and flags. No question or other thing that it names is asked of in this team's record. *Tradeoff:* one such document that the run may not have still takes the page of findings away.
4. **"Marked otherwise" is the team's own setting** (item 1421, as Arch #46 read it): it ends the run at its next step (`barred`, slice/assistant src/runs.ts), and no account is presented for a call (`team_kept_away`). *Tradeoff:* no single published case can be kept from AI.

**A paper's own day**

5. **The day that a paper's reader found is told where the head of its text, as the file shows it, gives that day by the rule by which drawn dates are found.** So "February 31" gives none, nor does a date line that the file hides. *Tradeoff:* a day that first stands more than some 20,000 characters into a paper isn't told until somebody cites the part; and a paper whose date line is hidden, and whose shown head gives the same day for something else, is told by that day.
6. **Nothing is drawn or kept by it** (`f49wsh`). *Tradeoff:* it is worked out at each asking, of the papers of one search.
7. **Of a paper some of whose text is kept inside the team, an AI is told no day found.** *Tradeoff:* stricter than for a drawn day, which `substrate/time` tells as before.
8. **What an AI thought after an empty text goes back to it, as before; the empty text alone is left out.** Read on the provider's pages on 1 January 2027, tried on no AI: a turn whose calls are being answered has to have all its thinking, and dropping part of it is refused. Its guide says that a text of white space alone isn't compared by the check of what stands before a thought. *Tradeoff:* the public page on that check doesn't name such a text among what it leaves out; should it be compared after all, an AI whose provider checks that has the thought dropped and isn't refused.

**Rows, and conditions of which one is enough**

9. **Two lines running that both show a cell are rows; one alone is prose.** A cell is shown by a tab or a bar, or by an amount, a share, figures or a day at the line's end, or a day at its beginning. By this cut nothing is cut behind a line that ends in a comma, in a word that leads on, or in one that denies or limits ("not", "unless") and is no cell by itself; nor before a line that begins with such a word in small letters. Without a tab or a bar a line with a word that states, denies or limits is prose. *Tradeoff:* the older cut behind a heading doesn't keep to that, so that a short line that ends in "not" or "of" is still cut from a next one that begins with a capital, as before; rows of words alone, rows with one plain number, and a table in which every row wraps stay joined; a first row may stay with the line that leads to it; and a paragraph is cut wrongly where two lines running begin with a capital or a number, end in an amount or a day, and neither has such a word.
10. **A job's `VERSION` goes up where its lines may get other numbers, though no pin moves.** `another_account` and `for_and_against` are 2, `rule_beside_record` 3, `two_editions` and `answer_from_record` 4. *Tradeoff:* a question under way at the release is asked anew. None is offered.
11. **An "or" goes back however it is wrapped, under a name that says so,** and so do "or" and "not" as the whole of a text beside a recipe. `table_recipe` is 5. *Tradeoff:* one message more where it held a single condition; a field of an unknown name, as "match_one", is still taken for a mere wrapping.
12. **Where no page was read, a member reads what the search came to, and that nothing was found only where something was searched for and no page was found.** *Tradeoff:* whoever asks "which" or "all" isn't told there that other papers may have more, only that the search doesn't show that there is nothing.

**What the panel and the AI pages say**

13. **The log of searches keeps none of the words looked for, and the panel says which looks it keeps** (`d7c9f2`, `arfq6z`): those for what documents say of one person, body or place, and each search of the open web. *Tradeoff:* a member can't read there what was looked for by words, nor that a name was looked up or a person's entry was read; and the sentence stands also before work that has no such look, as a check.
14. **Of passages that it marked the panel leads to the document, and doesn't repeat them.** *Tradeoff:* their words are one press away; and work asked in a member's own words, over a question or a project, leads nowhere, since its document isn't told.
15. **Nothing says that words are gone from a device that wasn't read.** *Tradeoff:* until then such work stands with its end and its figures alone. Where what was asked is known, the line that the device hasn't been read yet still stands.
16. **What is left of an account is asked again every 45 seconds.** *Tradeoff:* it can lag by that much after the work ends.
17. **An estimate has two places, or two digits that count below one unit,** and a currency without cents has none from one unit up. *Tradeoff:* none known.
18. **Whether an AI takes a key is settled as it is added.** *Tradeoff:* whoever answered "No" wrongly adds it anew.
19. **Who stopped a run isn't said,** since a removal or a closed question stops one too. *Tradeoff:* a teammate isn't told that it was the member.
20. **Whose use counts is asked only where more than one may use the account.** *Tradeoff:* once it is lent, a limit set before counts the projects' use too, until it is changed.

**What the check takes for withdrawn, and how often an AI is asked**

21. **A thing whose `standing` says one level down that it was withdrawn counts as withdrawn** (`standing: {withdrawn: true}`, `slice/answer-check` src/readings.ts), and so does a list's entry of that kind. Before, only a word, or a field of the thing's own, was seen, so that a withdrawn edition of a published case passed as standing in the account of a case and in reading a document out. Of all things with an object under `standing`, those of money, tables, files, registers, guides, accounts and contents have no field of such a name; the editions of a published case alone do. *Tradeoff:* what stays true of a withdrawn edition, as its title and the day on which it was published, isn't told either; and how strong each finding of it was said to be, which `read_case` gives beside the edition and not within it, still passes.
22. **A question's usual calls go from 30 to 27, a check's from 60 to 58, and those of explaining a rule from 12 to 11** (Arch #46, `PART_BOUNDS` of `fleet/agent`), so that what the looks tell at every call stays under three quarters of a call's room. Counted from the texts, on top of what was measured on 29 December 2026, and measured by nobody since: the looks of a question have grown by 1,771 characters (some 30,970 now, 77 hundredths at 30 calls and 70 at 27), those of a check by some 2,330 (some 38,330: 77 at 60 calls, 75.4 at 59, 74 at 58). *Tradeoff:* a question, a check or an explanation of very many short looks ends a little sooner. The looks that explain a rule have grown by some 2,860, to 27,985 at most: 75 hundredths at 12 calls, which may meet the bound, and 69 at 11.

### Not built
- A shared paper read for a question of a project that says "no AI". Today a member can't hand such a request to the assistant. Arch #46 answered that the paper may be handed over where nothing of the question goes along, and that the member is told where it can't be. It takes two contracts, so it comes with B2. No page asks for such a reading today.
- A mark on a single published case (ruling 4).
- **A plain question to the assistant doesn't reach a published case yet,** nor does a check. Item 1421 stays open in that part until B2, where a case's words are told a few parts at a time and its edition is named.
- Rows of words alone, and the rows of a Word table, whose cells are a line each, aren't put together (raised on `RecordPaper` of `found/ai-jobs`).
- In the panel: the way to a marked passage opens its document at the head; a marked passage can't be set aside; a phone shows the foot of an answer first. `ndv3ngsqk` stays open for these three.

### Notices closed
Six, whole: nwqfmwbyp, n0h9wmna3 (`found/ai-jobs`); n69k9gkve (`intake/interpretation`); n30maq06q (`slice/assistant`; of its second "should", that the question's id isn't given, nothing is done, since the id stands in the published page and is its public address); nq3ftmqwz, ngmd09t0a (`ui/ai`).

In part, and open still: ndv3ngsqk (`ui/ai`), for the three things named above.

Closed already, with no code here: n0tbg9zbq (`fleet/agent`), shown to be no fault (ruling 8).

### Tests run that weren't needed
One: the file of a change to `fleet/agent` that was then taken back. Else none.

### For the folds (item 1408)
- **`c93069`**, a project's "no AI" covers what is its own. To add: "A published case is read by an AI as by anyone, also where its question, or a paper that it names, is limited to a project that says "no AI"; the paper itself stays closed." *Not done of it:* a plain question doesn't reach a published case yet (item 1421, B2); and a shared paper read for a question of such a project, as under "Not built". *Owes:* for the first `slice/public-read`, `app/plane` and `ui/ai`, for the second `app/plane`, `slice/assistant` and `ui/feed` (B2).
- **`b7szx9`**, six jobs asked through the exchange. To "Answering a question from the record" may be added that each row of a table is a sentence of its own where the text shows that it is one; that the day of a paper may be one that its reader alone found in the head of the text, where nobody cited it; and that where no page was read the member is told what the search came to, and never that there is nothing. *Not done of it:* rows of words alone and rows of Word tables. *Owes:* none.
- **`59mdhw`**, limits for everyone together or for each member. May say that a member's own account which is lent to nobody has the one kind, for all its use. *Not done of it:* `slice/ai-accounts` still takes either kind. *Owes:* none.
- **`jg6v82`**, testing an AI that isn't listed. May say that a key is told of only for an AI that takes one. *Owes:* none.
- **`qg3bg3`**, an estimate before, the actual cost after. May say that an estimate is told to the cent, or to two digits that count below one unit. *Owes:* none.

Looked at, unchanged and still true, with nothing owed: **`f49wsh`** (nothing is drawn by the day found), `5w9vtw`, `7jqj2r` (cited now for what was read in a published edition), `hjk254` (the paper itself isn't read), `ej0xnp` (it tells what an AI may say; here the program says it), `d7c9f2`, `jyarfw`, `7h7gk4`.

Contracts: `daysFound` of `intake/interpretation` is new, and eight sentences went out of that contract's comments, each said elsewhere in it, since it stands at its bound. Of `ui/ai`'s the comment on `assistant` alone changes. Nobody must act (docs/engineering/slices/port/owed/sm-b33-ownday.md and b33-panel.md).

### Old cases changed
- app/plane tools: what `list_cases` answers is of nothing that is judged now; it stands in a case of its own, with `read_case` and `imported_findings`. app/plane named: two cases speak of a case from elsewhere, where they spoke of what is published.
- found/ai-jobs: the version alone, each digest the same, in another-account, for-and-against, rule-beside-record, editions-asked (three), recipe-asked and names-read.
- ui/ai keeper: a device that can't be read says that alone, and one not read yet says nothing. quotes-along: the new field of what is held. ai: its AI of the team's own stands in given.ts, for a second file. drawn.ts draws any screen.
- New, each in a file of its own: ui/ai web-looked, for the way to the log of work that searched the web alone; slice/assistant question-words, for the month and the "&" (claude/arch46-words). No old case holds a changed sentence or the 12 calls of explaining a rule.
- The other old cases of the packages that are due were held by reading against the joined code: none is made untrue.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedwpaGKxcgNhqsnih8
