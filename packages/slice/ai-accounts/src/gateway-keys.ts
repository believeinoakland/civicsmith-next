// The gateway's key store as the keyholder reaches it: this program names a place and is told what became of it, and the
// key goes from the browser to the keyholder alone.
import { type GatewayProvider, type Keyholder, keyDoors, type StorePlace } from "@civicsmith/fleet-keyholder";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { instantOf } from "./instants.ts";
import { accept, refuse } from "./outcome.ts";

/** A place is drawn here (`AiState.draw`) in the form the keyholder takes one in. */
const placeOf = (place: C.KeyPlace) => place as unknown as StorePlace;

/** Why the keyholder did not do what was asked: the team has yet to set its store up, or it can't be had now. */
const notGiven = ({ code }: { readonly code: string }): C.KeyStoreUnavailable | C.KeyStoreNotSetUp =>
  code === "lasting-key-absent" || code === "store-not-installed" ? "key_store_not_set_up" : "key_store_unavailable";

const byDoor = ({ keyDoor }: Catalog.ListedPlan): GatewayProvider | null =>
  typeof keyDoor === "object" ? keyDoor.gateway : (keyDoors.find(({ id }) => id === keyDoor)?.gateway ?? null);

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export function gatewayKeys(
  keyholder: Pick<Keyholder, "beginKey" | "keyHeld" | "dropKey">,
  named: (plan: Catalog.ListedPlan) => GatewayProvider | null = byDoor,
): C.KeyStore {
  return {
    async form(place, plan) {
      const provider = named(plan);
      if (provider === null) return refuse("key_store_unavailable");
      const begun = await keyholder.beginKey({ place: placeOf(place), provider });
      return begun.ok
        ? accept({ form: begun.give, lapses: instantOf(Date.parse(begun.lapsesAt)) })
        : refuse(notGiven(begun));
    },
    async held(place) {
      const asked = await keyholder.keyHeld(placeOf(place));
      if (asked.ok) return asked.held;
      const why = notGiven(asked);
      return why === "key_store_unavailable" ? null : why;
    },
    async remove(place) {
      const dropped = await keyholder.dropKey(placeOf(place));
      return dropped.ok ? accept(true) : refuse(notGiven(dropped));
    },
  };
}
