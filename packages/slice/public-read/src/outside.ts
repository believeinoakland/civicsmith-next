// The few items of `intake/fetch` and `slice/network` this package calls, gathered so that a test can stand in for both.
import * as fetch from "@civicsmith/intake-fetch";
import * as network from "@civicsmith/slice-network";

export type Outside = Pick<typeof fetch, "readPublicAddress" | "declareService" | "callService"> &
  Pick<typeof network, "openingsAfter">;

// Each is looked up when it is called, so that this package loads beside a version of either that does not have it yet.
export const OUTSIDE: Outside = Object.freeze({
  readPublicAddress: (value) => fetch.readPublicAddress(value),
  declareService: (...given) => fetch.declareService(...given),
  callService: (...given) => fetch.callService(...given),
  openingsAfter: (...given) => network.openingsAfter(...given),
} satisfies Outside);
