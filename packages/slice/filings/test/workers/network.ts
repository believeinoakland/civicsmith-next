// Stands in for `slice/network`, of which public-read copies the openings of the weekly seals: none is made here. It
// has its own code, which needs a projector over the whole record that no world of tests opens.
import type * as Network from "@civicsmith/slice-network";

export const openingsAfter: typeof Network.openingsAfter = () => ({ items: [], next: null }) as never;
