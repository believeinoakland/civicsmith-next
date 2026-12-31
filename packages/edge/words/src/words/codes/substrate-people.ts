// The words of `substrate/people`'s codes.

import type * as People from "@civicsmith/substrate-people";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<People.ClaimKind | At<People.Binding, "as"> | People.ObligationsUnread>;

export const people = vocabulary<Met>()({
  same_as: "Claimed the same person",
  not_same_as: "Claimed not the same person",
  unsure: "Unsure",
  obligor: "Owes it",
  obligee: "Is owed it",
  obligations_unread: "What binds this person can't be read just now.",
});

export const peoplePersonFactKind = vocabulary<Codes<People.PersonFactKind>>()({
  name: "Name",
  contact: "Public contact",
  birth: "Birth",
  death: "Death",
  locality: "Town or area",
});

/** Why a claim says what it does, where the record bears it out (`bears` of `ClaimGround`). */
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
export const peopleClaimBecause = vocabulary<Codes<People.ClaimFound>>()({
  identifier_shared: "because both have the same identifier",
  identifier_not_shared: "because only one of them, or neither, has the identifier that was compared",
  post_shared:
    "because their names are one name or may be, and both held the same post or license on the dates of the documents cited",
  name_same: "because both have the same name",
  name_alike: "because their names may be one name, written differently",
  name_untold: "because it can't be told whether their names are one name",
  name_differs: "because their names differ",
  member_word: "on a member's own word",
});

/** What the record says against a claim, or doesn't say for it, where that doesn't bear the claim out. */
export const peopleClaimThough = vocabulary<Codes<People.ClaimFound>>()({
  identifier_shared: "on a member's own word, though both have the same identifier",
  identifier_not_shared:
    "on a member's own word, though your team's record doesn't say that both have the identifier compared",
  post_shared:
    "on a member's own word, though their names are one name or may be, and both held the same post or license on the dates of the documents cited",
  name_same: "on a member's own word, though both have the same name",
  name_alike: "on a member's own word, though their names may be one name, written differently",
  name_untold: "on a member's own word, since it can't be told whether their names are one name",
  name_differs: "on a member's own word, though their names differ",
  member_word: "on a member's own word",
});
