The words of a standard kept inside the team (a reading-room or paywalled one) went to the assistant through six more readers. They no longer do. A member, signed in or away, and the scheduler's own call get what they got.

## What it does

`keptFrom` of `intake/text` rules them all. What is left out is `null` or said by `membersOnly`.

- `slice/sweeps`: the words by which a document calls its data settled are `null`. `slice/follow-readings`: two versions are compared by counts alone, a portal's entries keep their addresses and lose their words, and a row left out has neither key nor number.
- `slice/registers`: a row of a kept file is found, read and compared by no such call, nor is what the file says of itself.
- `substrate/analysis`: a kept calculation tells its result. Of a table or a cited figure that is kept it tells no recipe, step, listed figure, span, print or digest. A trial, a suggestion and an export over one are refused as `not_a_session`.
- `substrate/money`: a fact tells its amount by digits, its axes, its period, the entities named and its place. It tells no print, no side as written with its identifier, nor what was bought, nor the words of its standing, and no search finds it by them. Which facts may state one payment goes by none of them either.
- `substrate/money-sums`: `reconcile` says that it can't tell whether two sides differ that are held only in kept words.
- `substrate/ties`: a connection through an entity stands, at each end, on the strongest mention that isn't kept, and is left out where an end has none. A document that names the entity in a kept text alone doesn't count in whether the list is cut.
- In step: `app/plane`, `edge/words`, `slice/export`, `ui/subjects`, the model texts, `tools/world-analysis`, `tools/world-standing-acts` and three tests' worlds.

## How it was checked

A blind check read it against its contracts. Its findings are mended, but one shown not to be a fault: what a record of a person states (`PersonFact.value`) is the record's own statement (item 906, (8)). Two points that the account had listed as tradeoffs were faults by the contract, and are mended too: `mayBeOne` told a kept payee by the open facts named beside it, and `truncated` counted documents by kept references. Existing cases were lengthened; none was added.

`pnpm check` passed for `substrate/money`, `substrate/money-sums`, `ui/subjects` and `edge/words` after the last merge of `main` (at 934); for `substrate/analysis`, `substrate/ties` and `app/plane` after the one before (at 933), `app/plane` before the last two mends; and for the slices' packages before that (at 932). The 60 packages that use money, ties, analysis or money-sums were type-checked before these merges, and their tests not run: that is `ci`'s.

## Contract changes, and who must act

Must act: none, for each. `canon merged --dry-run` raises no notice. The reasons, item by item, are under "Must act" on [the unit's page](docs/engineering/slices/port/owed/flb2-kept.md).

- `substrate/money`: `registerKeptReader`, new. `membersOnly` on `MoneyFact`, `FactStanding`, `FigureState`, `FactLabel` and a proposed fact. `SideLabel.asWritten` may be `null`. `factOf` and `statesOf` take `all`. A search part, `members_only`.
- `substrate/money-sums`: `membersOnly` on `Reconciled`.
- `substrate/analysis`: its start takes `keptFrom`. `Input.fingerprint` and `Calculation.resultKey` may be `null`. `not_a_session` on three reads.
- `substrate/ties`: `registerKeptReader`, new. `membersOnly` on the page of `connectionsOf`.
- `slice/sweeps` and `slice/registers`: their starts take what tells which texts are kept. `not_a_session` on the registers' reads. `slice/follow-readings`: `null` where words are kept.
- `slice/export`: `standing_in_words` among what is withheld.

## Technical decisions (harvest map §6)

**The last six readers of a kept text ask where its words stand** (26 December 2026, a session, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It completes items 906 and 914. (1) *Reading* of `5cajqx`: what a record states (an amount, an entity, a period, a result) is told, and the words held beside it are not; nor is a digest, by which a guess could be confirmed. *Tradeoff:* a fiscal year's label is told as written, since it is the period. (2) What is worked out by kept words says that it can't be told: `reconcile` is undetermined, and a side so held tells no two payments apart. *Tradeoff:* the assistant is told of more facts that may be one payment, and its own total may ask which, where a member's doesn't. (3) That a kept text names an entity is told by no connection. *Tradeoff:* `connectionsOf` says `membersOnly` to every such caller, whether or not anything was left out, for to say it only then would tell. (4) The steps of a calculation go whole where one input is a kept table, since a step doesn't say whose its answer is. A table keeps its key, a digest of its bytes, which is its id everywhere. (5) Where words are held without their place, the whole document counts. (6) A slot not filled is closed to everybody but members and the scheduler.

## Left open

- A walk and a search through connections leave the same out as `connectionsOf`, and have no field that says so. What tells a model so of a walk is on `claude/sm-b2-x`.

Known faults of what this branch changes: none.

## Notices

- Closed by this: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`.
- Raised by the unit on packages it doesn't change: `n9mqv0s0c` (`slice/looks`), `ng824g28q` (`slice/register-imports`), `nzyzy66w2` (`intake/text`).
- Landed past, by item 533. What stays of an expunged document, which this doesn't touch and which is mended on `claude/sm-22-j` and beside it: `n0yvv2abf` (analysis), `nbpt7z43f` (money), `n8zddmx2v` (money-sums), `nyf25jxyw` (ties), `nskt0cra0` (`app/plane`, once that branch is merged). The new words of `vkn739` on a telephone number written as a figure is, which this doesn't touch: `n9kde17j9`, `nrbc6ntyd`, `nrcjc7ryx`, `n5y9wvbbf`.
- The rest that `canon notices --below` names are on packages that this doesn't change, and stay with their own jobs.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedE2NdB7SmU4kW4U9S
