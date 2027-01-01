# For Bob: one question about AI tokens

Entry: `mwzw51` (An AI token is a secret). Kind: question. **Raised in the canon viewer on 22 December 2026** (`qd8ns5a29`, and the same question before it as `qafbt92xm`). The software is built as recommended, and no installed site offers a subscription sign-in before Bob answers (harvest map §6 item 349).

---

Two small programs of ours can open an AI account's token for a moment, though this entry says Civicsmith's software never can. Is that acceptable, and should members be told of both?

**Your ruling** (Bob, 22 December 2026, harvest map §6 item 332): "so that the Civicsmith software never has access itself, nor can anybody else other than the Civicsmith member or administrator and the provider who issued the token."

**Your later ruling** (Bob, the same day, item 333): support the providers' own programs, and "The keyholder will be used for other providers." You were told then that the keyholder can open a token. You were not told the same of the second program below, which only building it showed.

- **The keyholder** opens a token to add it to a call, to renew it, or to end it with the provider. Cloudflare's secret store can't do this: a program can read a secret there but can't save a renewed one.
- **The program that runs a provider's own software** doesn't need the token and never reads it. But the token passes through it with each request, and it seals the sign-in's files after each use and opens them for the next. A changed version of it could read them.

Civicsmith's main program, which holds the team's record and does everything else, never has a token. Neither small program logs one or gives one to the main program. Whoever controls the team's Cloudflare account could replace either.

- **A. Accept both, and say so.** The entry says the *main program* never has access, and names these two as the only exceptions. Before signing in by either way, a member is told the same two things: this part is software Civicsmith wrote, and whoever controls the team's hosting account could replace it. *Cost:* the promise is narrower than your words were.
- **B. Keep your words exactly.** Then subscriptions can't be connected at all, by either way; only keys held in Cloudflare's own store can. *Cost:* members can't use the subscriptions they already pay for.

**Recommendation:** A. It keeps tokens away from everything but two small programs, and tells members the truth about them before they sign in.
