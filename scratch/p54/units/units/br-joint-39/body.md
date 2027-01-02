# Sections of a law, votes taken back, targets and due dates told by what is known to hold, an AI's own words, and the browser tool (items 1284, 1287 to 1294, 1296)

Eleven pieces landed as one: the lower ones change what the higher rest on, and most share the pages' words and `app/plane`. All readings and decisions are a session's, none of them Bob's words, unless said so. Nobody has to act on a contract that changed; `docs/engineering/slices/port/owed/` says it of each piece (`br-law-parts`, `br-hidden-duty`, `br-joint-39`, `br-limits`, `br-own-words`, `br-contra-words`, `br-low-flaws`, `br-case-words`, `br-words-gone`, `br-browser-tool`), with the words proposed for the canon.

---

# 1. The browser tool can be loaded in a browser (item 1284)

**The browser tool can be loaded in a browser: `app/browser-tool`, a new package.** With it a member gives their team the page they are looking at (`qpt20g`, `r3y9ev`; Bob's item 359). What the tool reads, takes and hands over was built already, in `tool/browser-capture`. This adds what a browser needs to run it. It carries out what items 375 (4) and 428 left, and closes the row on it in `OWED.md`.

- **What a member sees.** They press the tool on their team's own Civicsmith and keep that team. On any page they press it again, and the tool's page shows the address and title, what is taken, what is not, what it costs them, and each team they keep with its address and a button "Give this page". After that it waits for them to sign in on the team's page, passes the copy, and says what the copy left out. Where something stops it, it says why and offers to save the copy.
- **What it asks of a browser** is what the contract allowed and no more: the tab it is pressed on, running a script there, and keeping the teams' addresses on this device. It names no site, and its own pages may connect nowhere.
- **A folder for each browser,** Chrome, Edge, Firefox and Safari, by one command. Edge's names no other browser (`5xtc28`).
- **No store.** Bob, item 377: "The browser extension shouldn't be listed in the browser stores until I've confirmed that it's ready for general release." Nothing here packs, signs or sends a build. Firefox's id waits for the publisher's name.

**Decided here, each technical:**
1. *A press is good for one loading of the tool's page.* Loaded again or gone back to, it has nothing to look at. It says so by a code of its own, `not_pressed` of `CannotTake`, and nothing of a giving, since the page may have been given before. *Tradeoff:* the member presses the tool again.
2. *Each team kept has a button of its own, and only a single one stands out,* so with several a team is always picked.
3. *Four headings are added to the tool's words* (`ToolPart` of `tool/browser-capture`, and `edge/words`): "What is taken", "What is not taken", "What it costs you", "What the copy left out". The lists couldn't be told apart without them.
4. *The scripts aren't minified,* so that a store's reviewer and a member can read them. *Tradeoff:* a larger file on the device, about 120 KB.
5. *The reading of an address comes from `intake/addresses`,* where it is written. It is the same function as `intake/fetch`'s, which brought the tables of the store into the tool's page.
6. *The device's own typefaces are used,* since the tool's pages may load none.
7. *A copy counts as saved once the browser was asked to write it.* No page is told more. *Tradeoff:* a member who refuses the download gives the page again; being told would take a fourth permission.
8. *A file may be the browser's own copy.* The tool asks for it from what the browser holds where it can, so its words no longer say that the file is what the site answers now. Neither the tool nor the record can tell which of the two it was; the time stated is when it was taken from the browser.
9. *A list of teams that can't be read is not written over.* Keeping or forgetting a team then says that the change wasn't saved.
10. *The icons are drawn from the mark, white on the accent's color,* and kept as files; `tools/checks/built-files.json` holds them to their source. Its `rebuild` now leaves pictures unformatted.

**Read by the session:** "once for each press" (`r3y9ev`) covers loading the tool's page again.

**To fold, on `5xtc28`:** "The browser tool's entry point, its own pages with their words bound to codes, its icons, and a folder for each browser, from which that browser's store is given its package once `qpt20g` allows. What it reads, takes and hands over is `tool/browser-capture`'s. The build for one store names no other browser where that store forbids it." The entry now says "one package for each browser's store", and none is made yet.

**Tried, in Chromium alone,** by loading the built folder and looking at its page: keeping a team, a second team of the same name, a page and a PDF given, signing in midway, the team's page stopping, saving the copy, a page closed to tools, and the tool's page loaded again. **Not tried:** Firefox, Safari and Edge, which is owed before anyone is given it.

**Questions for Bob:** none. **Notices closed:** none; none was open on the package.

---

# 2. A member can record one section of a law, and what was done to it (item 1287)

A law is repealed, moved and changed section by section, and a law takes in a standard by one section of its own. The record could hold all of that, and no page could enter it (`n2455b02g`). So for a team that works by the pages every such rule read "undetermined", or, worse, a link from the page said that the whole of a law was repealed where only a section was.

**What changes, all on the page of a rule**

- **A provision can be entered:** its number as the rule prints it, such as 5(a); the passage that holds it, looked for in that rule's own text alone, where the whole document is never offered for a part of it; and whether the passage says what somebody has to do. It can be cited from then on.
- **Where a law changes, ends, renumbers, moves, refers to, defines or excepts from another rule,** the member says which provision of the law does it, and what of the other it is done to: the whole, or a provision, which is then shown with its passage so that a wrong choice can be seen. The same where a policy carries out a law.
- **A part that nobody can name is never recorded as the whole.** The page says that it can't be recorded yet, and leads to the rule's page where the provision is entered first.
- **Where a law makes a rule binding, a law takes in a standard, or a rule adopts one,** the member says which provision does. If that provision is later repealed, the rule stops binding by it from that day, and the rest of the law doesn't matter. Where none is named the page says that it isn't recorded. The repeal of a section then leaves it open whether the rule still binds, and only the end of the whole law ends it.
- **How much of a standard was taken in** (item 1277) can now name any provision that was entered.
- **A policy that overrides a provision of another** can be recorded on the page of the one overridden, with what ends it, and is listed and withdrawn there.

**Two things were missing beneath and are added, both in `substrate/norm-binding`**

- The read of a rule tells what overrides it. No read did, so an override entered by mistake could be neither seen nor withdrawn.
- An adoption by another rule may name the section that adopts. It was worked out from the passage alone. Where sections 5 and 5(a) stand on one page, the record took 5(a), and its repeal ended the adoption though section 5 still adopts.

**Readings, each with its cost; all of a session, none of Bob's words**

1. *A provision is cited by the passage it was entered with.* So the provision and its passage can't disagree, and there is one search less. Cost: whoever wants to cite narrower words of it chooses "None listed here" and looks for them; the record then doesn't name the provision.
2. *What was done to a part that can't be named isn't recorded at all.* A link that names no part means the whole. Cost: until somebody enters the provision, the rule's page doesn't show that anything was done to it.
3. *A provision can't be changed or taken out once it is entered,* since no act beneath does either; the form says so first. Cost: one entered with a wrong passage keeps it, until its rule is entered again as a correction. That was so on main before any page could enter one; `nxy87nzpv` is raised for it.
4. *The form asks whether the passage says what somebody has to do.* The record takes that only as the provision is entered. Cost: one question more. Without it no provision entered on the page could ever show what it requires.
5. *One section of a law may do something to another section of the same law.* Cost: that law then stands among those offered as "the other rule".
6. *A law that was renumbered or moved needs its new place named:* this rule as a whole, or a provision that is listed.
7. *An override whose policy names no end lasts until that policy has a later version,* and is recorded again when one comes. The record takes only an event or a later version (`nx4h7x`). Cost: between a new version and the new record, the overridden provision reads as in force.
8. *An override shows on the page of the policy that is overridden alone.* Cost: the page of the other doesn't tell it.
9. *Where a fact or a link names no section of the law, a section found by its passage never ends it for certain* (decided by the coordinator). A page may hold sections 5 and 6, and only 5 is entered. If 5 is repealed, 6 may be what says it, so the record can't know that the rule stopped binding; it said so, falsely. Now that reads "undetermined", and only the end of the whole law ends it. What binds still binds where nothing was changed. Cost: more is undetermined after a repeal, for everything recorded before a section could be named too. The way out is to record it again with its section, and withdraw the old one.

**Not built:** whoever takes up a proposed adoption or imposition can't name a provision there; they record it on the rule's own page.

**For the canon** (the words stand in `docs/engineering/slices/port/owed/br-law-parts.md`)

- `gak90s`: an adoption by a held norm may name the section that adopts.
- `m1nrdd` and `m2h4y2`: a section found by the passage alone never ends an imposition, an incorporation or an adoption for certain; this goes over what `b17-ends.md` proposes.
- `nx4h7x`: where an override is recorded and shown, and until when where no end is named.
- `pex8b5`: the page of a rule lists its provisions and takes new ones; a part that can't be named isn't recorded as the whole.

**To undo it:** the forms go, and links name whole rules again. What was entered stays held and read.

---

# 3. A duty that a finding cites, and a paper limited to another project (item 1288)

Two flaws that were live on main: the second half of notice `n3b5fymw3`, and `nh7pw2jv2`, on which item 1286 rests.

**What a member reads of it now.** Until now everybody who saw a finding was told that a duty under it had moved or was gone, sometimes with the day, also where only a paper of another project showed that. Now each is told by what they may see, and with the day on which it was so for them. The same holds for the causes in the re-evaluations, the order of the lists, and what somebody closed: closing one's own leaves another's standing.

**What the finding is worth** is the same for every reader. Where only something that not all of its readers may see takes the duty away (its law had ended before the day that set the duty running), the letters stay as they were, and nothing is said to be withheld. Until now they became undetermined for everybody. Once an open paper shows the same, they do.

**Who may cite such a duty.** Whoever can't see the paper may, and is no longer refused by it. So it is where only an amount that they can't see leaves the duty out: they may cite it, and read that something is withheld. To whoever sees it there is no such duty.

**The case.** Until now nobody could prepare a case with such a finding. Now it states the duty as the project's own papers have it, and beside it "in conflict with a record not shown", as item 1286 has it for a later end. The owners are warned and may leave the finding out; one who may see the paper is told the last day and which it is. Once the paper is open to the project, a prepared case is void, and the duty has to be cited again.

**Readings, for Arch or Bob to overturn**
1. **Whoever sees the paper reads letters that stand, and beside them that the duty is gone.** *Tradeoff:* a strength they know to be too high. The other ways are to give one finding two strengths, or to tell everybody else that something hidden is there.
2. **The letters go by who may read the finding, not by a project.** A finding of the whole team that an owning project's own limited paper contradicts keeps its letters; that project's case wants the duty cited again all the same.
3. **The conflict is stated of a duty that was met in time too**, since by the hidden paper there was none to meet. Of a later end nothing is said there, as before.
4. **A leg written while the duty stood otherwise to some** is told of only by changes recorded since. *Tradeoff:* what moves between two hourly passes is told to those up to an hour late, or, where it moved just before the leg was written, though it stood so already.
5. **That a duty is gone is told also to who knew it before the leg was written**, with its true day, since whoever cited it had one.
6. **An amount that not all may see** goes on lowering the letters, with "something is withheld", as before. Only the refusal to cite is gone.
7. **A success record** goes by the letters too: a duty that only a hidden paper takes away goes on showing what it showed.

8. **Where every reader comes to see that the duty is gone, by papers of different projects,** the letters fall. *Tradeoff:* somebody who knew it already can tell from the day that the others know it now.
9. **A hidden paper that takes the duty away for another reason than an end that is past** (its law began later, or ends later; another rule displaced it; the event has another day) still keeps the case from being prepared with that finding. Noticed on `reachOf` of `slice/case-evidence`, since the void cause, the owners' words and, for the event's day, a ruling are needed.

**For the canon**
`w6sevv` and `xpbt1b`, as br-hidden-end asks: "whether, or when" covers an end before the day that set the duty running. No other entry has to change.

---

# 4. A policy or a law whose enacting vote was reversed no longer reads "in force" (item 1289)

A later vote reversed or amended the one that enacted a policy. Whether it binds an office already read "not known" from that day; beside it the rule's own page, a duty under it and every answer that asks only whether it stood still said "in force". That may be false.

**What changes.** From the first day on which the later vote may have been, whether the rule was in force is undetermined, and the page names that vote. The same of a duty, a due date, a determination, a result measured against a target, and a policy that overrides another. A stated end or a repeal still ends it for certain, unless that was itself taken back: where a later vote reversed the one at which a rule ended, or the one that enacted the law which repealed it, it is undetermined from that later vote on whether the rule came back. The same of what ended an override. So nobody is told any more that they are free of a rule, or that a duty is no longer owed, by a repeal that was itself reversed.

- None where the later vote enacted the rule's next version: that version tells what became of it. None where the later vote was canceled; whoever may not see the paper that says so reads "undetermined", and what is kept for others names that paper.
- Nobody learns of a later vote that they may not see: they read the rule as before. Whatever is kept and shown to others goes only to who sees the papers that say it.
- In a project, what only another project's paper shows moves nothing.
- It is judged in one place, `substrate/norms`. `substrate/norm-binding` judged it by itself until now; its answers stay as they were.

**Decisions, each with its cost; all of a session, none of Bob's words**

1. *Undetermined, never "not in force".* How much of what was decided a later vote took back isn't said by the relation. Cost: a policy that was plainly rescinded reads "undetermined", until its end or its repeal is recorded.
2. *An amendment counts as a reversal does.* Cost: a rule that an amending vote changed in one line reads undetermined from then on, until its new version is entered with that vote as what enacted it. The page says so.
3. *Only the direct next version tells.* One that shares the rule's number and isn't recorded as following it doesn't. Cost: more is undetermined until the two are linked.
4. *Where a project's own letter tells of the reversal and only another project's paper gives the day,* it is open on any day, and that vote isn't named there. Cost: also open on days before it. It was so already for whether a rule binds.
5. *What ended a rule and was then reversed brings nothing back for certain, either.* Cost: a rule plainly restored reads "undetermined" until a new version of it is entered; a duty under it that was no longer owed may show as overdue again, with why. Where the later vote enacted a later version of the ended rule itself, that version tells, from the day it starts. Once the vote that enacted that version was itself reversed, it tells no more, and the old rule reads "undetermined" again. The next version of *the law that repealed it* tells nothing: it may repeal it no more. Cost: a repealing law that was only reworded by an amending vote leaves the repealed rule undetermined.
6. *A provision that another rule overrides still reads "overridden"* after its own vote was reversed: either way it didn't apply. Cost: the page doesn't say there that the vote was reversed.
7. *A member's record that the rule was known in force through a day doesn't outweigh a later vote before that day.* Cost: a record made after the reversal, from a source that says the rule still stands, doesn't settle it.
8. *A policy that a hidden paper alone shows may be back in force isn't watched again* until everybody who sees the policy may see that paper. Nor does its watch end by an end that such a paper alone shows (that was live on main). Watching it again would tell the others that something is there. Cost: a change of its published copy goes unnoticed meanwhile.

**Not mended:** a provision entered wrongly still can't be withdrawn (`nxy87nzpv`): it is named by its number everywhere, so another entered in its place would silently take over what names it; about fifteen packages have to tell of that first.

**For the canon:** to `2mgj7s`, one sentence: ""Undetermined" is answered, too, from the first day on which a later event may have reversed or amended the event by which the norm was enacted or at which it starts, or by which it was ended, naming that event; not where that event enacted the norm's next version, which then tells what became of it, nor where it was canceled. The next version of another law that ended the norm tells nothing of it."

**How a rule ended is judged in one place.** `slice/norm-answers`, which reads a rule by what counts in one project, worked out by itself what had ended or moved it, and differed from the rule's owner in one combination after another. It asks the owner now, saying which papers count for nothing (`endOn` of `substrate/norms`). On its stated last day itself a law no longer reads there as perhaps ended. A case, too, leaves out a later version whose first day only another project's paper gives.

**To undo it:** the reason `takenBackBy` goes, and `substrate/norm-binding` judges again by itself.

---

# 5. A figure is judged only by a limit that is known to have stood (item 1290)

Civicsmith could say that an office didn't meet a target though another rule had displaced that target for it, though nobody could tell whether it was in force on the day, or though it began only in the last weeks of the year measured. Now it says how the figure stands to the target and why more can't be told.

**What a member reads.** On a calculation's page: "Below", with "because another rule applied in place of a part of it, or may have", or "because it can't be told whether it was in force", or with "because it didn't apply to this body for the whole of that time, or may not have", where it said "not met". A duty measured by such a calculation isn't told as met or missed by it.

**What counts, over the whole period measured**
- The rule must have stood and bound the body on every day of it. For a figure of the time since it began, it is told as met or not met.
- Another rule displaces the target only for a body that it binds. For one recorded as outside that rule the target stands; where whether it binds isn't known, neither is the target.
- A part of the target's rule that was amended, repealed or moved leaves the target not known.
- So does a rule that was declared in its place, unless that surely began later; and one that corrects it always does.

It is judged where a duty's rule is judged (`substrate/obligations`, new read `ruleStands`), and nowhere anew.

**A calculation made before** such a rule, the end of an adoption or a correction was recorded is marked stale by the hourly pass, naming the target, to whoever sees what changed it (`nveefq1r3`). It keeps its words, as every stale one does. A duty that it had met isn't told as overdue by that: once it was due it is undetermined, "because what was worked out for it doesn't say whether it is enough". One that it hadn't met stays overdue.

**Who is told.** A calculation is absent to whoever may not see all that its reading rests on, the other rule and a paper that puts a body outside it among them. Whoever can't see the other rule reads what they read before, and nothing says that there is one.

**Readings, each with its cost; all of a session, none of Bob's words**
1. *The whole rule is asked, also where the member named a provision,* since nothing shows in which provision the target stands. Cost: a change of another section leaves the target undetermined.
2. *It is told with the comparison and not refused.* Cost: a figure stays held against a target that may not have applied.
3. *Where the other rule surely displaced the provision named, the words still say "or may have",* for the same reason as 1. Cost: less is said than some would know.
4. *The whole period is asked, and not its last day alone.* Cost: a yearly target adopted in March is "not met" only for the time since, which a member has to choose as the period.
5. *A doubt that only changes its reason makes nothing stale.* Cost: the older reason stays on the page.
6. *Calculations kept before this are asked too.* Cost: those whose rule didn't stand all through the period are marked stale at the first pass after the update, and a duty that such a one met then reads as undetermined until it is measured anew.
7. *A calculation that met a duty and is stale only by its target's rule still counts for it, as a figure that says nothing of the rule.* One whose figures changed too counts for nothing, as before, and the duty then reads as overdue. Cost: a duty stays undetermined, and nobody is noticed of it, until somebody measures anew. One that takes such a calculation as an input is told the same way, though its own rule may stand.
8. *A doubt about the rule takes a "met" away, and never an "overdue".* A calculation by which the rule wasn't met leaves the duty as without it (`kqg8pf`), stale or not. Cost: whoever measures such a duty anew while the doubt lasts makes it undetermined, by item 1265's fourth reading, though the figure is the same.

**Still open:** a calculation of another kind than a target may still set a figure beside a rule's number: it tells higher or lower and never "met", and says nothing of the rule's force.

**For the canon** (also in `docs/engineering/slices/port/owed/br-limits.md`)
- `7knp8b`: so it is where the target's norm binds the body, but it isn't known whether it stood as the body's limit all through the period: it came into force, or came to bind the body, only within it; another rule displaced a part of it for that body, or may have; a part of it was amended, repealed or moved; or another was declared in its place that didn't surely begin later, or that corrects it.
- `m8xvcm`: met or not met only where the target binds the body measured and is known to have stood for it all through the period.
- `r2pxqg`, in its list of inputs that change: or what tells whether its target's norm binds the body and stands for it.
- `kqg8pf`: one that met the duty and is stale only since that rule may not have stood for the body all through what it measured says nothing of the rule any more, so the duty is then undetermined, and never overdue by that. One by which the rule wasn't met leaves the duty as it is without it all the same: a doubt about the rule takes no "overdue" away.

---

# 6. The wizard "Build a timeline" says that an event can be left out (item 1291)

**Build a timeline says that an event can be left out.** The last step of this wizard told a member to review the two lanes before the case is signed, and no more, since no screen could leave an event out when it was written. Case can do it since pull request 1318, so the step says it now: the owners of the case can leave out an event that it has no need of; one that bears on a finding is then named as left out; what the team published stays in.

**The step stands on Case, not on Timeline.** The choice, and the two lanes as the case will hold them, are on the case's draft; Timeline has neither. The guide opens Case on the project the member had open in this walk, or asks which project. It rings no button, since the buttons there share their act with every other part of the draft.

The step's text has another digest, so its row in `app/plane` changes with it. A team's own copy of this wizard stays as it was copied.

## For Arch
- `yqwgxt` is part of Timeline (`e9kx2j`) in the canon; the step is done on Case (`1xppq4`).
- Its body could add: "What the team published stays in." The step says "bears on a finding", the words that Case uses, where the entry says "claim".

---

# 7. An AI's own words on a conflict, and in a response it suggests for a docket, are told by all that it had read (item 1292, first part)

Step 4 of harvest map §6 item 1261 for `slice/contradiction`, `slice/contradiction-acts` and `slice/docket-inbox`. An AI that read a paper kept to one project may say something of it as it explains why two statements conflict, or why a document may be an office's answer. Until now everybody who saw the two statements, or the document, was told those words. None of this is Bob's word; no real AI works for a team yet.

**A conflict.** That an AI found one, between which two, how it judged them, the words of each side that it went by, and in which respects it says that they may differ, are told as before to whoever sees both sides. Why it judged so, and why it recommends a respect, stand beside: whoever may not see all that was read is told "No explanation is shown.", as where it gave none. The same for a judgment that two statements are no conflict.

**A response suggested for a docket.** Who somebody is that the case doesn't name is the AI's own word, and is the suggestion itself: whoever may not see all that was read isn't told that there is one, and can't file it, set it aside or remove it. One from the case's subject, or from somebody given its rights, is told to everybody who sees the document, since that name is held to the case; only why is not.

**An AI may give no reason; a member may not.**

**What a member takes up is theirs** as far as they left it as it was; words that they weren't told don't become theirs. From a recommendation on a conflict a member takes the respect and writes their own words, so the AI's sentence stays the AI's.

**Why a member set one aside** may quote it, so it is told as the AI's words are; whoever wrote it goes on reading it. That somebody removed such words for good is told only to whoever is told such words, and to who did it; and nobody can remove by itself what they are told nothing of. (Whoever sees a suggestion from the case's subject can remove it, and why goes with it.)

**Once something the run had read is expunged,** its words go for good, open, set aside or taken up, and so does why one was set aside. The conflict, the judgment and the respects stay; a suggested response that was the AI's words goes whole; what a member filed stays. On the ground of confidentiality all is kept, hidden, while any litigation hold stands in the team. What went under a hold is told to its placer.

**Entries to fold**

- `5sn82d`, last paragraph: conflicts and the respects recommended on them, and responses suggested for a docket, are built. In "Not built yet" what is proposed for a case goes (with br-case-words); offices' acts, duties, questions and plans stay.
- `b386fv`, `5qbxm3`: built for these packages; no word has to change.
- Item 1261's "Not built" loses these three packages.

**Readings, none Bob's word**

1. **A conflict that an AI found is told to everybody who sees both sides, though why it did isn't.** *Tradeoff:* now and then a conflict that nobody there can explain.
2. **A suggested response from somebody whom the case doesn't name vanishes for whoever may not see all that was read.** *Tradeoff:* one limited paper that has nothing to do with it hides it.
3. **The AI's sentence on a respect stays the AI's after a member took the respect.** *Tradeoff:* the sentence may go later while the difference that the member stated stays.
4. **That words of an AI's were removed is told only to whoever is told such words, and to who removed them.** *Tradeoff:* for others a recommended respect goes with no word of it.
5. **In the count of what a run proposed, every suggested response is counted only to whoever may see all that it had read,** the subject's too. *Tradeoff:* a count that is at times one too low.
6. **What was taken up with a change before this stood is taken for the AI's words.** *Tradeoff:* too much hidden, never too little; no real AI has worked for a team.

---

# 8. A due date is told by the lines between offices that its reader sees; and an AI's own words in a proposed duty (item 1292, second part)

The part of `substrate/obligations` of harvest map §6 item 1292. None of this is Bob's word; no real AI works for a team yet.

**A due date by a line.** An office with no calendar of its own is counted on that of the nearest office it is part of. That it is part of one may stand in a letter kept to one project, and its closed days then moved the due date that Civicsmith recorded for everybody: somebody outside the project was told "overdue" on a day that their own page didn't give, and could gather that there was something they couldn't see. Now each is told the day by the lines that they see, once, and neither learns of the other's. A line opened to all later moves the day of those who hadn't seen it, and they may be told "overdue" a second time.

**A letter that says such a line, once expunged,** takes with it every recorded change whose day was counted by it; the duty is worked out anew from what is left.

**Changes recorded before** don't say by which line they were counted, so they are told only to whoever sees every line above the office; the others are recorded their own at the next pass, once.

**What an AI proposes as a duty** is nearly all in its own words: what is owed, by which clause, what excuses it. So it is told, taken up and set aside only by whoever may see all that the AI had read; to anybody else there is no such proposal. Why it was proposed stays the AI's where the member who took it up wrote their own reason, and is told by the same rule. An AI may give no reason; a member may not.

**Once something the AI had read is expunged,** its words go for good: a proposal still open whole, of one set aside all but by whom and when, of one taken up what the member changed. The duty that a member adopted stays, in their words. On the ground of confidentiality they are kept, hidden, while any litigation hold stands.

**That a duty's source was in force** may have been told firmly where another version of the law, or a later change of a part of it, had its day from a paper kept to one project. Whoever saw that version and not the paper would have read that it can't be told. Now they are told so, by what was recorded too; and a table of a duty's acts names that paper among what must be seen. It names too the letter that says a line by which the due date was counted.

**Entries to fold**

- `5sn82d`: in the last paragraph, "why something was proposed of an office's acts or of a duty" becomes "why something was proposed of an office's acts"; and duties join the kinds for which it is built.
- `b386fv`, `5qbxm3`: built for this package too; no word of them has to change.
- `6t0dsw`, `qe1kkf`: no word has to change. Item 1280's "Not built" (a due date can still tell of a line that its reader can't see) is built.

- `p80hn5`, `8vc2p7`: what is built here for `nrjqw7mwz` needs no change of a word. That notice stays open.

**Readings, none Bob's word**

1. **A proposed duty is told whole or not at all.** *Tradeoff:* one limited paper that has nothing to do with the duty hides it from whoever isn't in that project.
2. **A line opened to all later may tell somebody "overdue" twice,** each time by the day that they then see. *Tradeoff:* two notices of one duty.
3. **Changes recorded before go from whoever can't see some line above the office,** and come once more as their own. *Tradeoff:* here and there a notice told a second time.
4. **Nobody is told that an AI's reason went** when the document it cites is expunged, since whoever hadn't been told it would learn that there was one. *Tradeoff:* whoever had read it isn't told that it went.
5. **What an AI read in the second in which it proposed something counts as read before.** *Tradeoff:* very rarely hidden for nothing.
6. **A table of a duty's acts asks for a limited paper that dates a later change of the law also of whoever sees neither.** *Tradeoff:* where the change itself is limited too, a row may be kept from them for nothing. A change that gives its own day keeps nothing from anybody.

**Not built**

A line between offices of which it isn't known whether it still holds counts as holding, and the day is told as certain: the second part of `nsb2171rz`, which closes with claude/br-due-lines.

What must be seen to be told how a duty stood is still a list kept by hand, which can miss a paper where the law, a calculation or a vote bears on the duty in a new way. So `nrjqw7mwz` stays open; a unit of its own (item 1297) lets the answer itself tell who may be told.

---

# 9. A section and its parts in laws and judgments; and covered copies of InDesign's PDFs (item 1293, first part)

Items 1266 and 1293; the notices nvcx3pchz, n5rb96yaq, nrmexe8ck, nfy8859cq, nv6zyxj29. None of it is Bob's word.

**A provision of a law.** An exception, a definition or a reference that is recorded on section 5 is now read with 5(a); one on 5(a) is read with 5, and the reading says that it may not apply to all of it. Where the numbering doesn't tell whether one lies in the other, it is read, with the same limit. One on 5(b) isn't read with 5(a). "5(b)", which is an exception to 5, isn't read as an exception to itself. Of an exception recorded for a whole law, a part of which was repealed, the reading says that it may have gone with that part.

**Where a provision has been.** If section 5 became section 7, then 5(a) is now found there too. Each address says what lies there: the provision itself; something larger that it lies in, whose number for it isn't stated; a part of it; or that it can't be told. It can't be told, too, where one number may have been two provisions': where a new section was put in, so that "4" became "5" on the day that "5" became "6", or where two sections became one.

**A judgment.** If a later decision changed section 5 of a judgment, 5(a) no longer reads as standing: it is undetermined, "because a later decision may have changed it". So is 5 where 5(a) was changed.

**A covered copy of a PDF.** Where words are covered in a font as InDesign carries them (Type 1C), the font is made anew with the letters left alone, and nothing in it tells of what was covered. Before, the copy was refused if a joined "Th", Greek or the like was left on its pages, and else lost the font. LaTeX's and LibreOffice's older fonts (Type 1) stay as they were; a notice is raised for them.

**Entries to fold (words in the owed page)**

`psn3md`, `9s14ee`, `b8a7g7`.

**Readings, none Bob's word**

1. **5(a) of a judgment whose 5 was changed is undetermined, not "no longer stands".** The notice proposed the latter; `pegwa2` (item 1266) says of laws that an amendment of a section leaves what lies in it undetermined, and the same holds here. *Tradeoff:* less firm where the whole section was in truth replaced; a member records the change on the part too.
2. **An exception to a part of a section is read with the section, with the limit.** *Tradeoff:* a section with many exceptions to its parts always reads with it; each names its part.
3. **Where a part of what moved had a move of its own that may have been this provision's, the wider move is undetermined, whichever came first.** *Tradeoff:* dates would settle some of these.
4. **A compact font not understood (accented letters made of two glyphs, expert names) goes the old way:** left out, or the copy refused.
5. **A move is followed firmly only the same way, in the order of the days.** *Tradeoff:* moves dated by an event and not by a day are undetermined past the first step.
6. **The limit on a reading now says** "Something read with it may not apply, or only to a part of it."

---

# 10. An AI's own words in the draft of a case; and Case shows what the record holds against each claim (item 1294)

Step 4 of harvest map §6 item 1261 for `slice/case-drafts`, with the pages of `ui/case`. An AI that read a paper kept to one project may say something of it in an account that it drafts, or as it says why a sentence isn't borne out. Until now everybody who saw what the suggestion cites was told those words. None of this is Bob's word; no real AI works for a team yet.

**Which are the AI's own words.** The sentences that it drafts, of the account or of what changed, are the suggestion itself: whoever may not see all that was read isn't told that there is one, and can't take it up, set it aside or remove it. Why it says that a sentence isn't borne out stands beside: that the sentence was pointed out is told, and why is not.

**An AI may give no reason; a member may not.** Where no reason stands, for whichever cause, the pages of a case, of its publication and its docket say "No explanation is shown."

**What a member takes up is theirs** as far as they left it as it was. Where they changed a sentence, the AI's own text, kept beside, is still judged.

**Why a member set one aside** may quote it, so it is told as the AI's words are; whoever wrote it goes on reading it.

**Once something the run had read is expunged,** its drafted sentences and its reasons go for good, open, set aside or taken up, in every project; what a member took up stays in the draft. On the ground of confidentiality they are kept, hidden, while any litigation hold stands in the team. What went under a hold is told to its placer.

**Case shows what the record holds against each claim,** after its findings. Everybody who takes part sees what is connected to each finding against its answer. An owner also sees what of it the case leaves out, withdrawn since too, with whether the case names it, and the way to where suggestions against a claim are decided on. Where what the case leaves out couldn't be read, it says so. Until now only the page where the case is published showed that.

**The timeline** tells its owners too that what the team itself published can't be left out.

**Entries to fold**

- `5sn82d`, last paragraph: drafts of a case's account and of what changed, and sentences of an account pointed out, are built. In "Not built yet", "or a case" goes.
- `b386fv`, last paragraph: "the pages of a case don't say that sentence everywhere" goes; they do.
- `5qbxm3`: built for this package; no word has to change.
- `1xppq4`: met. "What the record holds against each claim" may say who is shown what: "to whoever takes part, what is connected against it; to an owner alone, what of that the case leaves out, and where suggestions are decided on".
- Item 1261's "Not built" loses `slice/case-drafts` and `ui/case`.

**Readings, none Bob's word**

1. **A drafted account vanishes for whoever may not see all that was read.** *Tradeoff:* one limited paper that has nothing to do with the account hides all of it.
2. **A sentence stays pointed out though why isn't told.** *Tradeoff:* now and then a sentence pointed out that nobody can explain.
3. **One sentence changed leaves all the drafted sentences the AI's.** *Tradeoff:* a member who changed one word may no longer be told what the rest was in the list of what was set aside; the draft keeps what they wrote.
4. **A suggestion that a member may not be told of can't be removed by them;** it answers as one not there. Nor do they remove it with all that names something since gone, also where a member had taken it up as it was: why somebody else had set it aside before is kept from them, and would go with it. *Tradeoff:* it stays until somebody who may see all that the AI had read removes it.
5. **On Case, suggestions against a claim are shown to owners by a way to the publishing page and not again,** said alike whether any waits. *Tradeoff:* one press more.
6. **A member who is no owner sees what is connected against a claim, and isn't told there what the case leaves out;** what the case itself states of that stands with what it leaves out, as before.
7. **An AI's suggestion taken up with a change before this stood is taken for the AI's words,** since it wasn't kept whether anything was left as it was; one taken up as proposed is the member's. *Tradeoff:* too much hidden, never too little; no real AI has worked for a team.

---

# 11. Whoever isn't told an AI's words on an action or a letter can't remove them, nor learn that they went (item 1296)

Three flaws under harvest map §6 item 1261, in `slice/action-dates` and `slice/filings` (`n7kqrp1gz`, `nrq0ddgf7`, `n7h41kfxb`). None of this is Bob's word; no real AI works for a team yet.

An AI's own words of why it suggests something are told only to whoever may see all that it had read. Until now a member who wasn't told them could still remove them for good, and an action's history told everybody that they went, and why.

**Removing.** Nobody can remove by itself a suggestion of which they are told no word: neither what the AI wrote nor why a member set it aside. It answers as one that isn't there, whether the AI gave no reason, it is kept from them, or it is gone already. The page of an action doesn't offer it then.

**The history of an action.** That an AI's suggestion was removed is told, with the reason, to whoever would be told its words and to whoever removed it. Whoever had written why it was set aside is told that it went, without the reason, since their own words went with it. Nobody else is told. Each such removal has its own line, also where a date's words went by the same act. Of what a member suggested everybody is told, as before.

**What names something since gone** is removed at once only as far as the member may see all that the AI had read, whether the suggestion says anything or not; the rest stays for somebody who may.

**Entries to fold**

None: `5sn82d` and `b386fv` say it already.

**Readings, none Bob's word**

1. **That an AI's words were removed is told only to whoever is told such words, to who removed them and, without the reason, to whoever had written why the suggestion was set aside.** *Tradeoff:* for others a suggestion that they saw without an explanation goes with no word of it, and they may gather that it had one. Whoever placed a litigation hold is still told that something it reached was removed.
2. **A suggestion with no word at all can't be removed; it can be set aside.** *Tradeoff:* an empty suggestion stays among those set aside.
3. **Words of an AI that no member may see can be removed by no member directly.** They go once a document that the AI had read is expunged, or once somebody may see all of them. *Tradeoff:* where the documents are limited to different projects, somebody must first open or expunge one.

---

Closes `n2455b02g`, `n3b5fymw3`, `nh7pw2jv2`, `nyxh4t3g3`, `ntrxtgnhc`, `n7q1fpjg1`, `npfx2etvf`, `n81x8nwgp`, `nagsw5pec`, `n623vknvb`, `ng6dx70pb`, `nj37jcfw6`, `nme2dn68p`, `nzffn05w9`, `nj7eampt8`, `nveefq1r3`, `nhqt7vdqh`, `nhfckrqzx`, `npw5t2tgb`, `n10tadk81`, `nn2xkqp1q`, `nkdq7w7j2`, `n849mk6pw`, `n0dxbgh4n`, `n86gm7e2c`, `nb6nq0gk7`, `n7kqrp1gz`, `nrq0ddgf7`, `n7h41kfxb`, `nvcx3pchz`, `n5rb96yaq`, `nrmexe8ck`, `nfy8859cq` and `nv6zyxj29`. `nh7pw2jv2` and `nv6zyxj29` each leave a rest that is raised anew once they are closed. `nsb2171rz`, `nrjqw7mwz` and `nxy87nzpv` stay open.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
