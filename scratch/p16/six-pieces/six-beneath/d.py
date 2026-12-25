def edit(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('packages/edge/words/src/words/codes/slice-steps.ts',[('by_hand: "Added by a member"','by_hand: "A member added it."'),('by_act: "Recorded when it came"','by_act: "It came in for this step."'),('"An addition to it was taken back."','"That something came of it was taken back."')])
s=open('packages/slice/steps/CLAUDE.md').read()
a=s.index("- **A tie keeps who made it first"); b=s.index("- **The last telling of a step")
s=s[:a]+'''- **A product is one row, with every tie that stands** (`PRODUCT.ties`): a member's own by hand, one for each member, and one for each act that brought it, known again by a mark that names none (`markOf`). `tie` and `untie` alone change them, and each change is an act in the history. The row goes with its last tie; until then it keeps its place by the act that first tied it. The document rests on a member's tie for as long as one stands.
'''+s[b:]
open('packages/slice/steps/CLAUDE.md','w').write(s)
p='docs/engineering/slices/contracts/steps.md'
s=open(p).read()
a=s.index("26. **A tie made by hand"); b=s.index("\n",a)
s=s[:a]+'''26. **Every tie of a product to a step stands by itself** (harvest map §6 item 555): each member's by hand and each act's, shown by whom, when and how, and told in the history when it is made and when it is withdrawn. A member takes back their own at any time; an act's goes by the package whose act it was (`productWithdrawn`); the product leaves the step with its last. A document rests on a member's tie for as long as one stands, so it isn't limited meanwhile (`72kdx3`). *Against:* a member who finds a wrong tie of somebody else's, or of a run, can't take it off the step.'''+s[b:]
open(p,'w').write(s)
open('docs/engineering/slices/port/owed/six-beneath.md','w').write('''# six-beneath: the ties of a step's products, and `over` in the guides' feed

Made before `slice/action` and `slice/assistant` are written. Why each choice was made is in the pull request.

## Met

- `slice/steps`, "Every tie of a product kept, shown and withdrawn by itself, and told in the history (item 555)" (`OWED.md`): `ProductShown` has its ties, `ProductTie` and `TieMade` are new, `untieProduct` takes back the caller's own at any time, and `tie_recorded` is gone, with its words. `productWithdrawn` keeps its signature and does what `action-step-products` of the paper `slice-action.ts` counts on (C11, `nn8yq0343`).
- `slice/steps`, on `stepsChangedAfter` (`w12-projects-contracts.md`, "One job beneath"): the comment says what `slice/projects` reads it for.
- `slice/guides`, `over` in `guideWordsExpungedUnderHold` (`w14-action-contracts.md`, the table of feeds), and the end of the feed in the words of the holds' paper. The root gives `over` as it is.

## Owed by others

- `slice/action`, `slice/assistant`: `recordProduct` answers the product with all its ties, so a caller that wants its own finds it there by when and how, never by the id it gave.
- Whoever builds the screen of a step: nothing shows a step's products yet. It shows each product with its ties, by whom and when, and offers `untieProduct` on the reader's own; the words of `TieMade` are in `edge/words`.

## Must act

- `slice/steps` `ProductShown`, `untieProduct`, `StepActSaid` -> none: `edge/words` alone uses them, and is in step here; no other package has code that ties, reads or takes back a product.
- `slice/steps` * -> none: the other items' comments say the same of ties that stand each by itself, or name what they are for; `restingReader` answers as before.
- `slice/guides` `guideWordsExpungedUnderHold` -> none: nothing reads the feed until `slice/litigation-holds` stands, and `project` is there as before.
- `edge/words` * -> none: the words alone changed.
''')
