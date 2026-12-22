// The credential a member away is admitted under: an object only this package makes, which holds the member's name and
// is nothing a request could carry.
import type { Actor } from "@civicsmith/kernel-store";
import type { AwayCredential, AwayCredentials, CredentialsRoot } from "../contract.ts";
import { Credentials } from "./credentials.ts";

class Away {
  readonly #issuer: Credentials;
  readonly #member: Actor;

  constructor(issuer: Credentials, member: Actor) {
    this.#issuer = issuer;
    this.#member = member;
    Object.freeze(this);
  }

  static memberOf(issuer: Credentials, presented: unknown): Actor | null {
    if (typeof presented !== "object" || presented === null || !(#member in presented)) return null;
    return presented.#issuer === issuer ? presented.#member : null;
  }
}

/** The member a presented value was made for by these credentials, or `null` when it is no such credential. */
export const awayMember = (cr: Credentials, presented: unknown): Actor | null => Away.memberOf(cr, presented);

/** The credential of a member away. */
export const awayFor = (cr: Credentials, member: Actor): AwayCredential => {
  const away: object = new Away(cr, member);
  return away as AwayCredential;
};

// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export function awayCredentials(root: CredentialsRoot): AwayCredentials {
  const cr = Credentials.of(root);
  return (member) => awayFor(cr, member);
}
