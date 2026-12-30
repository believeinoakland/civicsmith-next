// Whose the names are that a copy's things need: free, this copy's own, or somebody else's; and whether the work that a
// plan asks for can go on at all.
import type { CheckLine, Plan, PlanOther, VersionOlder } from "../../contract.ts";
import { namesBound } from "../account.ts";
import { containersOf, type Ending, isNamedFor, MAKER, MAKER_TAG, nameOf } from "../cloudflare/names.ts";
import { goesOn, isBefore, markOf } from "../form.ts";
import { putUp, type Release, saysFreePlan, storesOff, type There } from "./there.ts";

const finishedBy = ({ copy }: There): string | null => copy.marks.find(({ part }) => part === "main")?.finished ?? null;

/** Takes what is there and a plan, and answers why nothing in the account could make the plan's work possible, or
 *  `null`. A copy that the plan has nothing to do with is no reason, but takes its name (`namesIn`). */
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
export async function stopOf(there: There, { version }: Release, plan: Plan): Promise<VersionOlder | PlanOther | null> {
  const { marks, begun } = there.copy;
  if (begun?.known === true && !goesOn(begun.value, plan)) return "plan_other";
  const isItsOwn = plan.do === "update" || begun !== null || finishedBy(there) === (await markOf(plan));
  const isNewer = marks.some(({ release }) => release !== null && isBefore(version, release) === true);
  return isItsOwn && isNewer ? "version_older" : null;
}

/** Whether the short name may be used by a plan: an install's while it is no copy's, or is that of the copy which this
 *  plan goes on with, or finished from this very release; an update's while it is that of a copy which is whole, or
 *  which the plan goes on with. An install that finished from an older release would else update a copy that may have
 *  been claimed since. */
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
async function isUsable(there: There, { version }: Release, plan: Plan): Promise<CheckLine["is"]> {
  const { workers, copy } = there;
  if (!workers.ok) return "undetermined";
  // One that goes on by another plan was stopped before.
  if (copy.begun !== null) {
    if (copy.begun.known) return "ready";
    return copy.begun.why === "silent" ? "undetermined" : "not_ready";
  }
  if (copy.marks.length === 0) return plan.do === "install" ? "ready" : "not_ready";
  const finished = finishedBy(there);
  if (finished === null) return "not_ready";
  if (plan.do === "update") return "ready";
  const isOfThisRelease = copy.marks.every(({ release }) => release === version);
  return isOfThisRelease && finished === (await markOf(plan)) ? "ready" : "not_ready";
}

/** What the copy's own Workers are bound to, by the names of the things, or `null` where which they are, or what one of
 *  them is bound to, can't be read. */
function boundIn({ workers, copy }: There): ReadonlySet<string> | null {
  if (!workers.ok) return null;
  const read = [...copy.bindings.values()].flatMap((said) => (said.ok ? [said.value] : []));
  if (read.length < copy.bindings.size) return null;
  return new Set(read.flatMap(namesBound));
}

type Thing = { readonly name: string; readonly isOwn: boolean };
export type Kind = {
  readonly of: "workers" | "stores" | "gateways" | "containers" | "images";
  /** The names that this work needs of this kind. */
  readonly needed: readonly string[];
  /** What the account has of it, or `null` where that isn't known. */
  readonly there: readonly Thing[] | null;
};

/** The containers there are, or `null` where that, or whose objects they are for, isn't known. An account that isn't on
 *  the paid plan has none. */
function applicationsThere({ workers, applications, spaces }: There) {
  if (saysFreePlan(applications)) return [];
  return workers.ok && applications.ok && spaces.ok ? applications.value : null;
}

/** What an account has of each kind of thing that has a name there, and whether it is this copy's own (rule: what is a
 *  copy's). */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:ye16js — No instance shares another's file stores
export function kindsOf(there: There, release: Release, name: string): readonly Kind[] {
  const { workers, spaces, stores, gateways, copy } = there;
  const bound = boundIn(there);
  // By its exact name: the copy's programs are told the short name too, and a store may be called just that.
  const unmarked = (names: readonly string[], ends: readonly Ending[]): readonly Thing[] | null => {
    const needed = ends.map((end) => nameOf(name, end));
    if (bound === null && names.some((one) => needed.includes(one) && !copy.made.has(one))) return null;
    return names.map((one) => ({
      name: one,
      isOwn: needed.includes(one) && (copy.made.has(one) || bound?.has(one) === true),
    }));
  };
  const own = new Set(copy.marks.map(({ part }) => nameOf(name, part)));
  const ownSpaces = new Set(spaces.ok ? spaces.value.filter(({ worker }) => own.has(worker)).map(({ id }) => id) : []);
  const programs = putUp(release);
  return [
    {
      of: "workers",
      needed: [...programs.map(({ program }) => nameOf(name, program)), nameOf(name, "installing")],
      there: workers.ok ? workers.value.map((one) => ({ name: one.name, isOwn: own.has(one.name) })) : null,
    },
    {
      of: "stores",
      needed: [nameOf(name, "captured"), nameOf(name, "published")],
      there: storesOff(stores) ? [] : stores.ok ? unmarked(stores.value, ["captured", "published"]) : null,
    },
    // Where leave for them was declined none is made, so none is in the way.
    ...(gateways === null
      ? []
      : [
          {
            of: "gateways" as const,
            needed: [nameOf(name, "ai"), nameOf(name, "search")],
            there: gateways.ok ? unmarked(gateways.value, ["ai", "search"]) : null,
          },
        ]),
    {
      of: "containers",
      needed: programs.flatMap(({ program, containers }) =>
        containers.map((one) => containersOf(name, program, one.class)),
      ),
      there:
        applicationsThere(there)?.map((one) => ({
          name: one.name,
          isOwn: one.space !== null && ownSpaces.has(one.space),
        })) ?? null,
    },
  ];
}

/** What stands under a copy's name that is nobody's known: neither this copy's nor another's. */
// canon:hcz2z9 — No install overwrites another instance's fleet
export function strangeIn(kinds: readonly Kind[], { workers }: There, name: string): readonly string[] {
  const others = new Set(workers.ok ? workers.value.flatMap(({ marks }) => (marks === null ? [] : [marks.copy])) : []);
  others.delete(name);
  // The maker of images is the installer's own, and goes by itself.
  const isMakers = workers.ok && workers.value.some(({ tags }) => tags.some((tag) => tag.startsWith(MAKER_TAG)));
  const strange = kinds
    .flatMap(({ there }) => there ?? [])
    .filter((one) => !one.isOwn && (one.name === name || one.name.startsWith(`${name}-`)))
    .map((one) => one.name)
    .filter((one) => !(isMakers && one === MAKER))
    .filter((one) => ![...others].some((copy) => isNamedFor(copy, one)));
  return [...new Set(strange)];
}

/** The lines on the short name, and what stands under it that is nobody's known: neither this copy's, nor another's, nor
 *  in the way. */
export async function namesIn(
  there: There,
  release: Release,
  plan: Plan,
): Promise<{ readonly lines: readonly CheckLine[]; readonly strange: readonly string[] }> {
  const line = (is: CheckLine["is"], what: string | null = null): CheckLine => ({ check: "name", is, what, at: null });
  const kinds = kindsOf(there, release, plan.name);
  const inTheWay = new Set(
    kinds.flatMap(({ needed, there }) =>
      (there ?? []).filter(({ name, isOwn }) => !isOwn && needed.includes(name)).map(({ name }) => name),
    ),
  );
  const strange = strangeIn(kinds, there, plan.name).filter((name) => !inTheWay.has(name));
  const usable = await isUsable(there, release, plan);
  const lines = [
    ...(usable === "ready" ? [] : [line(usable)]),
    // The same name may be in the way twice over, as a Worker's and a store's.
    ...(usable === "not_ready" ? [] : [...inTheWay].map((name) => line("not_ready", name))),
  ];
  const isUntold = kinds.some(({ there }) => there === null);
  if (lines.length === 0) lines.push(line(isUntold ? "undetermined" : "ready"));
  return { lines, strange };
}
