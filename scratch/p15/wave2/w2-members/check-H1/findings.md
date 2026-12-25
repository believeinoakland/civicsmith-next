# H1: contract.ts head through "what a member is, as a caller is shown it"

H1-1 | defect | packages/kernel/members/src/access.ts:55-58,90-95 (EVENTS)
The items for `reactivated` and `capabilities_set` always offer their act (`deactivateMember`, `setCapabilities`), without looking at how the member stands now. Brought back and since deactivated again: the item still offers `deactivateMember`, which can only refuse `status_unchanged`. Since made an administrator: the offers can only refuse `administrator_needs_vote` / `capabilities_fixed`. An invitation or a door does check (`isOpen`, `live`). For up to 30 days.
Breaks: contract.ts ACCESS_ITEMS, "offers the act that takes the access back where that is still open". By reading; no probe run. The code came unchanged from kernel/authority.

H1-2 | gap | packages/kernel/members/src/access.ts:79
Whether the operator invited is told by `invited_by` beginning with "class:", a spelling that is private to kernel/credentials (src/names.ts) and that no contract states. Any other name of the operator's class gives `member_invited`. The package's own case shows it: test/workers/access.cases.ts:106 has the operator's class invite and asserts `member_invited`, the code for an administrator. With today's credentials the right code comes out.
Breaks: contract.ts AccessItemCode / ACCESS_ITEMS ("who was invited, by an administrator or by the operator"); gjgwft (what a contract does not state is a gap to mend).

# From the account

H1-A1 | defect | packages/kernel/members/src/members.ts (memberFacts, ownFacts) with packages/ui/settings/src/account.ts:125-137
The merge makes Your account say something false. `pairing` there takes a non-administrator's non-null cover to mean that the pairing is published, and says "The two may be published together now." ownFacts now always gives the cover, so every ordinary member who has not published reads it. The account knows and leaves it to "Must act"; ui/settings' open notices tell of the cover being shown, not of this.
Breaks: BUILDERS.md rule 6 (nothing merges with a known fault); e02e5x.

H1-A2 | gap | packages/intake/fetch/src/sign-ins.ts:384-388 (departed); docs/engineering/slices/port/owed/w2-members.md "Owed by others"
Where the departure watcher fails, a member deactivated and brought back before fetch's next wake keeps the browser and sign-ins they had: fetch compares only `activeMember`, never `LastDepartureReader`, on which registerDepartureWatcher's contract rests this case. Written as owed; no flaw notice stands on intake/fetch.
Breaks: dmfxpy (all are destroyed when the member leaves); BUILDERS.md rules 6 and 7.

H1-A3 | gap | account.md "Checks" (packages/slice/restore)
slice/restore failed in the last whole check, "whose object the runtime reset for a storage timeout", at load 27, and passed alone. file-safety's like failure got a flaw notice; this one has none (no flaw is open on slice/restore) and is only written down. The cause is not established here.
Breaks: 56px7a (no test depends on load); BUILDERS.md rule 6.
