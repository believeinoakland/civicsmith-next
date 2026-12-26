# six-beneath: account

Branch claude/six-beneath in /home/user/six-beneath, from main at ad953ee07; committed (ed1efa57b), not pushed. It builds on no other branch.

**Done**
- `slice/steps` (item 555). A product stands once on its step with every tie: a member's own by hand (one a member), and one for each act that brought it, by whom, when and how (`TieMade`); no answer tells the act's id. `untieProduct` takes back the caller's own tie at any time; the product leaves with its last tie; the history tells each tie made and each withdrawn, naming the tie and how it was made. A document rests on a member's tie as long as one stands. `tie_recorded` is gone, with its words. The comment on `stepsChangedAfter` is as wave 12's page asks. The contract is 86,960 bytes.
- `slice/guides`: `guideWordsExpungedUnderHold` gives `over` beside `project`, and says how the feed ends.
- `edge/words`: words for how a tie was made, for the two acts in the history, for `untie_step_product` and `product_not_tied`. No screen shows a step's products, so none was changed.
- Tests: the cases of ties brought to the rule; one new, for two members and an act on one product (it takes the place of two older ones); the migration's case from the present tables; `over` in the guides' case of holds.

**Checked.** `pnpm check` of the three packages: 155 tasks, none failed; biome on them, and `app/plane` type-checked; `canon merged --dry-run`: the merge would raise no contract notice. The key lists match the canon.

**Contract changes, with users** (`canon uses`): `ProductShown`, `StepActSaid`, `untieProduct` (`edge/words` only, in step); new `ProductTie`, `TieMade`; gone `TieRecorded`; `guideWordsExpungedUnderHold` (nobody yet). Comments alone: `ProductNotTied`, `tieProduct`, `stepFinds`, `stepHistory`, `recordProduct`, `productWithdrawn`, `stepsChangedAfter`, `restingReader`. "Must act" is none for all.

**Notices to close by the pull request's number, each with a glance:** `nddaazns5` (`slice/steps`) and `njq1n9e69` (`slice/guides`), both on `j69h1r` (item 556, the two kinds of copy). Neither package has a table of who gave something, so nothing is asked of the code.

**Technical decisions**
- The ties stand in their product's row, as a list, not in a table with a row each, as item 555's tradeoff had it. A migration may change only its own table, so a second table would have left five dead columns in the first, two of them still to be written. *Tradeoff:* a tie is found by reading the step's products.
- How a tie was made is a code (`by_hand`, `by_act`) in place of `byHand`, so that it has words. *Tradeoff:* a name changes, which nobody used.
- A product keeps its place among the finds by its first tie, though that one was withdrawn, so that pages don't shift. *Tradeoff:* it can stand before the ties it now has.
- `untieProduct` answers `product_not_tied` for another's tie, an act's, and none, alike. *Tradeoff:* the refusal doesn't say which; its words say that only whoever added a result can take it back.
- `project` stays beside `over` in the guides' feed, as in `slice/standing-acts`, though the two are the same there. *Tradeoff:* one value twice.
- Migration: an act that joined a tie somebody else had made first was kept without who or when, so it becomes no tie, and old ties in the history read as by hand unless the system made them. No package has called `recordProduct` yet, so no team holds such a row.

**Possible question for Bob** (decided meanwhile by the recommendation; raise on `hc236e` if no open question asks it)
- *May a member take somebody else's hand tie off a step?* Until now any contributing member could take off any tie made by hand. Item 555 speaks of a member's own, and this unit's task says so, and it is built so. (1) Only their own: what a member records is kept until they take it back. Cost: a wrong tie of a member who has left stays, and a document it names can't be limited to a project afterward (`72kdx3`). (2) Any contributing member, the history saying who: a mistake is mended by whoever finds it. Cost: one member undoes another's record. (3) Their own, and anybody's once its member has left the team. Cost: one more rule. Chosen: (1), as item 555 is written; (3) can be added later without changing what is held. Do you agree, Bob?
