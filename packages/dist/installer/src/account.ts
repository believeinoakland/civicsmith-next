// What the accounts hold that the permission shows. It is read as it is asked, and kept nowhere.
import type { MemberName, ReleasedImage } from "@civicsmith/dist-bundler";
import type { PageHead } from "@civicsmith/slice-public-read";
import type { Account, Copy, InstallerReach, Known, Looked, Plan, Told } from "../contract.ts";
import { at, type Failed, type Permission, type Said } from "./cloudflare/call.ts";
import { refusalOf } from "./cloudflare/codes.ts";
import { type Marks, marksOf, nameOf, PLAN } from "./cloudflare/names.ts";
import { isAccountId, readPlan } from "./form.ts";
import { offersOf } from "./offers.ts";
import { type Fields, isFields, jsonIn, listIn, textIn } from "./read.ts";

// ---- the accounts, and the Workers of one ----

async function accounts(permission: Permission, reach: InstallerReach): Promise<Said<readonly Account[]>> {
  const said = await permission.list(reach, "/accounts");
  if (!said.ok) return said;
  const value = said.value
    .filter(isFields)
    .flatMap(({ id, name }) => (isAccountId(id) ? [{ id, name: textIn(name) ?? id }] : []));
  return { ok: true, value };
}

/** The Workers of an account that are a copy's, by the marks each carries, in the order Cloudflare gives them. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
export async function markedIn(
  permission: Permission,
  reach: InstallerReach,
  account: string,
): Promise<Said<readonly Marks[]>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/scripts`);
  if (!said.ok) return said;
  // No list is no account without Workers: nothing is known of what is there.
  if (!Array.isArray(said.value)) return { ok: false, why: "refused", status: null, code: null, said: null };
  const value = said.value.filter(isFields).flatMap(({ id, tags }) => {
    const marks = marksOf(
      textIn(id) ?? "",
      listIn(tags).filter((tag) => typeof tag === "string"),
    );
    return marks === null ? [] : [marks];
  });
  return { ok: true, value };
}

/** What a Worker is told in plain text, by the names of its settings. A secret's value is shown to nobody. */
export async function toldTo(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  worker: string,
): Promise<Said<ReadonlyMap<string, string>>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${worker}/settings`);
  if (!said.ok) return said;
  const bindings = listIn(isFields(said.value) ? said.value["bindings"] : null).filter(isFields);
  const plain = bindings.flatMap(({ type, name, text }): [string, string][] =>
    type === "plain_text" && typeof name === "string" && typeof text === "string" ? [[name, text]] : [],
  );
  return { ok: true, value: new Map(plain) };
}

// ---- one copy ----

const known = <T>(value: T): Known<T> => ({ known: true, value });
const unknown = (why: "silent" | "older" | "untold"): Known<never> => ({ known: false, why });

/** The plan that a copy's work was begun with, as it stands in the account. */
async function begunWith(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  copy: string,
): Promise<Known<Plan> | Failed> {
  const told = await toldTo(permission, reach, account, nameOf(copy, "installing"));
  if (!told.ok) return told.why === "permission" ? told : unknown("silent");
  const plan = readPlan(jsonIn(told.value.get(PLAN) ?? ""));
  return plan?.account === account && plan.name === copy ? known(plan) : unknown("older");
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
  const told = await toldTo(permission, reach, account, copy);
  if (!told.ok) return told.why === "permission" ? told : null;
  const said = told.value.get("ADDRESS") ?? "";
  const address = URL.parse(said);
  if (address?.protocol !== "https:" || address.origin !== said) return null;
  if (isFinished || !address.hostname.endsWith(".workers.dev")) return said;
  const open = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${copy}/subdomain`);
  if (!open.ok) return open.why === "permission" ? open : null;
  return isFields(open.value) && open.value["enabled"] === true ? said : null;
}

/** Reads what a copy of an account is, or answers that the permission has ended. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
async function copyOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  name: string,
  workers: readonly Marks[],
): Promise<Copy | Failed> {
  const main = workers.find(({ part }) => part === "main");
  const isAtWork = workers.some(({ part }) => part === "installing");
  const finished = !isAtWork && main !== undefined && main.finished !== null;
  const begun = isAtWork ? await begunWith(permission, reach, account, name) : finished ? null : unknown("older");
  if (begun !== null && "ok" in begun) return begun;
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
/** How long a copy has to answer, in milliseconds, and the most characters of its answer that are read. */
const ANSWER_WAITED = 8_000;
const ANSWER_MOST = 1_000_000;

/** Asks a copy for its team's page as a stranger would, with no credential of any kind. */
// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
async function shownBy(reach: InstallerReach, address: string | null): Promise<Pick<Copy, "team" | "owesTeam">> {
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
  const giving = new AbortController();
  const asked = async (): Promise<Fields | null> => {
    try {
      const request = new Request(address, { redirect: "manual", signal: giving.signal });
      const response = await reach.fetch(request);
      const page = response.ok ? jsonIn(await textWithin(response, ANSWER_MOST)) : null;
      return isFields(page) ? page : null;
    } catch {
      return null;
    }
  };
  const page = await Promise.race([asked(), reach.wait(ANSWER_WAITED).then(() => null)]);
  giving.abort();
  return page;
}

/** An answer's text, or none of it where it is longer than `most`. */
async function textWithin(response: Response, most: number): Promise<string> {
  let text = "";
  const decoder = new TextDecoder();
  for await (const piece of response.body ?? []) {
    text += decoder.decode(piece, { stream: true });
    if (text.length > most) return "";
  }
  return text + decoder.decode();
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
    const marked = await markedIn(permission, reach, account.id);
    if (!marked.ok && marked.why !== "refused") return refusalOf(marked, null, false);
    if (!marked.ok) {
      seen.push({ account, copies: null });
      continue;
    }
    const copies: Copy[] = [];
    for (const name of new Set(marked.value.map(({ copy }) => copy))) {
      const workers = marked.value.filter(({ copy }) => copy === name);
      const copy = await copyOf(permission, reach, account.id, name, workers);
      if ("ok" in copy) return refusalOf(copy, null, false);
      copies.push(copy);
    }
    seen.push({ account, copies });
  }
  return { ok: true, value: { accounts: seen, release: release.version, offers: offersOf(release.images, from) } };
}
