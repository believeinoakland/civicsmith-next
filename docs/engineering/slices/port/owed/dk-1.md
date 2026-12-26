# `dk-1`: which conflict an edition disclosed, and the persons that a member's words name

Two faults of `slice/docket-signing`, mended before `claude/w10-docket-family` lands.

## Met

- `slice/docket-signing`, both: where the edition cites a side, passages, rules and amounts as well as claims, and the other side as well as the finding's own, tells two conflicts in the same words apart; and a conflict found after the publication, or after a signing whose instant is stated, is never taken for one that the edition may disclose, though a day alone is known of its acknowledgement.
- `slice/docket-signing`, `docketOwes`: `mayBeDisclosed` goes by what the owner may be told, so that it never tells what a side they may not see says. An owner who sees less may be told of a conflict, as one that may be disclosed, that another is not told of.
- `slice/docket-signing`, `undisclosedOf` and `docketOwes`: a conflict that an edition disclosed could pass for another in the very same words, of which no owner was told. Each that a disclosure may be of is told now, and `mayBeDisclosed` says where that can't be told apart; an item says so by `contradiction_unsure`, whose words are in `edge/words`.
- `slice/docket-signing`, `EntryTold.persons`: the words a member wrote in a filing are looked through as the owner's are, and whom an entry is from and where it came from with them.

## Must act

- `slice/docket-signing` * -> none: a new contract, not on `main` before this lands. `edge/words` is brought into step here, and `slice/reevaluation` reads `mayBeDisclosed` or leaves it when it lands.
- `slice/case-document` `CarriedSide` -> `slice/case-checks`: whatever composes a case cites each side of a conflict where it is: a claim at the finding or the leg whose claim it is, anything else at the leg that names it or the document it is in. By that and the words it is known afterwards which conflict the case disclosed.
