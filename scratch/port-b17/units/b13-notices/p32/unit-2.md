# Unit 2: a reset link that one administrator makes for another (items 1097, 1110)

**B. After unit 1** (both open `kernel/members` and `ui/settings`). **Reveals: one administrator can sign in as another today.** Packages: `kernel/credentials`, `app/plane` (src/door.ts alone; 6b-2 changes src/compose.ts, no conflict seen), `ui/entry`, `ui/settings`, `edge/words`; cites in `kernel/members`, `slice/restore`, `tool/team-copy`, `e2e/journeys`.

What to change stands whole in `n87t4ahce` (raw/kernel_credentials.json) and `nxnv3kbbz` (raw/ui_settings.json). In short: `resetPassword` takes what the browser holds (`BrowserMark`) and, where the link's member administers as it is used, refuses in any browser they never signed in from, without spending the link; `ask` of the door hands on the cookie for `resetPassword` too, never from the page; after a copy is put back whoever put it back lets each other administrator in (`FirstEntry.letIn` refuses `already_entered` today); the page and the settings say all this before the link is made. A link for a member who is no administrator stays as it is.

Watch: `kernel/members` may only need the two new entries cited, or nothing: whether somebody administers is asked of it. `slice/restore`, `tool/team-copy` and the walk change only if `letIn` does.

## Notices it closes: 13

- **flaw `issueResetLink`**
  - `n87t4ahce` kernel/credentials
- **flaw `wayBackIn`**
  - `nxnv3kbbz` ui/settings
- **requirement `4bdaaa`** "Forgot your password": the words and the act of the link for an administrator
  - `n8zf5vyb0` kernel/credentials: contract.ts:409, contract.ts:502, src/passwords.ts:369
  - `nyxsa1dqs` ui/entry: contract.ts:40, src/parts.ts:145, src/passwords.ts:34
- **requirement `91cyry`** "Choose a new password": the words and the act of the link for an administrator
  - `ngb6p6f32` kernel/credentials: contract.ts:283, contract.ts:286, contract.ts:289
  - `nqs510d77` ui/entry: contract.ts:44, src/parts.ts:144, src/passwords.ts:89
- **requirement `9w0rm1`** "After a team's copy is put back, one of its present administrators gets in first": the words and the act of the link for an administrator
  - `n1m6hqk2g` e2e/journeys: cited nowhere yet
  - `nadd4kn0c` kernel/credentials: contract.ts:451, contract.ts:462, contract.ts:475
  - `n56qhvb7x` kernel/members: src/members.ts:740
  - `n4twgzspz` slice/restore: contract.ts:515, contract.ts:531, contract.ts:555
  - `n580pszy7` tool/team-copy: contract.ts:279, src/put-back.ts:253, src/put-back.ts:263
- **requirement `dn5rkf`** "A reset link that an administrator makes for another administrator works only for the one who lost their passw": resetPassword is held to a browser the member signed in from
  - `nhc02443w` kernel/members: cited nowhere yet
- **requirement `rhk8yx`** "A reset link that one administrator makes for another opens only in a browser where the one who lost their pas": resetPassword is held to a browser the member signed in from
  - `ncwakde2t` kernel/members: cited nowhere yet
