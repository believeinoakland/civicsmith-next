// What a document is called in words that leave the team. Who gave it, and by which arrivals it may be called anything, is
// judged where a case and the docket ask it (`intake/sources`), and what its name says where a case asks that
// (`contactsInName` of `found/jurisdictions`); nothing here judges either again.
import { contactFinder, contactsInName } from "@civicsmith/found-jurisdictions";
import { captureHold, documentsSeen } from "@civicsmith/intake-capture";
import { attributionOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sessionRefused } from "@civicsmith/slice-filing-facts";
import { isCalledOpenly, privateSite } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** Whether a name or an address was itself public with its document: it may be told whatever it holds. Without the handle
 *  none is known to have been. */
const isOpenly = ({ given: { renditions } }: State, document: Id<string>, called: string | null): boolean =>
  renditions !== undefined && called !== null && isCalledOpenly(renditions, document, called);

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function calledOut(
  state: State,
  ctx: CallContext,
  holdsContact: (name: string) => boolean,
  document: string,
): Omit<C.CalledOutside, "here"> {
  const { sources } = state.given;
  const told = sources === undefined ? null : attributionOf(sources, ctx, document as Id<string>, "public");
  if (!told?.ok) return { document, name: null, address: null, linkKept: false, leftOut: false };
  const { called } = told.value;
  const site = called.address === null ? null : privateSite(called.address);
  // A private link may name no site, and then nothing of it is given.
  const [name, address] = [called.name?.trim() || null, (site ?? called.address) || null];
  const isHeld = (one: string | null, as: string | null): boolean =>
    one !== null && holdsContact(one) && !isOpenly(state, document as Id<string>, as);
  const [isNameHeld, isAddressHeld] = [isHeld(name, called.name), isHeld(address, called.address)];
  return {
    document,
    name: isNameHeld ? null : name,
    address: isAddressHeld ? null : address,
    linkKept: Boolean(site) && !isAddressHeld,
    // An address isn't missed where the name is told.
    leftOut: isNameHeld || (isAddressHeld && name === null),
  };
}
export async function calledOutsideRun(state: State, ctx: CallContext, { documents }: ArgsOf<typeof C.calledOutside>) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const { view } = state.given.jurisdiction();
  const { in: look } = contactFinder(view, "name");
  const holdsContact = (name: string): boolean => contactsInName(view, name, look).length > 0;
  const seen = documentsSeen(captureHold(state.given.capturing), ctx, documents as readonly Id<string>[]);
  const here = seen.map((one) => one?.name?.trim() || one?.address || one?.uncaptured?.trim() || null);
  return accept(documents.map((one, at) => ({ ...calledOut(state, ctx, holdsContact, one), here: here[at] ?? null })));
}
