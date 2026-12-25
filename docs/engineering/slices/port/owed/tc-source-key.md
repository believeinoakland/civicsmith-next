# `tc-source-key`: the key by which sources' secrets are known goes along in a complete copy, locked

Harvest map §6 items 736 (Bob, on `qmxtm1q7x`) and 737 (how); `5871np`, `e7sb3z`, `m99y27`, `t0cxsk` (`cq750h8f9`). Built in `intake/inbox`, with the comments of `intake/source-parts`, `intake/sources` and `app/plane`, and `edge/words`. It rests on claude/fe-parts and **lands before claude/tc-program** (`tool/team-copy`): until that lands nobody can take a complete copy, so none exists without the key and no step for an older one is needed.

## What it comes to

"The key" is `KNOCK_KEY` (`InboxStart.secretKey`), under which a sender's secret is digested. Only `intake/inbox` ever holds it, so all the code is there. A member's part carries it as one row more of the inbox's; the packages above carry that row as any other and never look into it.

| Moment | Who holds the key | What a source with a secret from before meets |
|---|---|---|
| before the copy | the Civicsmith it is taken from, as a binding of its program | known |
| in the copy | the parts of those members who chose a passphrase and whose part holds a sender with a secret, sealed. Not who makes the copy, nor who signs it, nor the program, nor a reduced copy | |
| put back, no such part open | nobody there: only the closed parts | not recognized, by the one answer of every failure; nothing of it is kept, and nobody is told. A knock with that secret makes a new sender, as any does. The page tells everyone what it may mean (`screen.doorbell.team-moved`) |
| the first such part opened | the new Civicsmith too, encrypted, beside its own | each sender that this part held is known, and can withdraw. One that is only in another member's part is known once that one is open |
| every such part closed for good, or a reduced copy | nobody | never known; a member records what they say |
| put back in the same installation | that installation has had it all along | known as soon as a part with the sender is open; nothing more is kept |

**The new Civicsmith's own key and its own sources go on as they are.** Its key can't be exchanged for the earlier one: a program can't write its own bindings, and that would lock out everybody who came since. So it knows secrets by both.

**Nobody sees the key in the clear inside Civicsmith.** No op answers it, and none says whether an earlier one is held but by `Sender.answers`. It is in no log, error, item, feed or notice: a row of it that can't be read is counted (`unread`), and no message carries a value of it. In the tables it stands encrypted. It is in the clear only in the program's memory, while it digests, while parts are made and while one is opened. A member who opens their own part outside Civicsmith, with their passphrase, can read it there: that is the cost Bob was told of. With it they can test guesses at the secret of a source they can see. It lets nobody answer for a source: that takes the secret.

## Met

- `intake/inbox`, the table `earlier_key` (`leaves_locked`, exempt from purge) and `src/keys.ts`, the one place that seals, opens, gives and takes an earlier key. It is sealed by exclusive or with the package's own HMAC under this Civicsmith's own key, over `an earlier key`, its mark and the block's number. One that can't be opened, being altered or sealed under a key replaced since, is no key held, and a part that brings it again seals it anew.
- `intake/inbox`, a member's part: beside the senders in it, one row for each key held that they are digested under, and for no other reason. Put back before the senders; a row whose key isn't that of its mark counts as unread.
- `intake/inbox`, who is known: `presentersOf` alone digests a secret, under every key held, for a knock and for `senderBySecret`, with the same work whether or not anybody is known. A knock's receipt tells the pseudonym of the sender it is found to be from.
- `intake/inbox`, two that turn out to be one (`joinAsOne`): a knock that finds several, or `takeAnswer` given several, writes the digest and mark of one of them to all, and to whoever was one with any of them already. An answer to one question goes to one sender alone (`recognized` of `intake/sources`), so it joins nobody; the contract says so.
- `intake/inbox`, a sender put back who is held already stays as held; only another pseudonym counts as unread. Of two whom the old Civicsmith knew as one by an earlier key, and of whom one was joined here to a third before the other's part was opened, `Sender.same` says it again once the secret next comes; `senderBySecret` answers both all the while.
- The contracts and words, as this page gave them, and beside them: `knock` and `itemsChanged` of `intake/inbox`, whose promises the change reaches; and `screen.inbox.others-none`, "Nothing else is known to have come with this secret phrase.", since two of one secret may not be known as one yet.

**What others are told of it:**

| What changes | Who works something out from it | Said |
|---|---|---|
| `Sender.same`, as two are told as one | `intake/sources` from the feed: which documents a waiting withdrawal holds, and so `attributionsChanged`, which `slice/review-copies` follows. The rest it asks at each use (how far a source is known, `sameGiver`, `withdrawnOf`, `withdrawalsWaiting`) | yes, of every item of each sender who is one with another now, in the same commit (`sayOfSender`) |
| `Sender.answers`, as an earlier key comes back | nobody: `askConsent` of `intake/sources` asks it at each use | no |

## Owed by others

- `intake/sources`, a flaw notice (`nb4dwtpyv`): it judges which consents are in doubt only as a part is opened or a withdrawal is recorded, and follows a changed item to the documents stated of its own sender alone. So where two senders turn out to be one between those, a consent of the one isn't put in doubt against a withdrawal of the other until the next of them, and a document stated to be from the one isn't told of though a withdrawal of the other waits. What is asked at each use is right at once, `withdrawnOf` and `withdrawalsWaiting` among it, so nothing is published over a withdrawal that waits.
- `tool/team-copy`, claude/tc-program, by [its paper](../../splits/contracts/tool-team-copy.ts): `program.unknown_secrets` says for a complete copy that sources from before are known there by their secret once a member who may see them has opened their part, and for a reduced one that they aren't. `program.enter_again` says "Passwords, AI sign-ins and signing keys are never copied", in place of "Passwords and keys".
- The screens, claude/tc-screens, by [`tc-contracts.md`](tc-contracts.md): where a part is opened, they say that the sources in it can then answer by their secret again.
- Nothing: `slice/export`, `slice/restore`, `kernel/store`, `found/part-locks`, `kernel/credentials`, `dist/bundler`. The new table's class puts it in the parts by itself and has it named as every table that leaves locked.

## Must act

- `intake/inbox` * -> none: the types are as they were. `intake/sources`, which alone takes `Sender`, `senderBySecret`, `takeAnswer` and `itemsChanged`, calls them as it does; the comments of all four packages above are in step here.
- `intake/source-parts` * -> none: comments alone, and the warning by it has its words here.
- `intake/sources` * -> none: a comment alone, and the refusal's words are in step here.
- `app/plane` * -> none: a comment alone.
