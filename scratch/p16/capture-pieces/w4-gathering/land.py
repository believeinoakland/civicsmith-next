import re
p='docs/engineering/slices/port/owed/w4-gathering.md'
s=open(p).read()
i=s.index("- `intake/fetch` `RenderLoad` and `Mandate`:"); j=s.index("\n",i)
s=s[:i]+"""- `intake/fetch` `RenderLoad` and `Mandate`: a flaw notice stands on each (`nbcbp264x`, `n72edy8ab`), and pull request 608 mends both. Until it is in, a part that the browser loaded for an archive's page, made a document, states the page's own instant as the archive's. Once it is: `RenderLoad.archivedAt` is kept with each load and `shownAs` of `src/attempt.ts` gives it on in place of the page's, and the page's own is taken from `Rendered.archivedAt`, with a case.
- `kernel/provenance` `ServedWithPage` (`n64q7711z`): it can't say that an archive served a part at an instant that isn't known, which pull request 608 tells of most loads (`null`). `intake/gathering` needs that before it can state such a part truly. Technical."""+s[j:]
open(p,'w').write(s)

d='/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-gathering/description.md'
t=open(d).read()
def r(a,b):
    global t
    assert t.count(a)==1,a
    t=t.replace(a,b)
def cut(a,b,new):
    global t
    i=t.index(a); j=t.index(b,i); t=t[:i]+new+t[j:]
r("82,476","82,708")
cut("- `pnpm check packages/intake/gathering` passed","- Not run with the real","""- `pnpm check packages/intake/gathering` passed over the real packages beneath it (tests about 2 minutes), and Biome is clean. Nothing of the code changed since.
- Checked blind, in three parts; then the mends that followed were read by a second checker, against the contract. Every finding is settled, with a test wherever the tests' world can bring it about.
- **Not read by a checker of its own:** the last mends alone, `641f46f1a` (189 lines, tests with them). The session that landed the branch read their diff and found nothing.
- **No test walks these.** The tests' world can't bring them about: a call cut off just after it made a file whole, or while it only filed or rendered what it held; an attempt that asked the source nothing after one that may have; a document withheld from the call that asks how it came; an archive found unsound while it was read; an upload dropped as stale while it is taken up; a page's third reading cut off; an unreadable page that comes again; a page's leave failing three times. These of the last mends have none either: the route named where the browser stopped at a body; a run's whole file kept past its day while a call is at it; a request cut back that answers for no other page's look; one archive copy known again by its instant however that is spelled.
""")
r("the packages that use this one don't type-check on this branch","the packages that used the old items don't type-check on this branch")
r("*Tradeoff:* a second fetch of a copy that is held.\n","*Tradeoff:* a second fetch of a copy that is held. (10) A run's file that came whole but can't be filed within the run's day runs out with it. *Tradeoff:* the run asks again.\n")
cut("The first lets a promise fail","## Left open","""It lets a promise fail, so nothing merges until it is mended (items 481 and 525).

- **A part that the browser loaded for an archive's page states the page's instant as its own** (`tkead5`, `hq1y65`). Made a document (`fileOnItsOwn`), its receipt then says for good that the archive took it at an instant that may be days or years off. *To mend, in two steps.* First, pull request 608 gives `RenderLoad.archivedAt` and `Rendered.archivedAt` (notice `nbcbp264x`); then this package keeps each load's, and `shownAs` in `src/attempt.ts` gives it on in place of the page's, with a case. Second, 608 says `null` of most loads, and `ServedWithPage.archivedAt` of `kernel/provenance` has no word for a part an archive served at an instant that isn't known (notice `n64q7711z`): that type needs one, or such a part has nothing true to state.

""")
r("- `edge/words`, `ui/intake`, `app/plane` and `tools/world`:","- `Mandate` of `intake/fetch`: its comment says otherwise than this package does of a redirect under a member's own request (notice `n72edy8ab`). No code is wrong; pull request 608 mends the comment.\n- `edge/words`, `ui/intake`, `app/plane` and `tools/world`:")
r("- `nbcbp264x`, `n72edy8ab` (`intake/fetch`): the known faults above, both raised by this piece. They stand in the way until `intake/fetch` is mended.","""- `nbcbp264x`, `n72edy8ab` (`intake/fetch`): both raised by this piece, and mended by pull request 608. They stand in the way until it merges.
- `n64q7711z` (`kernel/provenance` `ServedWithPage`): the second step of the known fault. It stands in the way.
- `n8psfhbz8` (`intake/capture` `cutArrivals`): a redacted copy keeps the longer address of a paid result as a removal's reason. `intake/capture`'s to mend, in this same pull request; nothing is asked of this package.
- `nckq250j3` (`fleet/browser` `Load`): it gives no `memento-datetime` of a load, so more instants stay untold. That package's; nothing false comes of it.
- `npn44n0kg` (`7senfn`, `slice/looks`): the bringing in of a register becomes a reason for a look. That package's; the looks made here have the same reasons as before.""")
open(d,'w').write(t)
