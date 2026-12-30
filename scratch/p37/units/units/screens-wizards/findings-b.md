# ui/wizards, part B: the blind reading
The findings were made from the canon, the contract and the code; the file was typed only after account.md, left.md and body.md had been opened, which came in one call with the first type check. Nothing below comes from them.

## Serious, all mended
1. **A colleague's change could be lost, and words land on the wrong steps.** A wizard opened without a version in its address shows the one in use, and is read anew after every act on the page. While its words were being changed, the form kept only the steps' places: once a colleague had put another version in use, those places, and the words already typed, counted for that other version's steps. The form now holds the version it began from, and its fields are that version's own.
2. **A colleague's newer version was passed over unseen.** Saving wrote after it without a word. The form now says that a newer one is there, and asks anew as Save is pressed: one saved meanwhile stops the first press and says so; the second saves. Every version stays in any case.
3. **Words other than those chosen could be destroyed for good.** "What version 2 says", once chosen, stood for whichever version the page read later; a reason chosen on one page of the history stood while another page was shown. What was chosen now names its version, and counts only while it is before the member.
4. **The words of a member, or of another team, stood in the dock as if Civicsmith had said them.** A step of a team's wizard looked like one of Civicsmith's own. The guide now says whose words they are, and the list behind "Show me how" says which wizards are the team's.

## Smaller, mended
- A wizard in use whose side trip leads nowhere now was said to be "Not offered now", with its Start button beside that. It is offered, and the guide passes over the trip (contract, "a broken script").
- Changing a version dropped its side trips to the team's own wizards where the guide hadn't read those. Only the trips that the program finds at fault are let go.
- "Show me how" listed the team's wizards as they were when the member last looked: one that a colleague retired could still be started. It reads them anew, and of two reads under way the later one counts.
- A refusal names the step by its number, and the recording's list had none.
- A copy that was given another name would have been told that Civicsmith changed the original.
- The file to give away could stand under another version than its own.

## Asked, and right
- **Recording.** Only a page's id and an act's name reach the script (`#records`); what the page was about, its title and what was typed do not, nor in an address, an id, the history or a count. The name and the words of the steps begin empty. Every member can read which acts were pressed and by whom, in a draft and in its history; the canon wants the acts recorded (`37g14z`) and each change (`ka5293`). It is said in the dock above the button that sends, each step can be taken out, and nothing is sent before that press.
- **Another team's script.** Its words are drawn as text alone, no markup and no link; its screens and acts are held to those there are as it is taken in, and an act is only rung. A broken, huge, altered or unreadable file is refused in words; a forged one is taken in as awaiting, with "Nothing proves that they made it".
- **The acts.** Contributors alone; approving is offered for another team's alone; a refusal stands with its sentence. A walk under way goes on with the version it began with; where the wizard was retired meanwhile, Finish says that there is none, and Stop ends it.
- **ui/shell.** The act is told before what it leads to opens the next page (`#came`), and no screen's act leaves its page while it is under way: right in every package of screens. No test is needed: the member sees each recorded step before it is kept, and a step not marked as done can be passed.
- 990, 991, 995: "What to conclude is for whoever walks it." Nothing says that a member or Civicsmith decides.
- Keyboard: the shell brings the focus back after a step is moved or taken out.

## Tests
wizards.test.ts and recording.test.ts read line by line against the code, the mends included: right. No test holds the mends of revising.ts and removing.ts: they need a drawn page; none was added.
