# Looks stay expungeable; AI account and fetch checks

22 December 2026. Four points of the level 0 contracts (`level0-changes.md`, harvest map §6 item 315) checked against the canon and Bob's rulings. Contracts, notes and two folds; no code exists, and no test was run.

## 1. Words kept with a look at something purged (`slice/looks`): corrected

**Wrong:** a look that names something purged is withheld from every member (`arfayn`, Bob's K102), and `expungeWords` took only a lead or look the caller may read. So its words were kept for good. But expunging exists for what may not be held, and "silent retention is never the answer" (`etn4a5`, `9vk4q9`; item 299 (d)).

**Now:** `expungeWords` also takes `{ purged }`, the id or digest of the purged thing.

| Question | Answer | Why |
|---|---|---|
| Who may ask? | Any member, in their own session, on one of the four grounds | Item 299 (d) lets any member who sees an item expunge it. Here none can see it, so removing it takes nothing from anyone |
| By what handle? | The purged thing | Every such look names one, and whoever worked with it may have its id. The look's own id could not be answered without saying that the look is there |
| What are they told? | `not_said`, always: the same for an id purged, held, hidden or never issued | `8vc2p7`, `arfayn` |
| What is removed? | The words only. The row stays, and a look that names only what is still held is not reached | `5d3t3q` |

*Tradeoff:* the member is not told whether anything was removed, and cannot show that it was. The tombstone records it.

Folded into `arfayn` (`fold-looks-expunge-a.json`). What it withholds is unchanged.

## 2. The built-in AI where the founder chose members' own accounts alone (`slice/ai-accounts`): corrected

**Wrong:** the team was given Cloudflare's built-in account, already on, unless the founder chose no assistant.

**Canon:** `er5np5` offers four ways: the team's account, "serving members with no account of their own"; members' own; both; none. The built-in account is a team's account, so giving it turned "members' own" into "both". `wk5zpd` settles what a member without an account then has: where the team offers none, "they use Civicsmith without the assistant, a real choice". Bob's K1755 says the same. `6j100t` (Bob, 21 October 2026) makes the built-in AI "the default for a team with no outside account": a default holds where nobody chose otherwise.

**Now:** `chooseAssistant` takes `reach`: `team`, `members`, `team_and_members` or `none`. The built-in account is given for the first and third alone. Whatever was chosen, an administrator may connect it later.

*Tradeoff:* in a team of members' own accounts, nobody has an AI until they connect one.

Whether the built-in AI may bill before anyone agrees is with Bob, and nothing here touches it.

## 3. Fetch (`intake/fetch`)

- **Notice `nzb2erk7c`** (`kernel/authority`'s `ContributeReader`): its comment now says that `PositionReader` answers whether a caller joined a project. Fetch asks it only about contributing. Nothing to change; closed.
- **Notice `nf3gtcac0`** (`t3ek38`, the weekly seal): already closed. The seal still takes a timestamp over bytes the team made, which `timestampMade` gives. Nothing to change.
- **Archive saves turned off: corrected.** The capture's record gave one code, `team_off`, both to a capture that was never to have a save and to one whose waiting save was dropped. Where an archive had been asked and failed, and was to be asked again, it gave none. Now a dropped save reads `team_turned_off`, tried before or not, with when (`archiveSaveEnded`). Turning the setting on again does not erase that. The member can ask for the save (`requestArchiveSave`).
  *Tradeoff:* no notice is sent, so a member learns it where the capture is shown.

## 4. "In their own browser" (`dn5xhj`): folded by recency

`dn5xhj` said that anything behind a login is read "only by the member's own act in their own browser". That came from K1492 (5 October 2026) and from the recommendation Bob adopted in item 288 (21 December). Asked what 288 meant, he answered in item 289: "Yes, gathered only when legitimately signed in using a member's or organization's valid account." Item 290 has the assistant do so within the member's session. Both are later, and 289 explains 288, so the order settles it. The entry now says what `129dhy` says.

`2dw9dy`, a step of the journey about following a person, had the same older words, and "only on their own account" for a paid people-search. It is folded with it (`129dhy`, `waqscn`).

Neither fold narrows Bob's words: no collecting against a platform's terms, no deception, never unattended (`fold-looks-expunge-b.json`).

## What other packages must do

| Package | Change |
|---|---|
| `kernel/record` | Whether an id was purged (`purgedBundle`, on `claude/below3`). Without it `expungeWords` reaches nothing by a purged thing |
| `kernel/store` | When `expunge` asks the litigation hold, looks must be able to pass over what a hold keeps without telling the caller |
| `kernel/provenance` | The fold of `dn5xhj` raises a notice. Its refusal of a signed-in fetch directed by a run must go, as `level0-changes.md` already lists |
| `kernel/ops` | The fold raises a notice; nothing it cites changed |
| Whatever comes to purge a record (`a7m7wx` is open) | Say that words members wrote about it may remain, and offer the expunging next |
| `intake/capture` | Show `team_turned_off` and `archiveSaveEnded` where a capture's attestations are shown |
| The setup screens | Send one of the four ways to `chooseAssistant` |

## What a member meets that the canon does not state

- After asking for words about a purged thing to be expunged, the member is never told whether there were any.
- In a team whose founder chose members' own accounts alone, a member who connects none has no assistant.
- A member whose capture was waiting for an archive save is not sent a notice when an administrator turns saves off.

## Left as it is

A lead its author never shared can be read, and so expunged, by nobody once they leave (`looks.md`, item 4; settled from `cntv9f` in item 315). It is the same kind of gap, but nothing outside the lead names it, so there is no handle to ask by.

`FOR-BOB-level0-sorted.md`, question 8, says that the contract "starts every team with it switched on". Since this change it is a team whose founder chose that the team's account serves members.

## Text for harvest map §6

> **Looks stay expungeable; the founder's choice and archive saves made exact; "in their own browser" brought up to date** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/looks-expunge.md`). (a) The words kept with a look that names something purged are expunged by naming the purged thing, by any member on one of the four grounds, and the answer never says whether there were any (`arfayn`, with `etn4a5`, `9vk4q9` and item 299 (d)). Item 315 had left them beyond reach. *Tradeoff:* a member can't show that anything was removed, against telling them of a look K102 withholds. (b) A founder who chose members' own accounts alone is given no built-in AI for the team (`er5np5`, `wk5zpd`, K1755); `6j100t`'s default is for a team whose founder left it to the team's account. *Tradeoff:* nobody there has an AI until they connect one, against a team account the founder did not choose. (c) A capture whose waiting archive save was dropped when the setting was turned off says so, with when. *Tradeoff:* no notice is sent. (d) `dn5xhj` and `2dw9dy` said that a source behind a login is read only in the member's own browser; by recency they now follow items 289 and 290. Folded as `caq955qpp` and `cwvpmrv9v` (`fold-looks-expunge-a.json`, `fold-looks-expunge-b.json`).
