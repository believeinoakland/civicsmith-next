// The few items of `intake/fetch` and `slice/network` this package calls, gathered so that a test can stand in for both.
import * as fetch from "@civicsmith/intake-fetch";
import * as network from "@civicsmith/slice-network";

export type Outside = Pick<typeof fetch, "readPublicAddress" | "declareService" | "callService"> &
  Pick<typeof network, "openingsAfter">;

export const OUTSIDE: Outside = Object.freeze({
  readPublicAddress: fetch.readPublicAddress,
  declareService: fetch.declareService,
  callService: fetch.callService,
  openingsAfter: network.openingsAfter,
});
