# An administrator's reset link does nothing for whoever made it

Items 1097 and 1110 (Bob, 27 and 28 December 2026), and his word of 29 December: today an administrator who makes a reset link for another can sign in as them, and it must not be possible.

## What changed

- `kernel/credentials`: `resetPassword` takes what the browser holds. A link that an administrator made, whose member administers the team as it is used, is refused `reset_browser_unknown` in every browser that member hasn't signed in from in the last 400 days, and in every browser where whoever made it for them has signed in too. The refusal doesn't spend the link, and is judged again in the transaction that spends it. A link for a member who is no administrator opens in any browser, as before.
- `kernel/credentials`: a link that isn't held to a browser (made for a member who is no administrator, or by whoever holds the hosting account), once spent, also voids that member's unspent recovery codes, and no browser they signed in from until then counts as theirs for a link until they sign in there again. Their sessions end as before. A sign-in or a new set of codes begun before the password was replaced comes to nothing. `browsers` has one column more (`counts`), with its migration. The page of the link and whoever makes it (`ui/settings`, the `let-in` command) say first that the codes are lost and new ones are to be made.
- `app/plane` (`src/door.ts` alone): the door gives `resetPassword` the browser's cookie, and overwrites whatever the page says of one.
- `kernel/members`: `MEMBERS_EXPOSURE` says also whether a member administers, so that this is asked inside the same transaction.
- `kernel/credentials` `FirstEntry`, `slice/restore` `letFirstIn`, `tool/team-copy` `let-in`: whoever holds the hosting account can let in any present administrator, as often as needed: each of them in a copy just put back, and, in a team at work, one who lost their password, their recovery codes and every known browser. That link opens in any browser, and every administrator is told each time who was let in, when, whether they used it, and the reason.
- `ui/settings` says all this before a link is made for another administrator; "Forgot your password", "Choose a new password" and the refusal say where the link opens and what else to do. The words are in `edge/words`.

## Decisions (by the session, none of them Bob's words)

1. **A link also does nothing in a browser where its maker has signed in.** Item 1110 read a shared browser as known, and told Bob the tradeoff that another administrator there could open the link. His word of 29 December is newer and `dn5rkf` says that the link does nothing for its maker, so the shared browser stops counting for the maker's own links, and for no one else's. It also stops a maker who signs in at the other's computer and keeps a copy of what that browser holds. *Cost:* two administrators who share their only computer need a recovery code, a third administrator's link, or the hosting account.
2. **The way in by the hosting account is the one that a copy put back already had,** with its conditions taken away: no second op, table or program. It is refused only while a copy is being put back. The refusal `already_entered` is gone.
3. **It asks for a reason and tells every administrator, in a team at work too,** as `9w0rm1` asks for a copy put back, since `nsz6h9` says that this holder can also take a team over.
4. **A letting in ends only that member's earlier link,** where it ended everybody's, since several administrators are now let in side by side.
5. **A link one makes for oneself is held to a known browser too,** which is the one it is made in.
6. **One code for both reasons a browser is refused,** so that nobody learns from it who signed in where. It names nobody.
7. **Whoever made a link is told by the name it was issued under:** the operator's class has a name that no handle can be. So this needs no column, and a link of any other origin is held to the browser.
8. **What somebody gained by an ordinary member's link ends with that member's next link.** Else an administrator could use such a link, make recovery codes or keep a browser as that member, and use them once the member had come back and been made an administrator in good faith. *Cost:* a member helped back in by a link makes new recovery codes. The browser they use the link in counts again once they sign in there.

## What it doesn't stop

- Somebody who can read the files of the computer that the other signs in on, where they never signed in themself: they could take its open session as well.
- An administrator who also holds the hosting account (`nsz6h9`). Everybody is told.
- Somebody at a browser where the other signed in and the link's maker never did, as at a computer several people use: item 1110 told Bob of this.
- A signing key that whoever used an ordinary member's link registered in the member's name, and an administrator approved: it signs in nobody, and stands until it is revoked. Every administrator is told of each approval, as before.
- An administrator who uses a link for an ordinary member, and has that member made an administrator before the member notices that their own password no longer works. Every existing administrator must agree to the addition. Whether more is to stand against it is put to Bob in the canon viewer, question `q5h88f6cz`.

## For the canon

- `rhk8yx`, after "In any other browser it does nothing, and says why.": "Nor does it open in a browser where the administrator who made it for them has signed in."
- `hsk2aa`, after "revoke a key,": "let in an administrator of the team who has no other way in,".
- `91cyry`, under "It must show": "Before a new password is set by a link that an administrator didn't make for an administrator, that the member's recovery codes stop working, and that they make new ones once they are in."

## Must act

Nobody (`docs/engineering/slices/port/owed/sm-b10-reset-link.md`).

## Tests

New: two cases in `kernel/credentials`, on the links of administrators and on what somebody gained by a member's link, one on a team at work in `slice/restore`, two lines at the door in `app/plane` and one in `ui/settings`. Changed expectations in the cases on a copy put back. The walks of `e2e/journeys` still hold as written; they weren't run.

## Notices it closes (13)

`n87t4ahce`, `n8zf5vyb0`, `ngb6p6f32`, `nadd4kn0c` kernel/credentials; `nxnv3kbbz` ui/settings; `nyxsa1dqs`, `nqs510d77` ui/entry; `n4twgzspz` slice/restore; `n580pszy7` tool/team-copy; `n56qhvb7x`, `nhc02443w`, `ncwakde2t` kernel/members.

With a line, since the change asks nothing there: `n1m6hqk2g` e2e/journeys (its walk lets in one administrator by the hosting account, as before).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
