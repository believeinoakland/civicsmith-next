The installer's contract is brought in line with `main`, and its first code: asking Cloudflare, the sign-in there and giving the permission back, what a copy's things are called, what an account is found to hold, "Check my account", and putting a copy up, a step for each request.

Decisions, each with its tradeoff (all in `docs/engineering/slices/contracts/dist.md`, 15 to 30):
- **Nothing is a copy's by its name alone.** Each Worker the installer puts up carries tags that say of which copy it is, which part and which release; what can carry none is the copy's while such a Worker is bound to it. So a program of the team's own that happens to be called `harbor-agent` is neither replaced nor removed. Against: that Cloudflare keeps such tags as sent is known from its own `wrangler`, and not tried.
- **The mark "finished" says by which plan,** so a founder whose connection was lost as the one-time password was shown sends the same plan again and is handed the copy over anew, while nobody has claimed it.
- **What was granted lies in the cookie beside the permission,** since Cloudflare says it only once. Against: whoever holds the browser could write another list there, which gives them nothing.
- **An account that Cloudflare won't show** is listed as such and doesn't keep the others from being shown.

- **Check my account** answers every line at once: the permission, the paid plan, storage, containers, room, the names, the account's name in addresses, the release's files and images, and whether somebody else installs. What can't be told is "undetermined" and never ready. To tell the paid plan a Worker is put there for a moment and taken away, or named where it couldn't be. Against: two more calls at each check.
- **A name counts as the copy's own only by what the copy's programs are bound to.** A file store or gateway that merely has the name is in the way, and is named; what is only called alike is named as strange and left.
- **The lock on an account** is a Worker of a fixed name, held by one browser and left to grow old after ten minutes. Against: Cloudflare is known to have no way to write only where nothing is, so two who take it in the same moment are told apart three seconds later, or at the next request.
- **The limits** are Cloudflare's published ones; an account whose limits were raised can't be told from another.
- **Putting it up:** stores, gateways, the main program, each member with its containers, the main program bound to them, the addresses. Each thing is looked at first and passed over where it is as the release says, and read back once it is made. How far the work is stands in a small Worker of the copy's own.
- **A store's or a gateway's name is written down before the thing is made,** and only once nothing has it; so what the team itself called so is never taken for the copy's. Against: one more request before each.
- **A finished install is handed over again only from the release that finished it,** since from a newer one it would update a copy that may be claimed by now. Against: whoever lost the password and comes back after a new release removes the copy and begins again.
- **Secrets are drawn once and then kept by name alone,** never read or sent again; a refusal that repeats one, whole or in part, is told without it.
- **A member that Cloudflare refuses, or whose image can't be had, is left out and unbound,** and the work goes on and says so.

- **Where the loss of an answer leaves it open whether something was made, the page is told that something may have been.** Against: it can hear so of a request that made nothing.

The permission is held in one place of the code, in a cookie no script can read, and in no address, log or refusal. Six permissions are asked for at once; two may be declined.

For the canon: `gb4xz2` still describes one AI credential of the organization's as a deploy secret of the copy, which install and update carry. No release binds such a secret. What replaced it: a key that a team pastes is put by the keyholder in Cloudflare's own store, in the team's account, and is added to a call by the account's AI gateway; other sign-ins are held by the keyholder or run by the provider's own program. The installer neither asks for one, carries one, nor restates one. It leaves the keyholder's `KEY_STORE` and `KEY_STORE_TOKEN` out of a new copy and as they are at an update (question `qjgj4ejj1`).

What is not here yet: asking each part which release it serves, the hand-over, removing a copy, and the program's own addresses (`installer` is still only declared); the pages; the built Worker; the maker of images.

The tests run against Cloudflare as they keep it in memory; no real account is reached. `ci` runs the suite of `dist/installer` here for the first time: until now the package had only its contract.

Item 1279.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
