The installer's contract is brought in line with `main`, and its first code: asking Cloudflare, the sign-in there and giving the permission back, what a copy's things are called, what an account is found to hold, and "Check my account".

Decisions, each with its tradeoff (all in `docs/engineering/slices/contracts/dist.md`, 15 to 30):
- **Nothing is a copy's by its name alone.** Each Worker the installer puts up carries tags that say of which copy it is, which part and which release; what can carry none is the copy's while such a Worker is bound to it. So a program of the team's own that happens to be called `harbor-agent` is neither replaced nor removed. Against: that Cloudflare keeps such tags as sent is known from its own `wrangler`, and not tried.
- **The mark "finished" says by which plan,** so a founder whose connection was lost as the one-time password was shown sends the same plan again and is handed the copy over anew, while nobody has claimed it.
- **What was granted lies in the cookie beside the permission,** since Cloudflare says it only once. Against: whoever holds the browser could write another list there, which gives them nothing.
- **An account that Cloudflare won't show** is listed as such and doesn't keep the others from being shown.

- **Check my account** answers every line at once: the permission, the paid plan, storage, containers, room, the names, the account's name in addresses, the release's files and images, and whether somebody else installs. What can't be told is "undetermined" and never ready. To tell the paid plan a Worker is put there for a moment and taken away, or named where it couldn't be. Against: two more calls at each check.
- **A name counts as the copy's own only by what the copy's programs are bound to.** A file store or gateway that merely has the name is in the way, and is named; what is only called alike is named as strange and left.
- **The lock on an account** is a Worker of a fixed name, held by one browser and left to grow old after ten minutes. Against: Cloudflare is known to have no way to write only where nothing is, so two who take it in the same moment are told apart three seconds later, or at the next request.
- **The limits** are Cloudflare's published ones; an account whose limits were raised can't be told from another.

The permission is held in one place of the code, in a cookie no script can read, and in no address, log or refusal. Six permissions are asked for at once; two may be declined.

The tests run against Cloudflare as they keep it in memory; no real account is reached. The suite is left to `ci`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2RmZueQtGHr6jm3b8v
