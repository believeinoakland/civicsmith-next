# `tc-source-key`: the key by which sources' secrets are known goes along in a complete copy, locked

Harvest map §6 items 736 (Bob, on `qmxtm1q7x`) and 737 (how); `5871np`, `e7sb3z`, `m99y27`, `t0cxsk` (`cq750h8f9`). On paper alone: no contract that is code already is changed here, since `slice/export` (713), `slice/restore` (722) and `intake/source-parts` are on `main` without it.

**One unit, claude/tc-source-key:** `intake/inbox`, with the comments of `intake/source-parts`, `intake/sources` and `app/plane`, and `edge/words`. It begins once the follow-up on `intake/source-parts` (claude/fe-parts) is on `main`, and **lands before claude/tc-program** (`tool/team-copy`): until that lands nobody can take a complete copy, so none exists without the key and no step for an older one is needed.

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

## Owes: `intake/inbox`

1. **A table, `earlier_key`,** of the class `leaves_locked`, exempt from purge as every table here, one row for each key of a Civicsmith this record came from: `mark` (primary key; `markOf` of the key) and `sealed`. It is new, so its first migration makes it; no table of old changes shape.
2. **How it is sealed.** Under this Civicsmith's own key, by the package's own HMAC-SHA-256 (`keyed`): the key's bytes, each block of 32 combined by exclusive or with the HMAC of `an earlier key`, its mark and the block's number, a line each. Opened, it counts as held only where `markOf` of it is its mark. So altered bytes, or a `KNOCK_KEY` that was replaced, give no key, never a wrong one. It must need no wait: what is locked is read in one turn (`OwnerLocked.seen`), and rows are put back in one transaction. That rules out the runtime's own encryption, and the sealed keeping of `kernel/credentials`, which besides opens nothing in a call for a member who is away. An opened key is kept in no module's or handle's state (`kr2j97`).
3. **What a part holds** (`seenLocked`): for each `key_mark` among the senders in that member's rows, one row of `earlier_key`, with `mark` and `key`, the key's own text, by the mark as its key: the present key's, or an earlier one's, opened. None for a mark whose key isn't held, and none for a member in whose rows no sender has a secret. So a second move carries the keys of both.
4. **What is put back** (`putBack`), in the one transaction and before the senders: a row whose `key` is text as `parseKey` takes it and whose mark is `markOf` of it. The present key's changes nothing; one held already changes nothing; any other is sealed and kept. One that is neither is counted as unread, as any row.
5. **Who is known by a secret** (`senderBySecret`, and a knock): the secret is digested under the present key and under every earlier one held, and a sender is looked for by each digest with its mark; whether or not one is found, the work is the same. The one held here longest comes first, as today. `Sender.answers` is true where the sender's key is the present one or one held.
6. **Two senders who turn out to be one.** Where a secret was presented here before the part was opened, it made a sender of its own, and two digests under two keys can't be compared. It shows when the secret is next presented. Where a knock finds more than one sender, or `takeAnswer` is given more than one, all of them get, in that act's own transaction, the digest and mark of the one known under the present key, or else of the one held longest. From then on `Sender.same` says so, and so does everything that counts independent evidence. Each keeps their id and pseudonym.
7. **A sender put back who is held already** (`putSender`) stays as held: the pseudonym must be the same, and the digest and mark may differ, by point 6. Today such a row counts as unread, and would keep a part closed.
8. **A knock's receipt** tells the pseudonym of the sender it is found to be from, which may come from an earlier key's digest, and not that of the digest under the present one.
9. **The contract,** in these places:
   - The rule "a copy put back", its third paragraph, becomes: "The key that senders' secrets are digested under (`InboxStart.secretKey`) leaves in a complete copy alone, locked: a member's part holds it where it holds a sender with a secret, and so it does each earlier key such a sender was known by. Where a part is opened in another installation, the key is kept there beside its own, encrypted under it, and both serve. Until a part that holds them is opened, and after a reduced copy, senders from before are known nowhere: a withdrawal by the right secret is not recognized then, and is refused like any other failure, which the sender is told, and can then reach a member another way. A secret presented here meanwhile makes a new sender, as any does. When a part brings the earlier one back, each keeps their id, their pseudonym and what is told of them. That they are one is known from the same digest, or, where the two came by different keys, once the secret is next presented; from then on what the secret says is said by both (`Sender.same`)."
   - `INBOX_PACKAGE`: among what leaves locked, "and the keys of earlier Civicsmiths by which senders' secrets are known".
   - `InboxStart`: "shown to nobody and shared with nothing else" becomes "shown to nobody, and in no copy but the locked parts of a complete one".
   - `inboxLocked`: "and of each sender the digest of their secret, which tells nothing without the key" becomes "of each sender the digest of their secret, and the key it was made under, by which the member it is for could test a guess at that secret, and nobody else".
   - `Pseudonym`: "the same for the same secret at this team and different at every other" gets ", but that a sender from before a move keeps the one they had".
   - `Sender`: "and of one from a team's copy put back where another key is given" becomes "and of one whose key isn't held here, as where this installation's own was replaced".
   - `senderBySecret` and `takeAnswer`: point 6, in a sentence each.
10. **Its cases:** in `copies.cases.ts` the one that says that under another key nobody is known by the secret now says the opposite, once the part is open, with a sender of the new Civicsmith known beside them and the two told as one after the secret came again; and `declared.test.ts` names the new table among those that leave locked. No other case is asked for.

## Owes: the others

- `intake/source-parts`: no code. The row is one of the inbox's; it is given only beside a sender's, so it makes nobody one who may see something, and tells nobody of anything that stayed out which that sender's row doesn't. Its comments alone: at `sourcePartStanding`, "and that a source from before may not be known by their secret" becomes "and that a source from before is known by their secret only once a member who may see them has opened their part, and after a reduced copy not at all"; and in the rule "a member's part", after its first sentence: "It holds one thing besides: the keys by which the secrets of the sources in it are known, so that they can answer where the copy is put back."
- `intake/sources`: comments alone. `NoSecret`: "or one that isn't known in this copy put back" becomes "or one whose key isn't held here". `answerAsSource` calls as it does.
- `app/plane`, its contract: of `KNOCK_KEY`, "which the secrets of people who knock are digested under" gets ", and which leaves in the locked part of a complete copy of the team's record, and nowhere else". Its code gives the key to `startInbox` as today, and to nothing else.
- `edge/words`:
  - `screen.doorbell.team-moved`, told to everyone alike: "A team that moved to a new Civicsmith may not recognize a secret phrase from before, or not yet. If you want to take your agreement back and your answer isn't accepted, tell a member of the team, or try again later."
  - `screen.intake.earlier-missing`, its last sentence: "A source from before is known here by their secret phrase only once a member who may see them has opened their part of the copy, and never after a reduced copy."
  - the refusal `no_secret`: "This source gave no secret by which they could answer, or this Civicsmith can't recognize it."
  - `screen.inbox.secret-says`: "Whatever comes with the same secret phrase has this same name, unless your team's record was moved in between." and the rest as it stands.
- `slice/export` (713): **nothing.** `COPY_LACKS` names nothing of a key, no contract or word of it says that a complete copy holds none, the new table's class puts it in the parts by itself, and the manifest states it as every table that leaves locked, with no row and no mark of a key.
- `slice/restore` (722): **nothing.** It keeps the pages sealed, and names the new table among those of the closed parts (`kept_closed`), or, of a reduced copy, `only_locked`. The program's words "Passwords and keys are never copied" (`program.enter_again`) are `tool/team-copy`'s.
- `kernel/store`, `found/part-locks`, `kernel/credentials`, `dist/bundler`: nothing. The installer draws the key as today and never sees another's.
- `tool/team-copy`, claude/tc-program, by [its paper](../../splits/contracts/tool-team-copy.ts), changed here in two comments: `program.unknown_secrets` says for a complete copy that sources from before are known there by their secret once a member who may see them has opened their part, and for a reduced one that they aren't. `program.enter_again` says "Passwords, AI sign-ins and signing keys are never copied", in place of "Passwords and keys".
- The screens, claude/tc-screens, by [`tc-contracts.md`](tc-contracts.md): where a part is opened, they say that the sources in it can then answer by their secret again.

## For the canon

Folded: `cq750h8f9` (`fold-736-sources-key.json`).

## Must act

- `intake/inbox` * -> none: the unit is on paper alone.
