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

/** Why nothing came of an AI's key, or a test's. */
type KeyRefused = At<Exclude<Keyholder.KeyReturned, { readonly lasting: unknown }>, "refused">;

export const keyholderKeyReturnedRefused = vocabulary<Codes<KeyRefused>>()({
  "ticket-unknown": "The page for giving this key is no longer open.",
  "ticket-lapsed": "The time to give the key ran out.",
  "token-malformed": "What was entered can't be a key. Copy the whole key, with no spaces.",
  "place-taken": "A key was given here already, and it was kept.",
  "store-unavailable": "The place where keys are kept did not answer. The key may have arrived all the same.",
  "store-refused":
    "Cloudflare refused to keep it. The key to your team's Cloudflare account may lack a right, or the store there may be full. An administrator has to look into it.",
  "lasting-key-absent":
    "The key to your team's Cloudflare account no longer works, so this one can't be kept. An administrator can make a new one under AI providers.",
});

/** Why the key to the team's Cloudflare account was not kept. */
export const keyholderLastingGiveCode = vocabulary<Codes<Keyholder.LastingGiveCode>>()({
  "ticket-unknown": "The page for giving this key is no longer open.",
  "ticket-lapsed": "The time to give the key ran out.",
  "token-malformed": "What was entered can't be a key. Copy the whole key, with no spaces.",
  "key-not-accepted":
    "Cloudflare doesn't accept this as a working key of the account your team's Civicsmith runs in. Check that you chose that account, and made the key on the page that the button opens.",
  "no-right-to-store":
    "This key may not change the account's store of secrets. Make one with the permission “Secrets Store”, “Edit”.",
  "no-right-to-gateway":
    "This key may not change Civicsmith's AI gateway. Make one with the permission “AI Gateway”, “Edit”, or a smaller key for that gateway.",
  "store-unavailable": "Cloudflare did not answer. Try the same key again in a few minutes.",
  "store-refused":
    "Cloudflare refused what Civicsmith has to do with this key. Check that Civicsmith's AI gateway still stands in that account. If you made a smaller key, check that it is for that gateway.",
});

/** Why the key to the team's Cloudflare account serves no more. */
export const keyholderLastingKeyEnd = vocabulary<Codes<Keyholder.LastingKeyEnd>>()({
  refused: "Cloudflare no longer accepts it. It was deleted, turned off or replaced there.",
  lapsed: "It reached the end it was made with.",
  unreadable: "Your team's Civicsmith can't open it any more, because the secret that sealed it was changed.",
});

export const keyholderUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
