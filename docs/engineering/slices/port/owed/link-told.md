# Unit `link-told`: a new administrator whom an administrator's link let in

Item [1159](../../../../harvest/rulings/1159.md) (Bob: "As recommended."); canon `xr00fe`, `rhk8yx`, `3k91tn`. A small repair, Port B's. It waits for nothing, and nothing waits for it.

1. **`kernel/credentials`:** a new look, `administratorLinksUsed({ member })`, for an administrator's session alone. It answers each link used on the member's account in the last 90 days, the newest first, as `{ by, at }`: `issued_by` and `closed_at` of `reset_links` where `state` is `used`. Not one of the operator's class. No link's id, digest or secret is told. No new table or column: rows are never deleted.
2. **`ui/settings`:** `administering` in `one-member.ts`, for a member who is no administrator, shows them above "Endorse an administrator", to every administrator alike, a sole one too: "On 3 December 2026 a new password was chosen for this account by a link that @ana made. You may want to ask them in person whether that was them." None, and nothing is said. While it loads, or if it can't be read, the act waits, or the page says that it can't be told. Nothing else is stopped.
3. **`edge/words`:** those sentences.

**Tests:** used 89 and 91 days ago; one made and not used, withdrawn or lapsed; two used; a maker who has left; one of the hosting account's; an ordinary member who asks is refused.

**Limits:** whoever agreed before a link was used isn't asked again. The feed's item on a proposal leads to the member's page and doesn't tell it itself. Somebody invited anew has no account, so nothing is asked of them. A copy put back starts without these rows, and without anybody's password.
