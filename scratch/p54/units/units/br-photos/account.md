# Item 1217 as built (claude/br-photos)
- **One reading:** `photoNow` (slice/renditions src/marks.ts): public by the record; else by a standing mark's `publicAt`; else a list as soon as one standing mark says so; else, with an answer, the marks that cover; else unchecked. `madeOf`, `coveredPhoto` (copies.ts), `standsAt`, `shownPhoto`, `carriedPhoto` all ask it. `photoSaid` gives it to other packages.
- **Kept:** table `mark`, step 2: `lists`, `public_at`. NULL in both: a mark from before.
- **A copy nobody asked for** (a photo that came to be public after its file was looked at, or marked before this change): `askForCopy`, from `photoMarks` and `carry`, sets it due; the case waits (`copy`) until it is there.
- **A held case lapses:** `carriageLapsed` by the copy's digest; marks count there only where the photo wasn't public by the record; `coverMark` holds that a photo is said to be a list.
- **`Carried.private_list`** has `is`, so that a listed photo stays a `photo` and isn't offered to `checkHomeDetails`.
- `DocumentShown.photo` tells the Photos step what holds of each; `public_by_word.by` is null of a photo.
- slice/case-judging `private_list_told`: a photo may be one.
## Ran and passed
`once`: slice/renditions test/photos.test.ts (new), ui/case test/ceremony.test.ts (before the last changes of the step's drawing and the merge of 1259). Typecheck of 21 packages after the merge of origin/claude/br-public at 9ba361646; of renditions, ui/case, ui/document after the last change. No suite.
## Drawn and looked at
draw/ (p0: marked before, wide; p1: phone, dark, a public one opened; p2: said by a member; pub/pub.png: the published evidence).
