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
