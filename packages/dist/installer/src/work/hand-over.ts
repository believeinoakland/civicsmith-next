// The end of the work: the copy handed over, in one change to it, and what the page is told.
import type { MemberName, ProgramName } from "@civicsmith/dist-bundler";
import type { Finished, Known, PartServing, Without } from "../../contract.ts";
import { bindingsIn, shownBy } from "../account.ts";
import { unboundIn, withoutFrom } from "../check/costs.ts";
import { type CopyThere, handedBy } from "../check/there.ts";
import type { Said } from "../cloudflare/call.ts";
import { finishedAs, nameOf, PROGRAMS } from "../cloudflare/names.ts";
import { takeAway } from "../cloudflare/small.ts";
import { markOf } from "../form.ts";
import { giveUpLock, holderOf } from "../lock.ts";
import { setAnew } from "../put/settings.ts";
import { addressesOf } from "../put/values.ts";
import { base64url } from "../read.ts";
import { claimedOf } from "./copy.ts";
import { differs, type Ended, stop } from "./ends.ts";
import { standing } from "./state.ts";
import type { Work } from "./work.ts";

const SECRET_BYTES = 32;

/** Whether the copy was claimed. One that never had a one-time password can't have been. */
async function isClaimed(work: Work, address: string, password: string): Promise<Known<boolean> | Ended> {
  if (work.plan.do === "install") {
    const said = await work.settingsNow("main");
    if (!said.ok) return said;
    if (!bindingsIn(said.value).some(({ name }) => name === password)) return { known: true, value: false };
  }
  return claimedOf(work, address);
}

/** The members and the AI providers' programs that failed, by how their steps ended. */
function failedIn({ state }: Work): { readonly members: readonly Without[]; readonly aiPrograms: readonly string[] } {
  const why = (key: string): Without["why"] | null => {
    const end = state.done[key];
    return end === "without:image" ? "image" : end === "without:refused" ? "refused" : null;
  };
  const members = PROGRAMS.flatMap((program): Without[] => {
    const failed = why(`member:${program}`);
    return failed === null || program === "main" ? [] : [{ member: program satisfies MemberName, why: failed }];
  });
  return { members, aiPrograms: state.programs.filter((name) => why(`image:${name}`) !== null) };
}

const partsIn = ({ state }: Work): readonly PartServing[] =>
  (["store", "interface", ...PROGRAMS] as const).flatMap((part) => {
    const version = state.parts[part];
    return version === undefined ? [] : [{ part, version }];
  });

/** What each program that is there isn't bound to. */
async function unboundNow(work: Work): Promise<Said<Finished["unbound"]>> {
  const there = work.programs.map(({ program }) => program).filter((program) => work.has(program));
  const all = await Promise.all(there.map(async (program) => [program, await work.settingsOf(program)] as const));
  const bindings = new Map<ProgramName, NonNullable<ReturnType<CopyThere["bindings"]["get"]>>>();
  for (const [program, said] of all) {
    if (!said.ok) return said;
    bindings.set(program, { ok: true, value: bindingsIn(said.value ?? {}) });
  }
  const value = unboundIn(work.release, bindings, work.permission).filter(({ program }) => bindings.has(program));
  return { ok: true, value };
}

/** Whether a copy still owes recording its team: one that shows a team doesn't, and one that shows none records it as it
 *  is claimed, or should have. */
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
async function owesTeam(work: Work, address: string, claimed: Known<boolean>): Promise<Known<boolean>> {
  if (claimed.known && !claimed.value) return { known: true, value: false };
  const { team, owesTeam: owes } = await shownBy(work.reach, address);
  return !owes.known && owes.why === "untold" && team.known ? claimed : owes;
}

/** Hands the copy over: takes the work's own credential from it, draws for a new copy that nobody has claimed what its
 *  founder is shown once, and marks it finished where nothing failed, all in one change; then takes the plan away and
 *  gives the lock up. Where the answer is lost, the same plan draws both anew. `left` is as `Finished` has it. */
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
export async function handOver(work: Work, left: Finished["left"]): Promise<{ readonly finished: Finished } | Ended> {
  const { permission, reach, plan, release, state } = work;
  const names = handedBy(release);
  if (names === null) return stop("release_refused");
  const addresses = await addressesOf(work);
  if (!("main" in addresses)) return addresses;
  const address = addresses.main;
  const claimed = await isClaimed(work, address, names.one_time_password);
  if (!("known" in claimed)) return claimed;
  // Whether somebody's password would be drawn anew can't be told then.
  if (plan.do === "install" && !claimed.known) return stop("parts_lag", "main");

  const failed = failedIn(work);
  const whole = failed.members.length + failed.aiPrograms.length === 0;
  const main = work.marksOf("main");
  const mark = await markOf(plan);
  // The copy was handed over before, and has been claimed since: nothing is left to do for it.
  const isTheirs =
    plan.do === "install" &&
    claimed.known &&
    claimed.value &&
    whole &&
    typeof main === "object" &&
    main.finished === mark;
  const unbound = await unboundNow(work);
  if (!unbound.ok) return unbound;
  const [owes, parts] = [await owesTeam(work, address, claimed), partsIn(work)];

  const once =
    plan.do === "install" && claimed.known && !claimed.value
      ? { password: base64url(reach.random(SECRET_BYTES)), probe: base64url(reach.random(SECRET_BYTES)) }
      : null;
  const changed = await setAnew(permission, reach, plan.account, nameOf(plan.name, "main"), {
    secrets: once === null ? {} : { [names.one_time_password]: once.password, [names.probe]: once.probe },
    without: [names.work],
    tags: (there) => finishedAs(there, whole ? mark : null),
  });
  if (!changed.ok) return changed;
  work.changed();
  if (changed.value !== null) return differs(changed.value);
  const cleared = whole
    ? await takeAway(permission, reach, plan.account, nameOf(plan.name, "installing"))
    : await work.note({ done: standing(state.done), work: "", parts: {}, logging: null, waits: null });
  if (!cleared.ok) return cleared;
  // Where it can't be given up it ends by itself.
  await giveUpLock(permission, reach, plan.account, await holderOf(work.credential));
  if (isTheirs) return stop("name_taken");

  return {
    finished: {
      ...{ whole, name: plan.name, address, release: release.version, parts },
      before:
        plan.do === "install"
          ? null
          : state.before === null
            ? { known: false, why: "older" }
            : { known: true, value: state.before },
      without: [...withoutFrom(release), ...failed.members],
      aiProgramsWithout: failed.aiPrograms,
      unbound: unbound.value,
      logging: state.logging ?? "undetermined",
      ...{ owesTeam: owes, left, once },
    },
  };
}
