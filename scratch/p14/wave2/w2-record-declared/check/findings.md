V1 | gap | packages/kernel/record-declared/src/kernel.ts:168 (Hold.of; reached at :158 class Hold)
A hold still leads to its record kernel. `Hold` keeps #held private, but `Hold.of` is a public static that returns { kernel, pkg, project }, and it is reachable from any hold as `hold.constructor.of(hold)`. Probed (check/probe.ts): with the hold of package B alone, `.kernel` is the RecordKernel itself; openProjector(kernel, B, ["corpus"]) is accepted, and declaredIn(kernel).type("note").focus() runs package A's reader. It takes a cast around the types, and `hold.kernel` was a plain property before the cut, so it is no worse than main; `static of` returning the state is the idiom of the other kernel packages too.
Breaks: contract.ts RecordKernel ("Held by the composition root alone"), declaredIn ("takes the kernel and never a hold"); the package's CLAUDE.md, "what a package holds shows it nothing of another's". projector.ts:21 has the same shape.

V2 | standard | packages/kernel/record/src/kernel.ts (Kernel.judging), changed by packages/kernel/record/src/row-kinds.ts (rowSeen)
The record keeps its Kernel at its RecordPlace, and in it the set `judging`, which every served call that resolves a row adds to and deletes from. RecordPlace's promise is that "what it keeps there is changed by no call". No wrong answer follows: it is synchronous and emptied in `finally`, and it is better than the module-level set it replaces.
Breaks: record-declared contract.ts, RecordPlace.

A1 | standard | packages/kernel/record/contract.ts (whole file)
100,169 bytes, 169 over the limit. The account and the owed paper name it and leave it to the next unit (kernel/passages). Before the change it was about 149 KB and the drawing foresaw about 105 KB here, so it is a planned interim state, but it would merge over the limit.
Breaks: canon pg6v0z (no contract is longer than 100,000 bytes).
