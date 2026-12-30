// What the accounts hold that the permission shows. It is read as it is asked, and kept nowhere.
import type { MemberName, ReleasedImage } from "@civicsmith/dist-bundler";
import type { PageHead } from "@civicsmith/slice-public-read";
import type { Account, Copy, InstallerReach, Known, Looked, Plan, Told } from "../contract.ts";
import { at, type Failed, type Permission, type Said, UNREAD } from "./cloudflare/call.ts";
import { refusalOf } from "./cloudflare/codes.ts";
import { type Marks, marksOf, nameOf } from "./cloudflare/names.ts";
import { isAccountId } from "./form.ts";
import { offersOf } from "./offers.ts";
import { askOutside } from "./outside.ts";
import { type Fields, isFields, jsonIn, listIn, textIn } from "./read.ts";
import { NOTHING_DONE, planIn, readState, type State } from "./work/state.ts";

// ---- the accounts, and the Workers of one ----

async function accounts(permission: Permission, reach: InstallerReach): Promise<Said<readonly Account[]>> {
  const said = await permission.list(reach, "/accounts");
  if (!said.ok) return said;
  const value = said.value
    .filter(isFields)
    .flatMap(({ id, name }) => (isAccountId(id) ? [{ id, name: textIn(name) ?? id }] : []));
  return { ok: true, value };
}

/** A Worker as the account lists it: what it says of itself, `null` where it is no copy's; its tags; and whether it runs
 *  at set times, `null` where the list doesn't say. */
export type Worker = {
  readonly name: string;
  readonly marks: Marks | null;
  readonly tags: readonly string[];
  readonly isScheduled: boolean | null;
};

/** Every Worker of an account, in the order Cloudflare gives them. */
export async function workersIn(
  permission: Permission,
  reach: InstallerReach,
  account: string,
): Promise<Said<readonly Worker[]>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/scripts`);
  if (!said.ok) return said;
  // No list is no account without Workers: nothing is known of what is there.
  if (!Array.isArray(said.value)) return UNREAD;
  const value = said.value.filter(isFields).flatMap(({ id: name, tags: told, handlers }): Worker[] => {
    if (typeof name !== "string") return [];
    const tags = listIn(told).filter((tag) => typeof tag === "string");
    const isScheduled = Array.isArray(handlers) ? handlers.includes("scheduled") : null;
    return [{ name, marks: marksOf(name, tags), tags, isScheduled }];
  });
  // One that can't be read may be anybody's.
  return value.length === said.value.length ? { ok: true, value } : UNREAD;
}

/** Those of them that are a copy's, by the marks each carries. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
const markedAmong = (workers: readonly Worker[]): readonly Marks[] =>
  workers.flatMap(({ marks }) => (marks === null ? [] : [marks]));

/** How a Worker is set, as the account shows it: a secret by its name and never its value. */
export async function settingsOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  worker: string,
): Promise<Said<Fields>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${worker}/settings`);
  if (!said.ok) return said;
  return isFields(said.value) && Array.isArray(said.value["bindings"]) ? { ok: true, value: said.value } : UNREAD;
}

/** What a Worker is bound to. */
export async function bindingsOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  worker: string,
): Promise<Said<readonly Fields[]>> {
  const said = await settingsOf(permission, reach, account, worker);
  return said.ok ? { ok: true, value: bindingsIn(said.value) } : said;
}
export const bindingsIn = (settings: Fields): readonly Fields[] => listIn(settings["bindings"]).filter(isFields);

/** The names of the things that a Worker is bound to or told of. */
export const namesBound = (bindings: readonly Fields[]): readonly string[] => [
  ...plainIn(bindings).values(),
  ...bindings.map(({ bucket_name: store }) => store).filter((store) => typeof store === "string"),
];

/** What a Worker is told in plain text, by the names of its settings. */
export const plainIn = (bindings: readonly Fields[]): ReadonlyMap<string, string> =>
  new Map(
    bindings.flatMap(({ type, name, text }): [string, string][] =>
      type === "plain_text" && typeof name === "string" && typeof text === "string" ? [[name, text]] : [],
    ),
  );

// ---- one copy ----

const known = <T>(value: T): Known<T> => ({ known: true, value });
const unknown = (why: "silent" | "older" | "untold"): Known<never> => ({ known: false, why });

/** The plan that a copy's work was begun with, and how far that work is, as both stand in the account. */
export async function begunWith(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  copy: string,
): Promise<{ readonly plan: Known<Plan>; readonly state: State } | Failed> {
  const said = await bindingsOf(permission, reach, account, nameOf(copy, "installing"));
  if (!said.ok) return said.why === "permission" ? said : { plan: unknown("silent"), state: NOTHING_DONE };
  const told = plainIn(said.value);
  return { plan: planIn(told, account, copy), state: readState(told) };
}

/** The address a copy is reached at, or `null`. Every program is told the copy's address before it is opened, so for
 *  one whose work isn't finished Cloudflare is asked whether its own address for it is open. */
async function addressOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  copy: string,
  isFinished: boolean,
): Promise<string | null | Failed> {
  const told = await bindingsOf(permission, reach, account, copy);
  if (!told.ok) return told.why === "permission" ? told : null;
  const said = plainIn(told.value).get("ADDRESS") ?? "";
  const address = URL.parse(said);
  if (address?.protocol !== "https:" || address.origin !== said) return null;
  if (isFinished || !address.hostname.endsWith(".workers.dev")) return said;
  const open = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${copy}/subdomain`);
  if (!open.ok) return open.why === "permission" ? open : null;
  return isFields(open.value) && open.value["enabled"] === true ? said : null;
}

/** Reads what a copy of an account is, or answers that the permission has ended. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export async function copyOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  name: string,
  workers: readonly Marks[],
): Promise<Copy | Failed> {
  const main = workers.find(({ part }) => part === "main");
  const isAtWork = workers.some(({ part }) => part === "installing");
  const finished = !isAtWork && main !== undefined && main.finished !== null;
  const work = isAtWork ? await begunWith(permission, reach, account, name) : null;
  if (work !== null && "ok" in work) return work;
  const begun = work !== null ? work.plan : finished ? null : unknown("older");
  const address = main === undefined ? null : await addressOf(permission, reach, account, name, finished);
  if (address !== null && typeof address !== "string") return address;
  const members = workers.flatMap(({ part }): MemberName[] => (part === "main" || part === "installing" ? [] : [part]));
  return {
    ...{ name, finished, begun, address, members },
    version: main === undefined || main.release === null ? unknown("older") : known(main.release),
    claimed: unknown("untold"),
    ...(await shownBy(reach, address)),
  };
}

// ---- what a copy shows to anybody ----

/** Where a copy answers its team's page as data, in every release alike (`publicDataPath` of `slice/public-read`, and
 *  the format of that page). */
export const TEAM_PAGE = "/?as=data";
const FORMAT: PageHead["format"] = "civicsmith-public/1";

/** Asks a copy for its team's page as a stranger would, with no credential of any kind. */
// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
export async function shownBy(reach: InstallerReach, address: string | null): Promise<Pick<Copy, "team" | "owesTeam">> {
  const page = address === null ? null : await pageOf(reach, `${address}${TEAM_PAGE}`);
  if (page === null) return { team: unknown("silent"), owesTeam: unknown("silent") };
  const { format, identity } = page;
  const team = format === FORMAT && isFields(identity) ? identity["team"] : undefined;
  // A copy that nobody has claimed records none yet, and whether this one was claimed it tells to nobody.
  if (team === "team_unrecorded") return { team: known(null), owesTeam: unknown("untold") };
  if (team === "team_untold") return { team: unknown("untold"), owesTeam: unknown("untold") };
  if (!isFields(team) || typeof team["slug"] !== "string")
    return { team: unknown("older"), owesTeam: unknown("older") };
  return { team: known(textIn(team["displayName"])), owesTeam: known(false) };
}

/** The page of JSON at an address, or `null` where none came in time. */
async function pageOf(reach: InstallerReach, address: string): Promise<Fields | null> {
  const answer = await askOutside(reach, address);
  const page = answer?.status === 200 ? jsonIn(answer.text) : null;
  return isFields(page) ? page : null;
}

// ---- everything ----

/** What of a release the page is told: its version, and its images, of which some are offered. */
export type ReleaseHeld = { readonly version: string; readonly images: readonly ReleasedImage[] };

/** Takes the release that this installer holds and where Cloudflare says that the request came from, and answers what
 *  the permission shows. */
// canon:j1cn7z — An account that already holds a Civicsmith is a supported install situation
export async function look(
  permission: Permission,
  reach: InstallerReach,
  release: ReleaseHeld,
  from: unknown,
): Promise<Told<Looked>> {
  const all = await accounts(permission, reach);
  if (!all.ok) return refusalOf(all, null, false);
  const seen: Looked["accounts"][number][] = [];
  for (const account of all.value) {
    const there = await workersIn(permission, reach, account.id);
    if (!there.ok && there.why !== "refused") return refusalOf(there, null, false);
    if (!there.ok) {
      seen.push({ account, copies: null });
      continue;
    }
    const marked = markedAmong(there.value);
    const copies: Copy[] = [];
    for (const name of new Set(marked.map(({ copy }) => copy))) {
      const workers = marked.filter(({ copy }) => copy === name);
      const copy = await copyOf(permission, reach, account.id, name, workers);
      if ("ok" in copy) return refusalOf(copy, null, false);
      copies.push(copy);
    }
    seen.push({ account, copies });
  }
  return { ok: true, value: { accounts: seen, release: release.version, offers: offersOf(release.images, from) } };
}
