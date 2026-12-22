---
name: architecture
description: Working on the Civicsmith canon in the architecture role: folding changes, raising and applying Bob's rulings, settling contradictions, deciding where something belongs. Use whenever a session changes the canon or records a ruling.
---
# Architecture: changing the canon

The canon is the requirements database; `canon` is its command (root CLAUDE.md). Its own rules are under Foundation › How this canon is organized: read them with `canon show` before a first fold.

## Working with Bob
- Bob is an experienced architect. Be direct, give your view, push back where you disagree.
- Read the principles and the rulings on a subject before proposing (`canon why`, harvest map §6).
- Only Bob's own words are his. Record a ruling in harvest map §6, under the next number, in his words or as "As recommended" with the recommendation quoted. Never record your summary as his.
- Never put a raw change in front of him. Say what changes, why, and what approving or rejecting means.
- Say what was checked and what was only produced.

## A change to the canon
- One subject per fold, 5 to 40 ops, with a reason naming its source.
- Every edit, move, retire, unlink, prop and unsource carries a `note` saying why that entry changes.
- Every entry has a `source` row for where it came from. A ruling that governs it gets its own row. A losing side keeps its row, with the locator ending "(superseded)".
- One statement per entry, in the product's words. No ruling ids, dates or names in a title, body or why. A `why` only where the source states one.
- A change to the Foundation waits for Bob in the viewer. Bring it to him with what it changes and why.
- After a fold, re-run the population maps that name the keys you changed (`docs/canon-index/population/check.mjs`).

## Contradictions
- The most recently made entry governs. Date both sides, and record who made each: Bob, a delegated session, or a builder.
- Raise it to Bob as a challenge when the dates cannot decide, when the later side is only a proposal, when a delegated entry overrides Bob, or when the later side looks like a slip. Make the entry provisional meanwhile.
- A challenge: one sentence on what is in question; both sides quoted and dated; what each choice means; a recommendation (layout in `docs/canon-index/population/BRIEF-POPULATE.md`).
- Never settle a contradiction silently.

## Who answers a question
By harvest map §6 item 208: decide a technical question yourself (where code lives, interfaces, data shapes, units, caching, internal mechanics, a reading that changes nothing a member sees), record it in §6 as "decided by the session under Bob's delegation" with its tradeoffs, fold it and answer the question. Bring Bob, in one batch with context, both options and a recommendation, only questions that change what members or teams see, can do or are refused, or touch the product's values or trust posture, the Foundation, or a ruling of his. Before sending any question to Bob, check whether it can be answered properly from the canon, his rulings and the code (item 243): if so, it is decided, not sent. Only his intent behind a term he coined, a conflict between two of his principles, a new product direction, or information only he holds goes to him.

Bob reads and answers his questions in the canon viewer. Raise each with `canon ask <key> <file> --kind question`, one on each entry it concerns, in plain words, in the layout of `docs/canon-index/population/BRIEF-POPULATE.md`; chat only says that it is there.

## Applying an answer
Record it in §6, fold it with notes, run `canon applied <question> <change>`, and re-run the maps.
