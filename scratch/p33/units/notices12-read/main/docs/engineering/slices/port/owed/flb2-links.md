# `flb2-links`: a watch taken off a closed plan no longer reads as something withheld

Mends the flaw notice `naj94e2yr` of `slice/watches`: a new item, `linksSeen`, answers which of the links given a call may see, taken back or not. `planWatches` stays as it was.

## Must act

- `slice/watches` `linksSeen` -> `slice/plans`: in `standsTold` (`src/stands.ts`), where a closed plan's copy is told, ask `linksSeen(watches, ctx, links)` once, of the links the copy holds, in place of the watches that `planWatches` lists (`watchesOf`), so that a link taken back after the closing stays in the copy and isn't said to be withheld. `gathered`, which makes the copy, goes on asking `planWatches`.
