# steps: a product withdrawn, when a step ended, and what a hold was asked of

What the designs of `slice/action` (C3, C4, C11) and `slice/projects` (C7) ask of `slice/steps`. C7's other half, `ended` on `WaitShown`, is `slice/inquiry`'s and isn't done here.

## Must act

- `slice/steps` * -> none: `recordProduct` takes the act that brought the product (`BroughtBy`), and only packages without code are to call it, `slice/action` and `slice/assistant`; `productWithdrawn` is new; `StepListed`, with `StepShown` and `stepOf`, gains `ended`, and `stepsExpungedUnderHold` gains `over`, which nothing reads yet; the comment of `stepsChangedAfter` now says what `next` is at the end, as its code did already, and `app/plane` doesn't read `next`. `tieProduct` and `restingReader` keep their form: a member's tie is kept beside an act's, and rests on the document all along; whoever ties, or asks the reader, does as before.
