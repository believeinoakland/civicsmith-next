import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { browserOf, fetchingOf } from "./intake-fetch.ts";
import { starter, value } from "./world.ts";

/** Members' own sign-ins. No member of the world was ever deactivated before now. */
export const signInsOf = starter("intake-member-sign-ins", (w) => {
  const own = w.holds(MEMBER_SIGN_INS_PACKAGE);
  return value(
    startMemberSignIns({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      fetching: fetchingOf(w),
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      lastDeparture: () => null,
      browser: browserOf(w),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
