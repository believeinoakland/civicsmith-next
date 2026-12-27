# For Bob: one question about providers' own programs

**Answered, 22 December 2026: B, with the safeguard that no release goes out if it holds the commands that would reach into a container's files** (harvest map §6 item 370). What follows is the question as it was put.

## `mwzw51` · kind: question

**Is a rule enough to keep our program host away from a member's sign-in, or must it be made impossible?**

You ruled: "The keyholder mechanism refers to either Cloudflare's secret manager or a similar mechanism that simply doesn't allow Civicsmith any access to a secret. Any act of passing a secret to a legitimate authority is by reference, not by value." You then said the keyholder counts as such a mechanism.

The program host runs a provider's own program, such as Codex, in a locked container for each member. It has been rebuilt to your words. The keyholder keeps the sign-in between uses and is the container's only way out, so our program host neither carries a token nor opens one.

One thing is left. While the provider's program runs, its sign-in is in the container, and Cloudflare lets whichever program started a container run any command inside it. Our host starts it. It has no such command today, but a changed version could read the sign-in. The keyholder has the same weakness: whoever controls the team's Cloudflare account could replace it. Members are already told that before they connect by either way.

- **A. Leave it so.** Our program host doesn't read a sign-in, and is written so that it can't by accident. *Cost:* what stops it is our code, not a wall.
- **B. Have the keyholder start and run the containers itself.** Then no other program of ours could reach inside one. *Cost:* the keyholder, kept very small so that it can be checked, takes on running some twenty providers' programs. A mistake there could expose every token it holds.

**Recommendation:** A. The keyholder's worth is that it is small enough to check, and members are told the limit before they sign in.
