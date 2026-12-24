# docket, reading 2, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/filing.ts:297 (with src/entering.ts:149-175)
- Source: canon 8p0q9n (every response the subject sends), yq4kcs, 9e8382; contract `CopyNotFitting` ('a redacted copy that the team made'), and `fileToDocket`, which marks an item recorded because 'nobody could discard it'

SERIOUS. A letter that somebody sends can't be filed as a response if its bytes equal a redacted copy the team holds. A subject or stranger could send back the copy they downloaded from the published case or docket.

`fileItem` makes the letter a second arrival of that copy's document (`intake/capture`, `AlreadyHeld`). Only then does `statedJudged` in `fileHere` see `held.redacted !== null` and refuse `copy_not_fitting` for a response or a reaction. By then the document is made.

- An unclaimed item can no longer be discarded, and `fileSent` marks it recorded only for `filed_already` (line 174). It stays among the owners' To-dos with no true way out.
- A claimed item is a response of the subject's that nobody can file as theirs. An owner can only set the claim aside for a reason that isn't true.

Probe (/tmp/claude-0/s/763095083516/scratchpad/p11-docket/check-H1): a redacted copy was approved, then the same text was sent as `subject` and as `other`. Both filings answered `copy_not_fitting`, `discardItems` answered `item_standing`, and 2 submissions still waited.

The contract's reason for the refusal is that only whoever it is from may leave anything out. That doesn't hold here, since the sender sent exactly these bytes. The same letter given by hand is refused too.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/arrival.ts:81-82 (and `cameBy`, lines 17-20)
- Source: contract rule 'how a response came' ('by the day the filing says it came'; 'a withdrawal counts again only once a member has recorded both anew'); `intake/sources` `withdrawnOf` and its rule 'a copy put back'; canon 8p0q9n

SERIOUS. In a team's copy put back, an old withdrawal ends a later response that came through the inbox.

For such an arrival `broughtAt` is `null`, so `withdrawnBySender` always passes `given: null`. `withdrawnOf` promises that where the instant an inbox item came isn't known (`reached: null`, as in a copy put back), `given` counts for it as well, 'and with `null` every withdrawal of the source counts, whenever it was made'. So once a member records the giver and an earlier withdrawal of theirs anew, a letter sent after that withdrawal reads as withdrawn. It is barred, its receipt too, and an owner may decline what the docket owes as `withdrawn`.

Probe: the withdrawal was made 2026-12-22 and the response came 2026-12-25.
- With the inbox's item row held, `bars` lacks `sender_withdrew`.
- With that row gone, as in a copy put back, and the giver and the withdrawal recorded, `bars` has `sender_withdrew`, and `declineFiling` with `because: withdrawn` is accepted.

Passing the first instant of the filing's `received` day for inbox arrivals too would be ignored wherever the item's instant is known. This is the design table's fault 'an old withdrawal ends a new letter' again, in this state.

## H1-3

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/filing.ts:307-310 and 327-329
- Source: contract `NothingReplaced` and `FilingStated` ('a response also names the receipted filing it is sent in place of'); canon ytjbfz

SERIOUS. A response sent in place of a receipted statement is refused, with a false reason.

A statement that names a private person, or tells of a home, can be listed as received, and its subject is then asked to send it again. What they send is a `response`. `statedJudged` judges `inPlaceOf` by `isFrom`, which also demands the same kind, so a receipted statement never matches.

Probe: a statement was filed with `namesPrivatePerson: true` and moved to `received` (`stands.is` was `received`, entry 1). Filing the subject's response with `inPlaceOf` set to it answered `nothing_replaced`. That code means the filing 'was not listed as received without its text, or is another's', and neither is so. The link the contract promises can't be recorded.

## H1-4

- Marked serious by the checker: yes (severity given: gap)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/record.ts:137-143 (used at src/filing.ts:255-257); contract.ts `NotNamedInCase`
- Source: canon 8p0q9n (every response the subject sends), ta9082 (the subject named in a case has standing); contract `docketDoor` ('those withdrawn, withheld by an order or deleted included')

SERIOUS. No response to a deleted edition can be filed as the subject's, though the door still offers and accepts one.

`docketDoor` lists deleted editions and `sendToDocket` takes a response to one. `namedIn` reads the edition as shown now, which for a deleted edition is nothing, so every name is refused as `not_named_in_case`. That also hits a letter received before the deletion and filed after it. An owner can then only file it as from `other`, or set the claim aside, and either records something false. The response is no longer among what the docket owes.

Probe: the subject's letter was sent, then the edition was deleted as unlawful to hold. Filing it as `subject` gave `not_named_in_case`, and the same item filed as from `other` was accepted.

The contract's words 'as it is shown now' lead here, so the contract has to say what follows as well as the code.

## H1-5

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/record.ts:163-169
- Source: contract `MayPublish.file` ('whether someone supplied it, or that can't be told'); `intake/capture` `Arrived`; canon ycvscw

SERIOUS, but reachable only for a response or a statement that rests on a register's part, and found by reading, not probed.

`howCame` follows `from` for `with_page`, `unpacked` and `redacted`, but not for `register_part`. That falls to the default branch and is reported `supplied: false`. `intake/capture`'s `Arrived` says a `register_part` is made from the document `from` names, where the record holds the register's file. `intake/sources` says such a part rests on what it came from.

So a part kept from a file that a person gave is reported by `mayPublish`'s `file.supplied` as supplied by nobody. Whether the file it came from was fetched signed in isn't followed either. Both are told wrongly to the package that has the owner sign.

## H1-6

- Marked serious by the checker: no (severity given: standard)
- File: /home/user/wt/p11-docket/packages/slice/docket/CLAUDE.md:14
- Source: canon s6cae3 (a package's CLAUDE.md names the keys it is responsible for)

The package's key list says it implements kmjrr7 (a published case's owners are told once when a cited part is affected). Nothing here does: neither contract.ts nor src/ cites it, `DOCKET_ITEMS` raises only what was sent, and the contract leaves telling owners to `slice/docket-signing`, whose contract.ts cites kmjrr7 at each of its items. The list is generated, so the mend is in what the canon's entry 4wkpe7 `implements`. That entry wasn't divided along with the package. As it stands, a notice on kmjrr7 comes to a package with nothing to change.
