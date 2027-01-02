# P2, unit L2: account (claude/br-p2-l2, from 94ca01a353)
**No test was run, and my new cases neither.** Type checks of found/lawyer-file and edge/words pass, and biome. Nobody has opened the page in a browser.

## First: where the cryptography is weaker than the design says
1. **Who can change the file on its way gets the passphrase, and then everything.** design.md says of "the file, lost by the lawyer or on its way": "nothing readable". That holds for who only reads it. The page that asks for the passphrase stands in the same file, unsealed: whoever can change it puts another script there, and nothing in the file can prevent or show that (the page's policy stands in the file too). The page says so before it asks, and advises to take the file only from somebody known, to ask whether it is the one they sent, and to open it offline. **What would help:** the team tells the lawyer the file's own fingerprint another way, or the page is had apart from the file. Neither is designed. The product's choice, so for you or Arch.
2. **That it opens doesn't prove who made it.** Whoever holds the lock (it stands in the team's storage) can make another file that the same passphrase opens. This is found/part-locks' own rule; the page says it.
3. **No audit covers the versions of AES, SHA-256, PBKDF2 and HKDF that are pinned**: their insides were rewritten in December 2026. noble.md has it whole.
The sealing itself I found sound: a pair of its own for each page, 125 bits of passphrase as unit A draws it, each page bound to the taking, the part and its number.

## Built
- **`found/lawyer-file`** (contract 10.8 KB): `writeLawyersFile`, `lawyersShell`, `startLawyersPage`, the types of what a file holds, the words' keys. The form is the rule at its head.
- **`edge/words`**: `words/lawyer-page.ts` (45 sentences), `LAWYERS_PAGE_WORDS` in the contract, `lawyers-page.` in the list; the warnings are protected. Lists brought up: `say.test.ts` (placeholders), `unmet-types.ts`.
- **Lockfile:** `pnpm install --lockfile-only` added the new package, `edge/words`' link to it and the three noble packages, and changed nothing else. Kept.

## Decided here
- **What is on a page:** one line of JSON, then bytes. Copies are lines cut wherever a page is full, so a row of any size fits; files go in pieces.
- **The writer finds by itself what Civicsmith no longer has:** a file that a copy names and that is neither given nor told of.
- **A wrong passphrase and a damaged first page can't be told apart;** the sentence says both.
- **A file's digest is held to as the file is opened,** not only as it is saved: one that differs, and nothing is shown.
- **Each field is held to its type after opening.** JSON made by who holds the lock could otherwise pass for a piece of the page.
- **The policy** also forbids forms, a base address and, where the browser knows it, any text read as markup.
- **The passphrase loses blanks before and after it.** So the one that the lock is made of must have none.
- **The days' end** isn't given apart: the copies are those from the hold's day to the agreement's.
- **The counts are for the whole taking, the same in each part.** In a member's own file they are `null`, and the page says nothing of them.
- The design's "These are all locked copies of that time" became "all ... but for those that stayed out", since the next sentence says that some did.

## The case's calls, held against src (test/opens.test.ts)
- `lockFrom(passphrase, "TAKING-1", "lawyer")`: refuses under 12 characters (passphrase.ts); it has 24. `seal` throws at what is no lock (pages.ts); it gets that one.
- `writeLawyersFile` throws at: a shell without one mark (it is `lawyersShell`'s), an id not of `[\w-]` or a part under 1 (`TAKING-1`, 1 and 2), a file given twice (one is), no `left` last (it is last).
- `lawyersShell` throws at `</script`, `<!--` or a carriage return in the script (`void 0;`).
- Expected, by hand: five pages (about, two pieces of 5 MiB, copies, end); seven `<script`; the hostile text three times among the texts (team, value, the file's name).
- The vectors: noble.md, last line.
One build by the bundler, in my scratch folder, to read the size that the design left open and that the program's half carries nothing of noble.
