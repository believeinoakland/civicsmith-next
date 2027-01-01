// The words of `intake/sources`'s codes.

import type * as Sources from "@civicsmith/intake-sources";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Sources.SourceRung
  | At<Sources.SourceEntry, "revealed.kind">
  | At<Sources.SourceEntry, "knownTo">
  | Sources.SourceAttribute
  | At<Sources.Revealing, "how">
  | At<Sources.ArrivalGiver, "gave">
  | At<Sources.ArrivalGiver, "wrote">
  | At<Sources.Revealed, "kind">
  | At<Sources.EvidenceRead, "cites">
  | At<Sources.ConsentEntry, "of">
>;

export const sources = vocabulary<Met, Record<never, never>, { inbox: readonly ["everything", "team", "public"] }>()(
  {
    unknown: "Unknown",
    same_knocker: "Unknown, and the same as before",
    partly_known: "Partly known",
    known_to_team: "Known to your team",
    publicly_known: "Known to everyone",
    name: "A name",
    attribute: "Something about them",
    link: "That two sources are one person",
    mistaken: "That an earlier entry was mistaken",
    member: "One member",
    occupation: "Occupation",
    employer: "Employer",
    role: "Role",
    other: "Something else",
    source: "The source told it",
    filing: "A public filing shows it",
    third_party: "Somebody else told it",
    hostile: "Somebody hostile to them claims it",
    person: "A person gave it.",
    office: "An office or a public body gave it.",
    no_one: "Nobody gave it.",
    unstated: "It isn't said who gave it.",
    not_seen: "It cites something you can't see.",
    gone: "What it cites is gone.",
    not_carried: "What was written of it isn't in this copy of your team's record.",
  },
  { inbox: ["everything", "team", "public"] },
);

export const sourcesSourceEntryDetail = vocabulary<Codes<At<Sources.SourceEntry, "detail">>>()({
  held: "Held",
  none: "None",
  expunged: "Removed for good",
  not_stored: "Not kept",
});

export const sourcesConsentEntryGives = vocabulary<Codes<At<Sources.ConsentEntry, "gives">>>()({
  consent: "Agreed",
  withdrawal: "Agreement taken back",
});

export const sourcesShownBasis = vocabulary<Codes<At<Sources.Shown, "basis">>>()({
  consent: "because they agreed",
  already_public: "because it is already public",
});

export const sourcesShownIs = vocabulary<
  Codes<At<Sources.Shown, "is">>,
  Record<never, never>,
  { sources: readonly ["other", "occupation", "employer", "role"] }
>()(
  {
    name: "Their name",
    pseudonym: "Their pseudonym",
  },
  { sources: ["other", "occupation", "employer", "role"] },
);

export const sourcesShownGenuineBy = vocabulary<Codes<At<Sources.ShownGenuine, "by">>>()({
  other: "in another way",
  issuer: "by whoever issued it",
  public_copy: "by a public copy that is the same",
});

export const sourcesConsentDoubtHolds = vocabulary<Codes<At<Sources.ConsentDoubt, "settled.holds">>>()({
  consent: "Their agreement holds",
  withdrawal: "What they took back stays taken back",
});
