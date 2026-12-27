A line of a staff roster that sets its title off by a comma kept that comma in the name: "Bo Birch, Harbour Master" gave "Bo Birch,". The name now ends before the comma. Meets the flaw notice `nwnserc6t`.

**What changed, all in `found/readers-civic`**
- The staff roster and the organization chart (which had the same flaw) read the name without the comma or semicolon after it.
- A comma of the name's own stays: "Bo Birch, Jr., Harbour Master" gives "Bo Birch, Jr.". What counts as a suffix is the jurisdiction's language's `name_suffixes`; no name or place is in the code.
- Two like flaws found beside it. After a post and a colon, "Harbour Master: Bo Birch, Jr." was split at the name's own comma and so kept whole; it is now divided. A directory's "Bo Birch Jr., Harbour Master" lost the suffix's full stop; it now keeps it.
- A table's cell is read by its column and never divided, so nothing changes there.

**"Cy Cedar, Clerk" is rightly left whole.** The two held profiles name "City Clerk" and "Deputy Clerk" as staff titles, and neither names "Clerk" alone. The contract says such a line is kept whole as `name_not_divided`, and it is counted in `whole`. "Ann Alder, PhD, Clerk" is kept whole for the same reason.

**How it was checked:** the notice's lines were run before and after the change. One test case was added, over the roster, the chart and the directory, with the place each row cites. `pnpm check packages/found/readers-civic` passed, and so did Biome. `origin/main` was then merged in without conflict; it changed nothing in this package, so the tests weren't run again.

**Contract changes:** none. `canon merged --dry-run` would raise no notice.

**Technical decision (text for harvest map §6)**

> **A roster's name ends before the mark that sets off its title.** `found/readers-civic` reads the name of a roster's row or a chart's box without the comma or semicolon that follows it, and keeps a comma that stands before a suffix of the jurisdiction's language. A line is divided only by a staff title that the jurisdiction's profile names: "Cy Cedar, Clerk" stays whole, told as `name_not_divided`, where the profile has no "Clerk". A degree ("PhD") isn't among the language's suffixes, so a line with one also stays whole. Main tradeoff: more lines are left whole than a person would leave, and none is divided by guess. (Reading, the session's: a title before the name and a comma, "Harbour Master, Bo Birch", stays whole too, as before.)

**Left open**
- A name written surname first, "Birch, Bo", is neither split nor turned round. As before, the reader doesn't see it as a name, since it is two one-word parts, so the line gives no row and isn't counted in `whole`. The contract doesn't say that such lines are left out. Recognising them would also change which documents are taken for rosters, so it isn't done here.

**Open notices not touched:** `nkbysawzf` on this package, wave 6's to settle, and `nkm9b30wj` on `found/jurisdictions` (both on `vkn739`): this changes no address and no phone number.

**Known faults:** none in what this changes. No question was raised for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
