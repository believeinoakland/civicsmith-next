import re,json
D="/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-users-docket/"
why={
"slice/docket":"its own requirements and flaws, taken when the package is written anew (wave 10). This branch gives it two handles and changes no act of it",
"slice/public-read":"items 556 and 606: how its tables travel, and what is shown of one destroyed document. It is given one handle here",
"slice/case-drafts":"items 556, 596, 598 and 606. It is given one handle here",
"slice/contradiction":"item 556, and two flaws of its shown candidates and of expunged observations (wave 9). Only its tests' world changes here",
"slice/public-docket":"of the landing that brings its code. One more item is passed on here",
"slice/restore":"of a team's copy being put back. One line of its tests' world changes here",
}
L=[]
for m in re.finditer(r"^  \w{6}  (\S+?)(, which the unit changes)?: (.*)$",open(D+"below2.txt").read(),re.M):
    ids=", ".join(re.findall(r"\bn[0-9a-z]{8}\b",m[3])); p=m[1]
    L.append((p,bool(m[2]),ids))
own="\n".join(f"- `{p}`, {why[p]}: {i}" for p,o,i in L if o)
used="\n".join(f"  - `{p}`: {i}" for p,o,i in L if not o)
body=f"""`slice/docket`, `slice/public-read` and `slice/case-drafts` take the handles of the pieces of wave 5 that #566 started, and their tests' worlds and that of `slice/contradiction` start each family by its starter (harvest map §6 items 525, 528, 529, 532, 556, 606). No table moves and no op's promise changes.

**What it does**

- `DocketStart` gets `docket` and `inbox`, `PublicReadStart` gets `docket`, `CaseDraftsStart` gets `inbox`. What is asked of the public docket and of the inbox goes to those handles; `sources` and `publication` stay for what is still theirs. `app/plane` gives them.
- A kind of inbox item refused at the start is said to be refused by `intake/inbox`, whose act binds it.
- `slice/public-docket` passes on `anyFindingWithheld`, which its paper has.
- The worlds of `docket`, `case-drafts` and `contradiction` start the published, analysis and sources families by `tools/world-*`, that of `public-read` the published one. `slice/restore`'s gives the public door its `docket`.
- Six cases that need an edition deleted, and aren't about the ground, delete it for an order that names it whole.
- The citations of `mtb4xp` in `docket` and `public-read` have its title of today.

**How it was checked**

`pnpm check` passed for `slice/docket`, `public-read`, `case-drafts`, `contradiction`, `public-docket`, `restore` and `app/plane`. After it only comments changed in the first two (the titles above), so they weren't run again. `origin/main` then merged without a conflict. `app/plane`, the one package both sides changed, @@PLANE@@ `ci` runs the rest. `canon package-keys --check` finds every list right.

**Contract changes, and who must act**

`canon merged --dry-run` raises no notice. Each line stands in `docs/engineering/slices/port/owed/w5-users-docket.md`.

- `DocketStart`, `PublicReadStart`, `CaseDraftsStart` and their starts: nobody. `app/plane` and every world that starts them give the handles here. `edge/words`, `ui/published`, `ui/entry` and `ui/settings`, which use these contracts, don't start them.
- `anyFindingWithheld` of `slice/public-docket`: nobody. It is an addition.

**The technical decisions, for harvest map §6**

> **The docket, the public door and the drafts take the public docket and the inbox by handles of their own, before the code moves** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For items 528 and 529. (1) Each start takes the new handle beside the old. *Tradeoff:* until the landings the compiler can't tell one from the other, so one given in the other's place shows only then. (2) A kind of inbox item refused at the start names `intake/inbox`, as the act that refuses it is the inbox's. *Tradeoff:* the name is ahead of the code, which is still in `intake/sources`. (3) `slice/public-docket` passes on `anyFindingWithheld` now and not at its landing, so that the public door is opened once. *Tradeoff:* a package more in this unit. (4) In the public door's tests a document's id is made from the digest its body states, so that the same bytes are the same document (item 616 (1), as this session reads it). *Tradeoff:* no such case has two documents of the same bytes. (5) Tests that need a deleted edition go by an order that names it whole, which stays lawful under item 606. The cases that look at the ground keep it. *Tradeoff:* those change with publication's second landing. (6) This lands before the units that bring capture's and organisations' new starters, by the coordinator's word. *Tradeoff:* those three merge this in and open the same three worlds again.

**Left open**

- `claude/w4-capture-users-slices`, `claude/w4-capture-users-rest` and `claude/w4-organisations` merge this in and make the worlds of `docket`, `case-drafts` and `contradiction` give each family its new handles. The page says exactly where.
- `slice/restore`'s world takes `startPublishedFamily` with the next unit, `w5-users-rest`.
- The `seen` of the kinds of inbox item in `docket` and `case-drafts`, asked for an absent member too, comes before `intake/source-parts` lands.
- The first case of `public-read`'s `deleted.cases.ts` goes over to an order with publication's second landing.

No question for Bob. This branch makes no fault, and knows of none beyond the open notices below, each of which stood on `main` before it. Among them: the code still lets an edition be deleted for unlawful material, which `mtb4xp` no longer allows (nk6kedcxf, nacj7yq2f, n7h0qgxn4), until publication's second landing and wave 10.

**Open notices this branch does not touch** (item 533)

It hands over handles and changes tests' worlds, and none of these bears on that.

{own}
- On packages it only uses, each a flaw or a changed requirement of that package, for its own job:
{used}

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn"""
import sys
body=body.replace("@@PLANE@@",sys.argv[1])
json.dump({"title":"slice/docket, public-read, case-drafts and contradiction take the public docket, the inbox and the starters of wave 5","head":"claude/w5-users-docket","base":"main","body":body},open(D+"pr.json","w"))
print(own[:600]); print(len(L))
