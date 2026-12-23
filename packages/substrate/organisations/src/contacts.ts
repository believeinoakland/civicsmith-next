// What may not be taken from a document about a person, whatever field it is written in.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { ContactInText } from "../contract.ts";
import type { OrgState } from "./state.ts";

/** Why a text is refused for a telephone number or a street address in it, or `null` where it holds neither. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
export function contactIn(state: OrgState, value: string): ContactInText | null {
  const [found] = contactFinder(state.jurisdiction().view).in(value);
  return found === undefined ? null : `${found.is}_in_text`;
}
