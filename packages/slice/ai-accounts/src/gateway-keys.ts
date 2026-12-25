// The gateway's key store as the keyholder reaches it: this program names a place and is told what became of it, and the
// key goes from the browser to the keyholder alone.
import { type GatewayProvider, type Keyholder, keyDoors, type StorePlace } from "@civicsmith/fleet-keyholder";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { instantOf } from "./instants.ts";
import { accept, refuse } from "./outcome.ts";

/** A place is drawn here (`AiState.draw`) in the form the keyholder takes one in. */
const placeOf = (place: C.KeyPlace) => place as unknown as StorePlace;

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
        : refuse("key_store_unavailable");
    },
    async held(place) {
      const asked = await keyholder.keyHeld(placeOf(place));
      return asked.ok ? asked.held : null;
    },
    async remove(place) {
      const dropped = await keyholder.dropKey(placeOf(place));
      return dropped.ok ? accept(true) : refuse("key_store_unavailable");
    },
  };
}
