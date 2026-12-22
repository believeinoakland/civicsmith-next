# `slice/guides`: the port

22 December 2026, branch `claude/s-guides`. Every item of the contract is bound. The package type-checks, Biome is clean on it, and its tests pass. `CLAUDE.md` says which file holds what.

## Tests

The old suite has 61 tests in 9 files. I triaged them by title, with the triage in `contracts/guides-port.md`; the split is an estimate.

- **Kept, written again through the contract (about 35):** writing, proposing, retiring and their refusals; sharing and taking in, byte for byte; the text's shape; the library's entries; the order in force; listing; procedure guides (unsourced route, kind, order, label).
- **Dropped (about 26):** the approving review, the word lists and their openers, refusal numbers and sentences, declared ops, the old table's migration, the channel between groups.
- **Now in the suite: 76.** 70 run in workerd: `arguments` 3, `acts` 18, `text` 12, `between` 8, `proposals` 12, `reads` 10, `procedures` 7. Six run in Node. They cover every refusal code and the tests `contracts/guides-port.md` says are owed. Each act's refusals are held together: its dry run lists them, the act stops at the first, and nothing is written.

## Contract changes

No other package's contract, source or `package.json` names `slice/guides`, so **no notice is needed.**

| Item | Change | Reason |
|---|---|---|
| `setAsideGuideProposal` | new | a proposal must be able to be set aside (`b386fv`; notice `n30s3twxz`) |
| `GUIDES_READINGS` | new | an export needs each package's readings |
| `ProposalUnknown` | comment: "or set aside" | the same notice |
| `TextMalformed` | comment: half of a surrogate pair too | storage would keep another character, and a review is kept as written |
| `Page` | comment: may hold fewer than asked and still give a position | 200 guides at their limits are too large for a storage object's memory |
| `GUIDE_TARGET` | comment: a rules check that fails is passed over in what is published | else a broken check hides what every act on the guide needs, on a team with no AI too |
| `acceptGuideProposal` | comment: words that are the proposal's to the letter are not the member's own | `eg4sh8` |
| `ProfileGuides` | comment: `not_given` does not say whether a guide is missing | `vh1bas` as reworded (see Questions) |
| citations | `253k7z`, `mwn2ab`, `j69h1r` added | folded since the contract was written, or new |

**Notices taken:** `n30s3twxz` whole. `n5hsy9zme` (`vh1bas`) as far as this package can: the rest needs `found/jurisdictions`. No citation title is stale.

## Decisions, with tradeoffs

1. **One list of refusals per act, read lazily** by the act, its dry run and what is published, so they cannot differ. An act judges and writes in one transaction with nothing awaited between, so two adoptions at once leave one.
2. **Order of refusals:** the capability, the guide, where it stands, whose it is, its text (form, then rules), then what was entered. A guide that is the team's or retired gives that code alone, not also whose it is.
3. **The rules check is asked of a faulty text too** when a member checks it or asks a dry run, so every fault is told at once. *Cost:* the check meets texts past the limits, and must not throw on them.
4. **A kind in a member's own words is compared with all its spacing removed**, so "staff report" and "staffreport" are one kind (the contract: "differ only in letter case or spacing").
5. **A text is kept as written, untrimmed.** Blank means nothing visible: white space, controls and invisible marks alone.
6. **A page ends once its guides pass 4,000,000 characters.** *Cost:* a caller who counts items instead of reading `next` stops early.
7. **A position among procedure guides names the guide and which act on it put it there**, so one withdrawn or adopted again between pages hides no other. Positions elsewhere are the last item's id or number.
8. **A file's form** is canonical JSON of `civicsmith_guide: 1`, the guide and the team. Anything not byte for byte what `shareGuide` writes is unreadable. A file already held is answered before its text is judged. *Cost:* a later form needs its own reader.
9. **Setting a proposal aside is reasoned**, its rung being unassigned (`bw2r6f`), though the reason may be left out (`b386fv`); it needs the contribute capability, as taking one up does.
10. **A purge of a project takes the proposals of its runs.** Guides taken up from them stay, naming a proposal no longer held.
11. **Profiles that write the same guide are shown together** where a third disagrees.
12. **Each op parses its arguments again** when another package calls it, so no call passes a limit. *Cost:* a second pass over a text of at most some hundred thousand characters.
13. **The library is an argument inside the package** (`startOver`), since the release's is empty and its rules must still be tested.

## Kept in one place, should Bob change an answer

- Who may take a guide out of the team's (question 2 of `contracts/guides.md`): `teamsStands` in `src/standing.ts`, used by withdrawing and sharing.

## What a member meets that the canon does not state, beyond `contracts/guides.md`

- Only a member who may contribute sets a proposal aside.
- A member cannot accept the machine's procedure guide word for word by saying the words are their own.

## For others

- **`found/jurisdictions`** (its open notice `naeph4f6b`): mark the kinds that follow a procedure and have no guide yet.
- **Composition root:** binds `GUIDE_WORK_KINDS`, registers `GUIDES_READINGS`, gives the readers, fills the rules check.
- **`slice/assistant`:** its rules check answers a list synchronously, and must not throw on a text past the limits.

## Questions, both technical

1. **`vh1bas`: how does a profile say that a guide is missing?** Nothing in a profile tells a kind that follows no procedure from one whose guide is owed. *Recommend* an entry of `procedure_guides` that names the kind and says `missing`, with its basis; then `ProfileGuides` gains a `missing` state here. Meanwhile both read `not_given`.
2. **`9vk4q9`, `etn4a5`: how is a guide or a review that may not be held expunged?** The contract offers no act: guides, reviews and reasons are only added to, and only a purge of the whole store removes them. *Recommend* an expunging act in the shape of `slice/looks`' `expungeWords`, for a guide's text, a review, a reason and a proposal. Not built, since it adds an act and says who may take away another's words.
