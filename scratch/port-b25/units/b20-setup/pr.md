# ui/entry, edge/words: `/setup` says only what is true whether or not the copy is claimed (nf9kwrvzr)

Whoever opened `/setup` without being signed in was told that Civicsmith "is installed and waiting for you", though a team may have claimed it long ago. The page can't tell the two apart. Now everything it leads with holds either way, it tells nobody which it is, and signing in stands at the head.

| Where | Before | After |
|---|---|---|
| Under the title | Welcome. Civicsmith is installed and waiting for you. First, claim it, so that only you can run it; it takes about two minutes. [the rest unchanged] | Welcome. If you have just installed Civicsmith, claim it first, so that only you can run it; it takes about two minutes. [the rest unchanged] |
| Signing in | In small print at the foot: If it was claimed already, sign in instead. Sign in | Right under the heading, before the claim: Already a member? Sign in |
| In the claim | Whoever holds the one-time password can take charge of your team's Civicsmith. Trade it now for a handle and a password of your own. You become its first administrator. | The one-time password works once, and whoever uses it takes charge of your team's Civicsmith. Trade yours now for a handle and a password of your own. You become its first administrator. |

Decisions:

- **No op answers whether a copy is claimed, and none is added.** `ClaimUnusable` (kernel/members) on purpose does not tell a spent claim from a wrong password, and the page keeps to that. Its refusal stays as it is: "It may be mistyped or used already." The tradeoff is that a member who follows an old link still sees the form to claim, below the way to sign in.
- **The line to sign in is the one that joining has already** (`screen.join.member-already`), so the two pages say it alike, and `screen.setup.claimed-already` goes.
- **"Needed first" stays on the claim.** It speaks to whoever has just installed the copy, whom the line under the title names; without it they would lose what tells them where to begin.
- The claim stays the first part, as the canon has it (xm97kp, mxzd2f, f02fb3), and who controls the copy is still said there (ad1tdc). Nothing in the canon needs folding.
- One new case, in a file of its own: signing in is offered once, after the heading and before the claim. No older case showed it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
