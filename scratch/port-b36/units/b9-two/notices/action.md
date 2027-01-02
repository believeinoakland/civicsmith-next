What goes wrong: a member's reason for an act is given here as a `Wording`, which takes the mark of a machine's draft: `OverrideAsked`, `AddresseeAsked`, `changeWithReason`, `moveAction`, `takeBackEntry`, `endPromise`, `changeIn`. So this contract lets a draft stand where a member gives their reason.

What it breaks: `4kb8pd` (no draft is ever placed in a field that states a member's reason for an act) and `dfk3b4`.

What would mend it: such a reason is given as plain words, as `slice/project-stances` has it ("A member's reason is given bare, since no machine drafts one"), or a mark on it is refused, as `slice/bias` does. A mark held already is kept. Texts that aren't a reason keep theirs. `ActionWrite` of `slice/action-keeping` (`why`) goes with it.

How sure: read in the contract's types on 27 December 2026; not run, and the code was only searched for a refusal of such a mark, with none found. Whether something gives such a mark today was not looked for.
