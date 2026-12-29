# Unit `link-told`: a new administrator whom an administrator's link let in

**Built.** Item [1159](../../../../harvest/rulings/1159.md) (Bob: "As recommended."); canon `xr00fe`, `rhk8yx`, `3k91tn`. A small repair, Port B's.

1. **`kernel/credentials`:** the look `administratorLinksUsed({ member })`, for an administrator's session alone. It answers each link used on the member's account in the last 90 days, or with `null` on every member's, the latest first, as `{ member, by, at }`: `issued_by` and `closed_at` of `reset_links` where `state` is `used`. Not one of the operator's class. No link's id, digest or secret is told. No new table or column: rows are never deleted.
2. **`ui/settings`:** `linksUsed` in `one-member.ts`, for a member who is no administrator, above "Support this member as administrator", to every administrator alike, a sole one too, and to one who has agreed already: "A new password was chosen for this account by a reset link that ana made:", with the day and time, a line for each, and once "You may want to ask them in person whether they used it themselves." Where there is none, nothing is said. The act stands once this is read. While it loads, or where it can't be read, the page says that, and the act isn't there. Nothing else is stopped.
3. **`ui/home`:** an item on a proposal leads to that page (`ELSEWHERE` of `acts.ts`). Until then the queue and the home drew the act itself for a proposed member, so an administrator could agree there without being told.
4. **`edge/words`:** those two sentences.

**Every way to agree** is `endorseAdministrator` of `kernel/members`, which a member's session alone reaches. The screens that offer it: a member's row and page on Members (told); Members and the setup, for somebody invited by a cover, who has no account yet (nothing to tell). No tool of an assistant and no act on several items offers it.

**Limits:** whoever agreed before a link was used isn't asked again. A page that was open already shows what was so when it was read. The link's maker is told by the handle, also where they have left, or made it for themself. Somebody invited anew has no account, so nothing is asked of them. A copy put back starts without these rows, and without anybody's password.

## Must act

- `kernel/credentials` * -> none: `administratorLinksUsed` is new, and `ui/settings` alone asks it, in this unit.
- `intake/review` * -> none: a comment alone, which names the one exception that `1zj258` has.
