Found by the reading of pull request 1211 (slice/plans); by reading, no run was made.

What goes wrong: a phase waits for an occurrence of a duty to come overdue, and the duty's source ended. Whoever closes the plan sees that end, so the closing copy keeps the phase's checkpoint with no day. A member who may not see the end reads the phase as started, with a day, on the plan's own page, while the copy gives them no day and doesn't say that anything is withheld. The gap hints at an end they can't see (`1b41t1`, and the contract's rule "what is withheld").

Where: `checkpointsOf` in `src/stands.ts` gathers what stands without each cure, and not what stands without an end that others can't see. An option's date had the same gap, which is mended.

What to do: gather the checkpoint once more at the closing as read without that end, and tell the copy by the reader's sight, as is done for cures. Very rare.
