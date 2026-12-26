The words of a standard kept inside the team (a reading-room or paywalled one) went to the assistant through six more readers. They no longer do. A member, signed in or away, and the scheduler's own call get what they got.

## What it does

`keptFrom` of `intake/text` rules them all. What is left out is `null` or said by `membersOnly`.

- `slice/sweeps`: the words by which a document calls its data settled are `null`. `slice/follow-readings`: two versions are compared by counts alone, a portal's entries keep their addresses and lose their words, and a row left out has neither key nor number.
- `slice/registers`: a row of a kept file is found, read and compared by no such call, nor is what the file says of itself.
- `substrate/analysis`: a kept calculation tells its result. Of a table or a cited figure that is kept it tells no recipe, step, listed figure, span, print or digest. A trial, a suggestion and an export over one are refused as `not_a_session`.
- `substrate/money`: a fact tells its amount by digits, its axes, its period, the entities named and its place. It tells no print, no side as written with its identifier, nor what was bought, nor the words of its standing, and no search finds it by them. A row of a table is kept where `substrate/datasets` keeps the table, by any place it was declared from. Which facts may state one payment, and how surely a side is who it is said to be, go by nothing kept either. Digits given as text have `~` before them where the source calls the figure approximate.
- `substrate/money-sums`: `reconcile` leaves open a payer or a payee that is held only in kept words, says so, and compares the other.
- `substrate/ties`: a connection through an entity stands, at each end, on the strongest mention that isn't kept, and is left out where an end has none. A document that names the entity in a kept text alone doesn't count in whether the list is cut.
- `substrate/datasets`: what it answers money of a table's binding says whether the table's words are kept from the call.
- In step: `app/plane`, `edge/words`, `slice/export`, `ui/subjects`, the model texts, `tools/world-analysis`, `tools/world-standing-acts` and three tests' worlds.

## How it was checked

A blind check read it against its contracts. Its findings are mended, but one shown not to be a fault: what a record of a person states (`PersonFact.value`) is the record's own statement (item 906, (8)). Two points that the account had listed as tradeoffs were faults by the contract, and are mended too: `mayBeOne` told a kept payee by the open facts named beside it, and `truncated` counted documents by kept references. Existing cases were lengthened; none was added.

A second blind read, at `2bf7d1343`, found eight more, each verified and mended:

1. A table declared from an open and a kept document was kept by `substrate/datasets` and given by `substrate/money`, which asked of one place alone. Money goes by the table's own rule now.
2. The parties' grade of a fact told whether a kept text names them. It goes by the mentions that aren't kept and is undetermined where none is left: in the fact, the search, the walk, and the calculations made from it.
3. The contract of `substrate/analysis` said that no digest is given. A table's id is one, and stays; the contract says so.
4. The contract of `substrate/ties` promised more than is left out. `shared_identifier` and `file_member` rest on no reference that a reader took, hold no word of a text, and stay; the words are corrected.
5. `reconcile` left both sides open where one was kept.
6. Digits in place of "about $2 million" read as exact. They have `~` before them. That a figure is rounded in print is still said by a fact's `precision` alone.
7. What is kept was asked for once a row, a node or an entity. It is asked once a call, and the resolver of bindings once a table for it.
8. `truncated` may say sooner to such a caller that a list is cut, since the derivation picks its documents for everybody. The contract says so, and why that tells nothing.

`pnpm check` passed for `substrate/datasets`, `substrate/money`, `substrate/money-sums`, `substrate/analysis` and `substrate/ties` after the last merge of `main` (at 943), which changed no package that this changes; for `ui/subjects` and `edge/words` after the one before (at 934); for `app/plane` before that (at 933); and for the slices' packages before that (at 932). The 60 packages that use money, ties, analysis or money-sums were type-checked before these merges, and their tests not run: that is `ci`'s.

## Contract changes, and who must act

Must act: none, for each. `canon merged --dry-run` raises no notice. The reasons, item by item, are under "Must act" on [the unit's page](docs/engineering/slices/port/owed/flb2-kept.md).

- `substrate/money`: `registerKeptReader`, new. `membersOnly` on `MoneyFact`, `FactStanding`, `FigureState`, `FactLabel` and a proposed fact. `SideLabel.asWritten` may be `null`. `factOf` and `statesOf` take `all`. A search part, `members_only`.
- `substrate/datasets` and `substrate/money`: `membersOnly` on `AdoptedBinding`, which `bindingResolver` answers.
- `substrate/money-sums`: `membersOnly` on `Reconciled`.
- `substrate/analysis`: its start takes `keptFrom`. `Input.fingerprint` and `Calculation.resultKey` may be `null`. `not_a_session` on three reads.
- `substrate/ties`: `registerKeptReader`, new. `membersOnly` on the page of `connectionsOf`.
- `slice/sweeps` and `slice/registers`: their starts take what tells which texts are kept. `not_a_session` on the registers' reads. `slice/follow-readings`: `null` where words are kept.
- `slice/export`: `standing_in_words` among what is withheld.

## Technical decisions (harvest map §6)

**The last six readers of a kept text ask where its words stand** (26 December 2026, a session, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It completes items 906 and 914. (1) *Reading* of `5cajqx`: what a record states (an amount, an entity, a period, a result) is told, and the words held beside it are not; nor is a digest, by which a guess could be confirmed. *Tradeoff:* a fiscal year's label is told as written, since it is the period. (2) What is worked out by kept words says that it can't be told: `reconcile` is undetermined, and a side so held tells no two payments apart. *Tradeoff:* the assistant is told of more facts that may be one payment, and its own total may ask which, where a member's doesn't. (3) That a kept text names an entity is told by no connection. *Tradeoff:* `connectionsOf` says `membersOnly` to every such caller, whether or not anything was left out, for to say it only then would tell. (4) The steps of a calculation go whole where one input is a kept table, since a step doesn't say whose its answer is. A table keeps its key, a digest of its bytes, which is its id everywhere. (5) Where words are held without their place, the whole document counts. (6) A slot not filled is closed to everybody but members and the scheduler. (7) A grade that goes by whether a text names somebody is undetermined where only kept mentions could tell, whether or not there is one, and never the lowest letter, which would tell that there is none. (8) A connection that rests on no reference a reader took is told whole.

## Left open

- A walk and a search through connections leave the same out as `connectionsOf`, and have no field that says so. What tells a model so of a walk is on `claude/sm-b2-x`.

- `slice/contradiction` tells the assistant an amount whose print is kept by bare digits, which don't say that it is approximate. This doesn't change that package, and no notice is raised of it yet.

Known faults of what this branch changes: none.

## Notices

- Closed by this: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`.
- Raised by the unit on packages it doesn't change: `n9mqv0s0c` (`slice/looks`), `ng824g28q` (`slice/register-imports`), `nzyzy66w2` (`intake/text`).
- Landed past, by item 533. What stays of an expunged document, which this doesn't touch and which is mended on `claude/sm-22-j` and beside it: `n0yvv2abf` (analysis), `nbpt7z43f` (money), `n8zddmx2v` (money-sums), `nyf25jxyw` (ties), `nskt0cra0` (`app/plane`, once that branch is merged). The new words of `vkn739` on a telephone number written as a figure is, which this doesn't touch: `n9kde17j9`, `nrbc6ntyd`, `nrcjc7ryx`, `n5y9wvbbf`.
- The rest that `canon notices --below` names are on packages that this doesn't change, and stay with their own jobs.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedE2NdB7SmU4kW4U9S
