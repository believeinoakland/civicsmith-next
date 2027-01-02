# slice/following: account of both writers (branch claude/w8-following, worktree /home/user/w8-following)

**Done.** The package is written whole to its contract, every item bound, `src/later.ts` gone. `pnpm check packages/slice/following` passes (2 tasks ran, 0 failed; its test task 68 s); biome is clean; the key list is current. Two commits of part 2, f7b4c27d6 and 258e6949b, are committed and NOT pushed (the task doesn't say to; origin has part 1, 6cf915822). edge/words' tests weren't run: no code was added to a contract, and the words are the landing's.
Page: docs/engineering/slices/port/owed/w8-following.md, with what app/plane and edge/words need, each code's values, and the codes nobody meets.

**To be decided before the landing (gaps of the contract, left as they are)**
1. `FollowingStart` has no handle of intake/fetch, so no act keeps the member's browser (`keepBrowser`, m3nvka). A follow whose member did nothing else that keeps it is never read (`browser_unread`), and `takeOverFollow` doesn't end that as it promises. Technical. Recommended: `readonly fetching: Fetching`; the four places are on the page; then `presents` goes from the tests' world.
2. `FollowChangedCode` has no word for a register whose page holds no rows read here (`rows.why: "no_rows"`), a standard's page among them, whose text was judged `changed`. Told as `differs_untold` today ("nobody could tell how"), which isn't true of it. Technical. Recommended: a code `reads_otherwise`.

**Contract changes:** none; items bound only. Must act: none.

**Notices taken:** flaws n78qx3m7p, npsqh258p, nexvbzeb9, nm7bt8c7x; requirements n4xy4nd6h, n728sn36y, ncayvgnvg, n3kk52dev. Met by the other pieces: nakhwgshs, nvxazjeqv. n115fsra4 is closed by item 716. Raised by writer 1: a flaw on `normOf` of substrate/norms (a read with no call's context); until it is mended src/policies.ts makes a context by a cast.

**Decisions of part 2, with tradeoffs**
- A table more, `policy_held`: the ids of the policies that the feed of norms told of, never exported, read again from the feed in a copy put back. The upkeep goes over it daily, so a policy whose text gets a public address later is watched too. Tradeoff: every policy is judged once a day.
- A proposal's position is its id; one decided keeps its number, so a list goes on after it. Tradeoff: after one that was expunged a list is read from its start.
- An expunging asks the hold of the bundle its rows go with: the follow, a proposal's project, or the whole store. If a proposal is taken up while the hold is asked, it is asked anew.
- `declineFollow` has the rung `reasoned`, as `declineStanding` has; `expungeFollowWords` is terminal, never undone, and asks for the password.
- One reading gives at most one item for what was compared and one for what is gone; several pages gone at once are one item with their number (yhdy2t). Tradeoff: the item names an address only where it is one.
- `changesUntold` tells every difference that no item tells but a dataset's, a policy's routine one included, as the contract's words are. Tradeoff: a member's mark tells of small changes too.
- FOLLOW_UNREAD goes to all who see the follow; the contract names nobody. What keeps a thing from being asked comes before what its last reading met, and being overdue last. Tradeoff: one follow raises one item, and a second reason stands only in its detail or in the list.
- `compareCaptures` is offered beside `compareVersions` where no rows were compared, since the latter refuses then. This is more than the contract's comment names.
- `heldChange` counts a later version by the day it begins, from the first serving of the copy before to that of this one, both days in: the other versions of the instrument, and those that supersede it one after another. An unstated end leaves nothing open. Overrides are read by `inForce` of each portion on both days.
- `followReader`: a follow that was stopped counts until the day before, by the team's zone and not the body's. Tradeoff: near midnight a day's difference where the zones differ.
- `raised` of FOLLOW_PAUSED is `null`, "member_gone": nobody tells since when a member is inactive.
- Item ids are `following-1` to `-5`, the kind of work `follow`. They were NOT held against edge/words' lists, whose files weren't opened: the landing must.

**Decisions of part 1**
- Names in an address are looked up by each of its words, then read whole here; names of a query's fields aren't read. Tradeoff: a search for each word, and a name written as a field's name passes.
- The row answers every question, and the record's document is written with it, by one function pair in one transaction. Tradeoff: what a follow says stands twice.
- A takeover and a new last day write no new version of the record. A superseding policy ends the watch only where it is open to all or limited to exactly the same projects. Tradeoff: some watches go on for a policy that is over.
- A portal's prefix that is no address counts as none. Refusals come in one order: session, capability, what is unseen, the part taken in the project.

**Not shown by a test**
- `overdue`, `leads_elsewhere` and the other codes of WhyNothingRead but `unreachable`, as items.
- A register's rows compared here (`rows_changed` is shown by a stated interest); `heldChange` by an override; `asked` that throws.
- In the hold cases the tests' check answers for the id asked, so that a hold on a project covers its follow by the focus reader rests on the registration alone.

**Tests' world:** contents' passage reader and reading listener are stood in for, so that texts are read and policies can be declared; `isGone`, `given` and `policy` are new. tools/workers-test is unchanged.

**Slips.** Writer 1 read slice/follow-readings' contract in large part by file and grepped its src once for "browser". Writer 2 ran `canon stale slice/following`, which reads main and named three places of the old package. No old code was opened.

**Possible questions for Bob:** none.
