import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { fetchingOf, teamBrowserOf } from "./intake-fetch.ts";
import { starter, value } from "./world.ts";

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
      browser: teamBrowserOf(w),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
