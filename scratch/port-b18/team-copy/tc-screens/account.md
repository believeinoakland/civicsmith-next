tc-screens: the acts of a complete copy are on the screens. Branch claude/tc-screens (worktree /home/user/tc-screens), commit 5ece97c1b, made from claude/tc-program (490dd99e3; pull request 767, not merged as I began). Not pushed, no pull request. The landing waits for 767.

DONE
(a) Your team, for an administrator (packages/ui/settings/src/copies.ts): what a complete copy leaves out, the days that can be named, day, reason, key, the whole text to be signed, what the signature says and doesn't, who begins next; one act whose `first` signs by `signWith`. The last one asked for: state, signer, day, until when it can be begun or passphrases are chosen, that its signer isn't accepted now, and withdrawing it. The list says who signed for each complete copy and who withdrew one. The reduced copy is as before.
(b), (c) "Your part of a copy" (src/your-part.ts), first on the screen in both its forms: choosing and choosing again; opening, with the one refusal's causes beside it, `unread` from the standing and from the answer, and that sources can answer by their secret again.
(d) ui/intake: where a detail (A source) or an item (Inbox) is removed for good, that a part nobody opened may hold it, once a complete copy was put back. The warning of tc-warned already stands for a complete copy, by any copy named. What still can come back of a removed link between a source and a person is in the words of the act `expunge_people_item` (edge/words).
(e) Items of intake/source-parts lead to Your team, by the kind `team_copy`. Passphrases and openers are used in `first` alone; the shell forgets the fields once the act is answered.
(g) ui-drawings.md has the lines. The unit's page is docs/engineering/slices/port/owed/tc-screens.md.

CHECKS
- `pnpm check packages/ui/settings packages/ui/intake packages/edge/words` passes; biome is clean, the three key lists are current, no citation is stale; ui/interface type-checks.
- Tests added: 6 in ui/settings (the text against `copyStatement`; asking; the states of the last one; the list; choosing; opening), 1 in ui/intake; 1 there extended.
- Drawn in Chromium at 1280 and 390 pixels from made-up answers; I looked at most of the pictures, not all. Two mends made afterward weren't looked at again: an empty line in the signed text now shows, and two notes are left out where part of a member's part couldn't be read.
- In the same browser, against a stand-in program: a key's file signed, and its signature verified by `verifySshsig` over the text of `copyStatement`; a lock and an opener were sent, never a passphrase; two passphrases that differ, or a short one, sent nothing; the fields were empty afterward. Signing with a device's key, or with a key this browser keeps, was not tried in a browser. Scripts: shot.ts and press.ts beside this file.

CONTRACT CHANGES
- ui/settings `team`: its comment alone (what stands there; opens `team_copy` at /app/team/<copy>). User: ui/interface. Must act: none. `canon merged --dry-run`: no contract notice would be raised.
- ui/settings depends newly on found/part-locks (its two browser functions, by value), found/signatures and intake/source-parts (types; tests use them).

NOTICES
None closed yet, since that takes the pull request's number. To close at the landing: nrmq5g5hj (pg8wrt) and nss48t7hf (2qtvrv), both on ui/settings and both met whole. The notices of packages beneath weren't read.

DECISIONS (technical)
- The text to be signed is shown from what is typed, a moment after typing stops. If the two differ at the press, nothing is signed and the member is told to read it again. Tradeoff: somebody very quick presses twice.
- The key: the one this browser keeps, if its signature would be accepted now; else a choice among a key's file and the device's keys on the roster. With none accepted, a way to Your account stands in place of the act. Tradeoff: more than the page names, but an owner of a device's key can sign from another browser.
- While a copy is being taken no form stands, since the program would refuse. Tradeoff: the list of what a copy leaves out isn't there either then.
- A failed or partial opening may be tried again at once; the screen doesn't judge whether an update came.
- Opened from an item with nothing left to do, the section says so. Without a copy in the address, nothing stands.
- On a phone, signing and opening say to finish on a larger screen, as the shell does for every such act; the fields above still stand there.
- The sentence on a removed link stands in the act's words, not on a screen, since no screen offers removing such a link. Tradeoff: a member removing a fact on Person reads a sentence that begins "If it is a link between a source and a person".
- A detail in a closed part has a way to Your team, only while the member's own part isn't open, so it tells nothing of another's.

QUESTIONS FOR BOB
None. q8mcrynqk (774), qtwdp4caf, qrydrr2dx and qk9pwfqd5 (769) are answered, and nothing here differs from them.
