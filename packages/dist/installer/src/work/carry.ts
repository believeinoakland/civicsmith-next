// The work, a step for each request: the account checked and the lock taken, then each thing put up in its order, the copy
// asked what it serves, and handed over.
import type { ProgramName } from "@civicsmith/dist-bundler";
import type { CarriedOn, Plan, StepName, StepTold, Stopped, Told } from "../../contract.ts";
import { begunWith, workersIn } from "../account.ts";
import { check } from "../check/check.ts";
import { imagesOf } from "../check/there.ts";
import { refusalOf } from "../cloudflare/codes.ts";
import { MAKER } from "../cloudflare/names.ts";
import { goesOn, markOf } from "../form.ts";
import { helperCleared } from "../images/helper.ts";
import { giveUpLock, holderOf, noteChecked, takeLock } from "../lock.ts";
import { openAddresses } from "../put/addresses.ts";
import { putContainers } from "../put/containers.ts";
import { putGateways } from "../put/gateways.ts";
import { putProgram } from "../put/program.ts";
import { putStores } from "../put/stores.ts";
import { programsHeld } from "../put/values.ts";
import { base64url, digestOf } from "../read.ts";
import { confirmParts } from "./copy.ts";
import type { Ended } from "./ends.ts";
import { handOver } from "./hand-over.ts";
import { lookAtLogging } from "./logging.ts";
import { type Done, NOTHING_DONE } from "./state.ts";
import { keyOf, type MadeImage, Work } from "./work.ts";

type Given = Pick<Work, "permission" | "reach" | "release" | "makeImage" | "credential">;

const CREDENTIAL_BYTES = 32;

/** One thing to be done, and what it is about where a step is of several. */
type Item = { readonly step: StepName; readonly of: string | null; readonly does: (work: Work) => Promise<Ended> };

// ---- the steps, in order ----

/** Whether a member can do nothing without an image: every one made in the account but an AI provider's program. */
const isOwnImage = (image: MadeImage): boolean => image.version === null && !image.supplied;

const madeImages = ({ release, state }: Work): readonly (MadeImage & { readonly program: ProgramName })[] =>
  Object.values(release.programs).flatMap(({ settings: { program, images, calledAs } }) =>
    images.flatMap((image) =>
      image.from === "made_in_account" &&
      calledAs !== null &&
      (isOwnImage(image) || (!image.supplied && state.programs.includes(image.name)))
        ? [{ ...image, program }]
        : [],
    ),
  );

async function putImage(
  work: Work,
  { program, ...image }: MadeImage & { readonly program: ProgramName },
): Promise<Ended> {
  const { permission, reach, release, plan, credential } = work;
  const what = keyOf("image", image.name);
  // What an earlier request of this work asked for, and is there by now, is done now.
  const isWaitedFor = work.state.waits?.for === what;
  const before = isWaitedFor ? await work.waitedFor(what) : null;
  if (before?.ok === false) return before;
  const waited = before?.value ?? 0;
  const made = await work.makeImage({ permission, reach, release, plan, program, image, waited, credential });
  if ("ok" in made) return made;
  if (made.is === "failed") return { is: "without", why: "image" };
  if (made.is === "working") {
    const now = await work.waitedFor(what);
    if (!now.ok) return now;
    return { is: "working", progress: { waits_for: "image", seconds: now.value, most: made.most } };
  }
  const is = isWaitedFor ? "done" : made.is;
  if (is === "done") work.changed();
  const noted = await work.note({ images: { ...work.state.images, [image.name]: made.address } });
  return noted.ok ? { is } : noted;
}

/** Puts one member up, its containers with it. One that Cloudflare refuses is left out, and the work goes on. */
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
async function putMember(work: Work, program: ProgramName): Promise<Ended> {
  const lacking = madeImages(work).some(
    (image) => image.program === program && isOwnImage(image) && !Object.hasOwn(work.state.images, image.name),
  );
  if (lacking) return { is: "without", why: "image" };
  const put = await putProgram(work, program);
  const isPut = "is" in put && (put.is === "done" || put.is === "already");
  const ended = isPut ? await putContainers(work, program) : put;
  if ("ok" in ended) return ended.why === "refused" ? { is: "without", why: "refused" } : ended;
  return ended.is === "already" ? put : ended;
}

// canon:j89ef9 — The main program is bound to its members in three acts, in a forced order
// canon:vxg0er — An update first binds the main program to all the members the copy already has
function itemsOf(work: Work): readonly Item[] {
  const members = work.programs.map(({ program }) => program).filter((program) => program !== "main");
  // The keyholder is before those that are bound to it.
  const inOrder = [
    ...members.filter((program) => program === "keyholder"),
    ...members.filter((program) => program !== "keyholder"),
  ];
  return [
    { step: "file_stores", of: null, does: putStores },
    { step: "gateways", of: null, does: putGateways },
    { step: "main_first", of: null, does: (one) => putProgram(one, "main") },
    ...madeImages(work).map((image): Item => ({ step: "image", of: image.name, does: (one) => putImage(one, image) })),
    ...inOrder.map((program): Item => ({ step: "member", of: program, does: (one) => putMember(one, program) })),
    { step: "main_bound", of: null, does: (one) => putProgram(one, "main") },
    { step: "address", of: null, does: openAddresses },
    { step: "serving", of: null, does: confirmParts },
    { step: "logging", of: null, does: lookAtLogging },
  ];
}

const nextOf = (work: Work): Item | null =>
  itemsOf(work).find(({ step, of }) => work.state.done[keyOf(step, of)] === undefined) ?? null;

// ---- one request ----

const stopped = (work: Work | null, step: StepName, code: Stopped["code"], detail: string | null = null): Stopped => ({
  ...{ ok: false, code, step, made: work?.hasMade ?? false, detail },
});

/** Reads how far the work on a plan's copy is, and writes the plan down where it isn't there yet, or has changed. What
 *  was done by another plan or for another release is looked at again, and passed over where it is in place. */
async function opened(given: Given, plan: Plan): Promise<Work | Told<never>> {
  const { permission, reach, release } = given;
  const step = "file_stores";
  const workers = await workersIn(permission, reach, plan.account);
  // Whether an earlier request of this work made something can't be told then, so that nothing was made isn't said.
  if (!workers.ok) return refusalOf(workers, step, true);
  const before = new Work({ ...given, plan }, workers.value, NOTHING_DONE);
  const installing = before.marksOf("installing");
  if (installing === "other") return stopped(before, step, "name_taken", `${plan.name}-installing`);
  const begun = installing === "none" ? null : await begunWith(permission, reach, plan.account, plan.name);
  if (begun !== null && "ok" in begun) return refusalOf(begun, step, true);
  if (begun !== null && !begun.plan.known)
    return { ...stopped(before, step, begun.plan.why === "silent" ? "cloudflare_away" : "name_taken"), made: true };
  if (begun?.plan.known === true && !goesOn(begun.plan.value, plan)) return stopped(before, step, "plan_other");

  const state = begun?.state ?? NOTHING_DONE;
  const work = new Work({ ...given, plan }, workers.value, state);
  // Leave that was declined and is given now: what was done without it is looked at again too.
  const isAllowed = state.done["gateways"] === "without:declined" && permission.granted.includes("gateways");
  const isSame = !isAllowed && begun?.plan.known === true && (await markOf(begun.plan.value)) === (await markOf(plan));
  if (isSame && state.release === release.statement) return work;
  const held = await programsHeld(work);
  if (!held.ok) return refusalOf(held, step, work.hasMade);
  const offered = new Set(imagesOf(release).map(({ name }) => name));
  // An install says itself which it wants. An update keeps those the copy had, though an image of this work's has failed.
  const had = plan.do === "update" ? [...state.programs, ...held.value] : held.value;
  const programs = [...new Set([...had, ...plan.aiPrograms])].filter((one) => offered.has(one));
  // What the copy ran is what it ran as the work was begun, whatever has been put up since.
  const main = work.marksOf("main");
  const ran = plan.do === "update" && typeof main === "object" ? main.release : null;
  const noted = await work.note({
    ...{ release: release.statement, programs: programs.sort(), images: {}, done: {}, versions: {}, waits: null },
    ...{ before: begun === null ? ran : state.before, parts: {}, logging: null },
  });
  return noted.ok ? work : refusalOf(noted, step, work.hasMade);
}

/** Which members were left out though their Worker is of this release (`State.left`), now that a step has ended. */
function leftOut(work: Work, { step, of }: Item, isWithout: boolean): readonly string[] {
  const { left } = work.state;
  const program = work.programs.find((one) => one.program === of)?.program;
  if (step !== "member" || program === undefined) return left;
  const others = left.filter((one) => one !== program);
  return isWithout && work.isOfThisRelease(program) ? [...others, program] : others;
}

async function stepped(work: Work, item: Item, isResumed: boolean): Promise<Told<CarriedOn>> {
  const { step, of } = item;
  const ended = await item.does(work);
  if ("ok" in ended) return refusalOf(ended, step, work.hasMade);
  if (ended.is === "stop") return stopped(work, step, ended.code, ended.detail);
  if (ended.is === "working") {
    const told: StepTold = { step, of, is: "working", progress: ended.progress };
    return { ok: true, value: { told, resumed: isResumed, next: step } };
  }
  const done: Done = ended.is === "without" ? `without:${ended.why}` : ended.is;
  const noted = await work.note({
    ...{ done: { ...work.state.done, [keyOf(step, of)]: done }, waits: null },
    left: leftOut(work, item, ended.is === "without"),
  });
  if (!noted.ok) return refusalOf(noted, step, work.hasMade);
  const told: StepTold =
    ended.is === "without" ? { step, of, is: "without", why: ended.why } : { step, of, is: ended.is };
  return { ok: true, value: { told, resumed: isResumed, next: nextOf(work)?.step ?? "hand_over" } };
}

/** The last step, after which nothing is to be done. */
async function ended(work: Work, isResumed: boolean): Promise<Told<CarriedOn>> {
  const step = "hand_over";
  // Each image takes the maker away as it ends. One is left where the image it was at is no longer asked for.
  const { permission, reach, plan } = work;
  const cleared = await helperCleared({ permission, reach, account: plan.account });
  if (!cleared.ok) return refusalOf(cleared, step, work.hasMade);
  const said = await handOver(work, cleared.value ? [] : [MAKER]);
  if ("finished" in said) return { ok: true, value: said };
  if ("ok" in said) return refusalOf(said, step, work.hasMade);
  if (said.is === "stop") return stopped(work, step, said.code, said.detail);
  if (said.is !== "working") return stopped(work, step, "read_back_differs");
  const told: StepTold = { step, of: null, is: "working", progress: said.progress };
  return { ok: true, value: { told, resumed: isResumed, next: step } };
}

/** What a check was of: under a lock, what was found ready for one plan and release goes on being so. With it stands
 *  whether the work had been begun before. */
const RESUMED = " resumed";
const checkedOf = async ({ release }: Given, plan: Plan): Promise<string> =>
  digestOf(`${release.statement} ${await markOf(plan)}`);

/** Takes the plan and the credential of the work's own that the request brought, `null` for none, does the next step,
 *  and answers what the page is told, with a credential newly drawn where there was none. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:z726fp — "Install now" is offered only when every line is ready; the install's own stops are the second line of defense
// canon:fk45kv — The installer refuses to half-install: what is missing is found before anything is created
export async function carryOn(
  by: Omit<Given, "credential">,
  plan: Plan,
  brought: string | null,
): Promise<{ readonly told: Told<CarriedOn>; readonly drawn: string | null }> {
  const { permission, reach, release } = by;
  const { account } = plan;
  const drawn = brought === null ? base64url(reach.random(CREDENTIAL_BYTES)) : null;
  const given: Given = { ...by, credential: brought ?? drawn ?? "" };
  const holder = await holderOf(given.credential);
  const answer = (told: Told<CarriedOn>) => ({ told, drawn });
  // What can't go on whatever the account holds takes no lock.
  if (plan.do === "update" && plan.version !== release.version) return answer(stopped(null, "check", "version_other"));

  const lock = await takeLock(permission, reach, account, holder);
  if (!lock.ok) return answer(refusalOf(lock, "check", false));
  if (lock.value.is === "held") {
    const { seconds } = lock.value;
    return answer(stopped(null, "check", "other_install_runs", String(seconds)));
  }
  if (lock.value.is !== "ours") return answer(stopped(null, "check", "account_unready"));

  const isOf = await checkedOf(given, plan);
  const isResumed = lock.value.checked === `${isOf}${RESUMED}`;
  if (isResumed || lock.value.checked === isOf) {
    const work = await opened(given, plan);
    if (!(work instanceof Work)) return answer(work);
    const next = nextOf(work);
    return answer(next === null ? await ended(work, isResumed) : await stepped(work, next, isResumed));
  }

  const said = await check(permission, reach, release, plan, holder, "check");
  if (!said.ok || !said.value.ready) {
    // Nothing goes on, so nobody else need wait.
    const isAway = !said.ok && (said.code === "cloudflare_away" || said.code === "permission_needed");
    if (!isAway) await giveUpLock(permission, reach, account, holder);
    return answer(said.ok ? stopped(null, "check", "account_unready") : said);
  }
  const workers = await workersIn(permission, reach, account);
  if (!workers.ok) return answer(refusalOf(workers, "check", false));
  const isBegun = new Work({ ...given, plan }, workers.value, NOTHING_DONE).marksOf("installing") !== "none";
  const noted = await noteChecked(permission, reach, account, holder, isBegun ? `${isOf}${RESUMED}` : isOf);
  if (!noted.ok) return answer(refusalOf(noted, "check", false));
  const told: StepTold = { step: "check", of: null, is: "done" };
  return answer({ ok: true, value: { told, resumed: isBegun, next: "file_stores" } });
}
