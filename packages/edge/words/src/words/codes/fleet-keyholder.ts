// The words of `fleet/keyholder`'s codes.

import type * as Keyholder from "@civicsmith/fleet-keyholder";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Keyholder.KeyholderLimit
  | At<Keyholder.ProgramReturned, "given">
  | Keyholder.GiveCode
  | Keyholder.RegistrationRefused
  | Keyholder.ProviderUnavailable
  | Keyholder.Withdrawal
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  true: "shape",
} as const satisfies Unworded<Met>;

export const keyholder = vocabulary<Met, typeof UNMET>()({
  "written-by-civicsmith": "The part that holds your sign-in was written by Civicsmith's makers.",
  "replaceable-by-hosting-account":
    "Whoever controls the account your team's Civicsmith runs in could replace that part with one that reads sign-ins.",
  "ticket-unknown": "This sign-in page is no longer open.",
  "ticket-lapsed": "This sign-in took too long and has ended.",
  declined: "The sign-in was declined at the provider.",
  "address-unreadable": "The address pasted can't be read. Copy the whole address from your browser.",
  "token-malformed": "What was entered is not a key of this provider.",
  "sign-in-refused": "The provider refused the sign-in.",
  "permission-not-given": "The permission needed was not given at the provider.",
  "identity-not-proven": "The provider did not say whose account this is.",
  "other-account": "This is another account than the one connected before.",
  "registration-refused": "The provider no longer accepts the registration of your team's Civicsmith.",
  "provider-unavailable": "The provider did not answer.",
  confirmed: "The provider confirmed that the key no longer works.",
  "not-confirmed": "The provider did not confirm that the key no longer works. Withdraw it on the provider's own page.",
  "not-offered": "This provider offers no way to withdraw a key from here. Withdraw it on the provider's own page.",
  "nothing-held": "There was no key to withdraw.",
});

export const keyholderKeyReturnedRefused = vocabulary<Codes<At<Keyholder.KeyReturned, "refused">>>()({
  "ticket-unknown": "The page for giving this key is no longer open.",
  "ticket-lapsed": "The time to give the key ran out.",
  "token-malformed": "What was entered can't be a key. Copy the whole key, with no spaces.",
  "place-taken": "A key was given here already, and it was kept.",
  "store-unavailable": "The place where keys are kept did not answer. The key may have arrived all the same.",
  "store-refused":
    "The place where keys are kept refused it. Whoever installed your team's Civicsmith has to look into it.",
});

export const keyholderUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
