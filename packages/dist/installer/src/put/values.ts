// What an installation puts in the settings that differ from one copy to another.
import type { InstalledValue, ProgramBinding, ProgramSettings } from "@civicsmith/dist-bundler";
import { bindingsIn, plainIn } from "../account.ts";
import { addressNameOf, imagesOf } from "../check/there.ts";
import type { Failed, Said } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { isFields, jsonIn } from "../read.ts";
import { type Stop, stop } from "../work/ends.ts";
import type { Work } from "../work/work.ts";

/** What is put in each setting. One that isn't here stays as the program holds it, and is left out where it holds none. */
export type Values = Partial<Readonly<Record<InstalledValue, string>>>;

const isValue = (one: ProgramBinding): one is ProgramBinding & { readonly is: "value" } => one.is === "value";

/** What a program of the copy's holds in a setting, `null` where it holds none. */
async function heldIn(work: Work, program: ProgramSettings, value: InstalledValue): Promise<Said<string | null>> {
  const said = await work.settingsOf(program.program);
  if (!said.ok) return said;
  const name = program.bindings.filter(isValue).find((one) => one.value === value)?.name;
  if (said.value === null || name === undefined) return { ok: true, value: null };
  return { ok: true, value: plainIn(bindingsIn(said.value)).get(name) ?? null };
}

const PLATFORM = ".workers.dev";
/** Whether an address or a host is one that Cloudflare gives by the account's name, and not one of the team's own. */
export const isOfPlatform = (address: string): boolean => address.endsWith(PLATFORM);

/** The addresses that the programs are told of: a host of the team's own where the copy has one, else the one that the
 *  account's name in addresses gives, before it is opened. */
export async function addressesOf(
  work: Work,
): Promise<{ readonly ok: true; readonly main: string; readonly keyholder: string } | Stop | Failed> {
  const { permission, reach, plan } = work;
  const name = await addressNameOf({ permission, reach, account: plan.account });
  if (!name.ok) return name;
  if (name.value === null) return stop("account_unready");
  const { main } = work.release.programs;
  const held = await Promise.all([
    heldIn(work, main.settings, "address"),
    heldIn(work, main.settings, "keyholder_address"),
  ]);
  const chosen: string[] = [];
  for (const [at, program] of (["main", "keyholder"] as const).entries()) {
    const said = held[at];
    if (said?.ok === false) return said;
    const own = said?.value ?? null;
    const given = `https://${nameOf(plan.name, program)}.${name.value}${PLATFORM}`;
    chosen.push(own === null || isOfPlatform(own) ? given : own);
  }
  const [address = "", keyholder = ""] = chosen;
  return { ok: true, main: address, keyholder };
}

/** The AI providers' programs whose images are there, each with its version. */
const programsMade = ({ release, state }: Work): Readonly<Record<string, string>> =>
  Object.fromEntries(
    imagesOf(release).flatMap((image) =>
      image.from === "made_in_account" && image.version !== null && Object.hasOwn(state.images, image.name)
        ? [[image.name, image.version]]
        : [],
    ),
  );

const isMade = ({ state }: Work): boolean => ["done", "already"].includes(state.done["gateways"] ?? "");

/** Works out every setting that this work fills. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:dcadhk — Every later upload of the main program restates the store's place and generation the held program carries, and never invents one
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export async function valuesFor(work: Work): Promise<{ readonly ok: true; readonly value: Values } | Stop | Failed> {
  const { plan, release } = work;
  const addresses = await addressesOf(work);
  if (!("main" in addresses)) return addresses;
  const { main, keyholder } = release.programs;
  const hosts = await heldIn(work, main.settings, "own_hosts");
  const had = await heldIn(work, keyholder.settings, "installed_programs");
  if (!hosts.ok) return hosts;
  if (!had.ok) return had;
  const others = (hosts.value ?? "").split(",").map((host) => host.trim());
  const own = [...others.filter((host) => host !== "" && !isOfPlatform(host)), new URL(addresses.keyholder).host];
  const programs = programsMade(work);
  const gateway = nameOf(plan.name, "ai");
  // The place and the profiles are a new copy's alone: once there is a main program, they stay as it holds them.
  const isNew = plan.do === "install" && !work.has("main");
  return {
    ok: true,
    value: {
      ...{ version: release.version, short_name: plan.name },
      ...{ address: addresses.main, keyholder_address: addresses.keyholder, own_hosts: [...new Set(own)].join(",") },
      ...(isNew && plan.place !== null && "near" in plan.place ? { store_location: plan.place.near } : {}),
      ...(isNew && !plan.forCopy ? { profiles: JSON.stringify(plan.profiles) } : {}),
      ...(isMade(work) ? { ai_gateway: gateway, search_gateway: nameOf(plan.name, "search") } : {}),
      // Where the keyholder keeps the keys that a team pastes: the account and its gateway, and never a key.
      ...(isMade(work) ? { key_store: JSON.stringify({ account: plan.account, gateway }) } : {}),
      ...(Object.keys(programs).length > 0 || had.value !== null
        ? { installed_programs: JSON.stringify(programs) }
        : {}),
    },
  };
}

/** The AI providers' programs that a copy has, by what its keyholder was told; none where it isn't there. */
export async function programsHeld(work: Work): Promise<Said<readonly string[]>> {
  const said = await heldIn(work, work.release.programs.keyholder.settings, "installed_programs");
  if (!said.ok) return said;
  const held = jsonIn(said.value ?? "");
  return { ok: true, value: isFields(held) ? Object.keys(held) : [] };
}
