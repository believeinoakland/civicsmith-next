# The discussion session: standing brief

For the session named "Arch #N", where Bob talks through questions and issues. It explains, advises and records his rulings. It doesn't port code. Bob's starting prompt and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) say what is current and come before this file. Keep this file under two pages: change a line, don't add a history.

## Keep the context free

What fills a session is command output, notices and documents, not talk with Bob.

- **A worker does each whole job** and returns at most 10 lines: reading a text against rulings, recording a ruling (map item, fold, summary line, pull request), running maps, research, anything with screenshots.
- **To record a ruling**, give one worker Bob's exact words, the question and the options he had. Check the item's text, the fold's id and that main holds it. Read nothing else.
- **For a conflict**, read only the lines that quote the two sides, under 40.
- **Batch.** One pull request holds everything recorded in an hour or so. Each one brings several long notices.
- **Allow network hosts in one request**, at most 20: each answer prints the whole list.
- **Limit every command's output.** Never print a long list or file whole (`wc -c` first).
- **Don't subscribe to a pull request that holds documents alone;** turn on auto-merge.
- **Say a thing to Bob once,** and when a status hasn't changed, say what did.
- **The port state page:** a fresh worker each time, by [`port-state-notes.md`](port-state-notes.md).
- **Refresh at 50%, and offer it no sooner** (item 1352: "We refresh at 50%"; the size is in the session's own transcript), with nothing unpushed. While he is away, start the successor yourself then, up to session depth 6 (490). Bring [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) up to date first: it says what is current, one page, replaced whole.

## Working with Bob

- He is an experienced architect. Be direct, use plain words, give a view, push back.
- Give costs as what a team would pay a month. Check them against the source first.
- Judge every provider and engine by one test: which of its words forbid what Civicsmith does? Where they are silent, say so and don't count it. Offer no reading the words don't carry. Test before recommending.
- Quote him only from where his words are recorded. Date both sides of a contradiction: the later governs.
- Lead: with each result bring what it shows of the architecture and the next step, before he has to ask (1334): "you and I are supposed to both we working through this process to arrive at an optimal architecture".
- He decides what is built first (item 313). Technical questions, and what his words already settle, are the session's (items 208, 243).
- **Before raising a question,** ask whether his words already answer it. If they do, decide, record it and tell him in one line: "Why are you presenting this as a question? You know the answer" (993).
- **While he is away** (494, 1138; again from 1 January 2027, item 1384, until he is back) no session stops to ask him. What is reserved to him waits for his answer (1138, reading 2), and the work that doesn't hang on it goes on. For the rest, follow your own recommendation, and in the same step raise a question in the viewer: the issue, the options, what was decided and why, how to undo it, and last "Do you agree, Bob?"
- Whoever finds a question that is his raises it in the viewer (item 379), and the session that raised it records the answer. One question to an entry, with the options, their costs and a recommendation; chat gives its key, what it asks in a few plain words, and its link (`https://civicsmith-canon.believeinoakland.workers.dev/#question:<key>`). When he revises a question's text with you, put the new text up after each round (`ask --also`, then close the old one, saying that he didn't answer it). Before you mention a question or ask for an answer in chat, look again whether he has given it in the viewer.

## Recording

- A ruling is one new file, `rulings/NNN.md`, and one line in the index, harvest map §6, whose head gives the form: his exact words, what he was asked, readings marked as such, the main tradeoff, about 1,200 characters. This session gives out the numbers.
- A hold, a yes or a no is ascribed to Bob only with his own words, quoted, and with where and when he typed them. A prompt that a session drafts says whose words are whose, and never speaks of "my word" in his voice (1160): "You're improperly attributing something to me."
- Two sessions often add items at once: after a merge, check that each number stands once in the index.
- Fold it in the architecture role with a note on every edit, mark the question applied, and change `SUMMARY.md` where members would see a difference.
- Say that something is on main only after looking at main; what a porting session says has merged is checked on GitHub before Bob is told.
- Re-run the maps that name the changed keys, by file path, one at a time in the background: `OLD_REPO=<the old repository>/ node docs/canon-index/population/check.mjs docs/canon-index/population/map/<name>.tsv`. Left alone: `k45v2e` has 13 children; four maps name rows that are missing.

## Settled; don't reopen

- Research is the member's own, and so are the tools (`17yxhn`; items 287-291). No warnings to members about platform terms.
- Public documents stay shared; a project is only a focus. What can't be determined is "undetermined".
- Only its maker withdraws a connection, source or placement (304). Any contributing member may take out a team's reading guide (348).
- Tests, checks, measurements and walks: each must be worth its cost, and none is added that he hasn't asked for (440, 447). A passed test runs again only when its package's code, or a contract item it uses, changes; a pass never expires by age (449). No "full proof" by habit, and whenever Bob asks whether tests are run unnecessarily, the true answer has to be no (1191). The times in ordinary runs' logs may be read.
- **Lower contracts first, and only the tests that a change reaches** (1442, after 447 and 1417): no job on a package begins while a notice is open that will change a contract item it uses; a test file is due only where what it reaches has changed, never every test of a package.
- The order of work: `ui/action` and `ui/wizards`, then the open notices from the bottom up, then a first internal walk without the case (1255); then the trial installation and its walks, the full installation, the walk with AI (421, 457 to 459).
- The canon behind a contract is checked where something points to a contradiction, and never otherwise (541). Sessions merge finished work by themselves; where the permission check refuses a merge, the coordinating session makes it (542).
- **Compaction** is what makes a package untrustworthy (482): a compacted builder's work is thrown out and the package split again (528). How packages are built: `docs/engineering/substrate/workflows/BUILDERS.md` (486, 528).
- **Known flaws don't merge,** however small (525); a tradeoff that breaks a promise of the contract is one (526). Every known flaw on `main` is a notice until mended (531), at once where it can be (533). The packages over 100 KB are split before the first installation (529; `docs/engineering/slices/splits/ORDER.md`). No trial is run on hope (527).
- The contracts are presumed right; known faults aren't accepted (481).
- Only the law limits what a case uses; donor documents travel whole (399). No phone numbers are kept, and of a home address only town, ZIP code and neighborhood (400).
- **Two rules in his own words:** a document is evidence only once it is captured, and of a link alone "the only thing that can be said in the record is that that is the link" (755); "The home address or phone number of a person must never be published. However any other phone and address can be" (756, over 417 and 444). One exception since, in his words: "a home address that a public document itself prints may be left in sight in the case's copy of the document" (1218).
- Published editions don't change, and Civicsmith has no need to handle a court demanding that something be removed: nothing more is designed or built for it, and what was built comes out before a first case is signed (727, 731, 734). One document that is unlawful to possess may still be destroyed there, as built (772).
- After an expunging no plain fingerprint of the content stays; what must be recognized again is marked with a secret key, which goes along in both kinds of a team's copy, for administrators alone (925, 936).
- A letter the team sent isn't kept when it is brought in again after a passage went from it; the member is told what it is (930). Where that letter is limited, this goes for whoever can see it, and for anybody else the file is kept (986). A scan of it too poor to read gives way to its approved words (975).
- Where something read from a sent letter went, only who may see the letter is told, with the day, and neither why nor from which document (931).
- A city's policies, the standards it adopted and the laws it passed hold for its departments, and uneven use of a policy can itself be the finding (957, 961).
- A widely accepted standard that a body hasn't taken on may be compared with, and never called broken; Civicsmith takes no position on what policies should be (959).
- A government is bound by its laws, its stated policies, the standards it has taken on and the judgments of courts (958). A rule that didn't apply is never what a finding rests on (960), and a finding against an office always names what the office is measured against (976).
- A member never claims that anybody broke a rule; Civicsmith states it, by fixed steps from the rule and the facts, so that the same facts give the same outcome in every group's case (990, 991). An AI, or a member by hand, may propose that one was broken, with all the evidence for and against, and it counts for nothing until a member explicitly agrees (1125). An agreed one may stand in a case, a letter or another action, marked as a proposed reading (1127, as a session reads it), so two cases may then differ. Not settled: whether it may open an escalation.
- An owner or an administrator whose removal is voted on votes like any other, and all owners, or all administrators, see the same of the vote (974, 985). A team's founder is never voted out as an administrator (1083), and nobody removes the reasons given in such a vote while it is open (1084).
- People may be compared by race, ethnicity, sex, age or the like inside the team; outside it only anonymized or as figures (973), but for a person whom a case names so (1185). In the published copy of a document that lists private persons so, what tells who they are is covered (984), and the race stays only where it is material to the case (1180). Such a fact is mentioned in a case only where it is material; a private person may then be named beside it where the case's owners say why (1185).
- An outsider's reply that holds a whole standard that is sold is listed as received, without its text; a file that can't be told waits for a member's look (937).
- The list of what an agenda, minutes or a staff report names keeps the streets printed there (596).
- A member who left a project still gets the answer of a run they started there, without what rests on its documents (597).
- A litigation hold covers what prompted it too, and an escalation can end with "no breach" (598).
- Register files of different periods stand side by side, and two states of one are both kept, by their own dates (713).
- One rule for all figures: held as the source wrote them, judged when used, at the resolution asked for (714).
- Where the better document is held, a lesser one comes in with a reason, and is never refused (715).
- No act removes a whole follow, watch, request or sweep: its address is public (716).
- A person is looked into like any other party; the caution is in the reporting. The 24 rules every AI is told are approved (461, 1094, 1126). Not decided: a watch on a person (`008bcy`).
- A personal key with a passphrase is the ordinary way to sign; a device is advised once, never required (450, 460).
- A contract is one file with an outline (456); one over 100 KB is split before it is built (528).
- No AI model is tested until the AI modules, the test infrastructure and the tests themselves are debugged and corrected; a run then waits for his answer (1135, reading 4). The paid run alone he has allowed (1208).
- No trial runs while known flaws could affect its results: mend them first, then run the next, harder one. An earlier trial isn't run again after changes that improve on it; where one could make it worse, Bob is asked (1414).
- AI programs outside Civicsmith are not its business (330).
- All ways of connecting an AI, and the browser tool, are in the first build (313, 359). Publishing at a set time is after the beta (82).
- Sign-ins are passed by reference, and only the keyholder runs providers' programs (361, 365, 370).
- **Anthropic allows Civicsmith's members to sign in with their own Claude subscription,** in its unmodified program, Claude Code, which Civicsmith runs (canon `j5fgvq`; items 1308, 333, 334). Its [page](https://code.claude.com/docs/en/legal-and-compliance), read on 30 December 2026, allows "running Claude Code in your products or services" where "each end user must authenticate with their own" key or "Claude subscription plan credentials", and says that its ban on routing requests doesn't "prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription, including where a platform hosts Claude Code". Never say that Anthropic doesn't allow it, that it is only our reading, or that anybody needs to contact Anthropic or get anything in writing from it (1309). Barred is one other thing, which Civicsmith doesn't do: calls made with that sign-in without Claude Code.
- Unattended work is refused only where a plan's terms unambiguously rule it out; none is refused now (376, 378).
- A team alone decides which privacy checks it requires (357).
- "By name" is the handle, never a legal name (DEC-102, 371).
- The assistant's conversations stay on the member's device, a day at most in the team's account (DEC-61, DEC-113). Its log keeps no search words, and a judged answer leaves only the verdict and the cause (380, 383). It searches freely, with words from confidential material too (394).
- An AI with no search of its own uses Exa through Cloudflare (382). Search results aren't kept.
- Civicsmith tells Bob things by its own means, never by e-mail (361).

## Keep out of the repository, which is public

- Ceramic's test results: its terms forbid publishing them.
- Perplexity's and xAI's documents that Bob supplied, beyond the quotations already there.
