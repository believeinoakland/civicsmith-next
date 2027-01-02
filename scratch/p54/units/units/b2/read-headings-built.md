# The headings as built: read by a fresh reader (Port #54, 2 January 2027)
Branch claude/br-b2-headings, read from d260800dc3 (0ea42d95c8, 5006040857, 38651c405e; of B2's judge only what the merges touch). **No test was run.**

## 1. The places by the types
| Place | Who may say it, or ask it | Who is shown it | What it opens | When it lapses |
|---|---|---|---|---|
| `headingsOf` (datasets) | any call that sees the document | who sees a declaration of the table (`tableSeen`) and from whom nothing of its place is kept (`isTableKept`) | headings at once, cells on asking; a cell in doubt makes its column `null` | the file gave way, the document or the table was removed |
| `listsPeople`, `columnRead` (filing-facts) | the letter's page, the act, an owner's To-do, each by its own sight | nobody by itself | `null` cells stay "unread"; only a column read whole with nothing in it is "empty" | with the table; public documents answer `false` |
| `nobody`, `figures` | each approver, writer or not, where the program offers it | its giver; who sees a column that it was said of | that approval alone | another column, a cell that reads otherwise; each approval asks anew |
| `publicAt` | an approver who wrote none of it; a writer where everybody who may approve wrote some. Never of a marked photo | the same; the document that says where only to who sees that, else "withheld" | the same | the same, and another file in the exhibit's place |
| `wrote` | nobody says it: worked out in the transaction | with the word | nothing | never |
| `othersWhoAct` (was `actsAlone`) | filings alone | nobody: only yes or no comes of it | the writers' exception | asked at each read and in the act |
| To-do `approved_lists_people` | - | each owner, by their own sight | nothing, and holds nothing up | once an approval covers every column that this owner sees |

## 2. Wrong, and mended
1. **A writer could pass as no writer** (`writersOf`, filings src/lists.ts). Sentences were compared as filled, and parted by each version's own language. So Ann's "On {{day}} you refused" was Bo's alone once he gave a version in which the day read otherwise, or a quotation was read anew after its document's file gave way; the same where a version in another language parts words elsewhere. Ann could then say "Anybody can get it" of her own letter. Now a sentence counts also with its blanks left bare, and each version is parted by the latest one's language too.
2. **A cell that couldn't be read could be told as empty** (datasets src/headings.ts). One table declared from two places of a file has one key; only the first declaration's list of unread cells was asked. Now that of every declaration that the call sees. And a column with a cell listed as unreadable is unread, whatever text stands there.

## 3. Arch's answer, built
Two members (or more) who all wrote some of it, with nobody else who may approve: each may say it, and the history says so.
- filing-facts: `actsAlone` is now `othersWhoAct(sight): readonly Actor[] | null`; `null` where it can't be told, and then a writer may not.
- filings: may be said if each of them *surely* wrote some. Somebody who gave an earlier version whose words are gone counts as a writer against themself, but not as one who opens the exception for another: it isn't known that they wrote any.
- Contract (99,823 bytes; 177 free), the refusal's words, two sentences of the page, SUMMARY. The page under such a word: "The member who said so had written some of the letter too. Nobody who had written none of it could approve it then."

**The case, by hand** (lists-public, turned; not run):
| Act | Line in src | Why it passes |
|---|---|---|
| `bo.contributes = false`, then ann reads | `othersWhoAct`: active, contributes, joined TIPS. Cy and dee never joined it | nobody is left, so `true`; `isStopped` is false and `refusedFor` empty |
| `bo.contributes = true`, bo reads and approves v1 | `contribute(ctx)`, `placeRefused`; `nobodySaid` | as before; he wrote nothing |
| bo revises | `text_sent`, `text_moved` (prepare.ts) | not sent; `seen` is read just before |
| ann and bo read v2 | `writersOf` | the vote's sentence and its cite first stood in v1 (ann), "Please answer us." in v2 (bo); each is the only other who may act: both `true` |
| ann approves v2 with `{ document: answer }` | `placeJudged`: seen, and not the exhibit | kept with `wrote: true` |
That a writer may not while a non-writer may approve is held by the first part (ann at v1). The mends of section 2 have no case: by reading alone.

## 4. Looked for and not found
- **A list that isn't public going out:** only by a word, or where the approver doesn't see the table; an owner who sees it then has the To-do. Both are in the design. `null` from any column makes `maySay` `null`, never "nobody".
- **Headings told to who can't see the table:** none. The page gives headings by the caller's own sight; `nobodyShown` gives others an entry only if they see such a column; the id of a document that says where is withheld by itself. `othersWhoAct` gives no name to a page.
- **Order of refusals in `nobodySaid`:** a writer is told that another says it; then not asked or twice; then unsaid; then the place; then why. A marked photo never gets there, since the judge refuses first.
- **`actOnAction` against `othersWhoAct`:** the gate lets in joined members and owners in their own session who contribute; the three readers say the same of somebody with no session. It doesn't ask whether another sees the exhibit, as the account says.
- **The four traps:** ids on the page come from what the call was shown, and `null` is passed over; the parser's `isObject` refuses `null` and a place with both forms; the guards beneath (`tableSeen`, `standsIn`) are asked per declaration; no new place reads a time that may be missing. An expunging takes the address too (it goes by every slot of the act).
- **The shortened comments of filings' contract:** no rule lost.

## 5. Left as it is, to know
- Who rewrites every sentence is its writer, and who wrote it first no longer: by the contract's words.
- Who put only Civicsmith's own statement in, or only the list on the action, wrote no sentence and counts as no writer.
- A document with the very same bytes as the exhibit can be given as the place. Civicsmith checks no place.
- Nothing checks that the address isn't a private share link (in the account).

## 6. Runs due at the joint
As in left-headings.md; the same suites, none more.
