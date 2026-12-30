// Changing how a Worker is set, with its script as it is.

import type { InstallerReach } from "../../contract.ts";
import { bindingsIn, settingsOf } from "../account.ts";
import { at, type Permission, type Said } from "../cloudflare/call.ts";
import { listIn } from "../read.ts";
import type { Bound } from "./bindings.ts";

export type Changed = {
  /** The secrets it is given, each in place of the one of that name. */
  readonly secrets: Readonly<Record<string, string>>;
  /** The names of what is taken from it. */
  readonly without: readonly string[];
  /** The tags it has from now on, by those it has. */
  readonly tags: (there: readonly string[]) => readonly string[];
};

/** Gives a Worker secrets, takes bindings from it and tags it, all in one change; and reads it back. All else it is bound
 *  to is kept by its name alone. Answers the name of the first thing that is then otherwise, or `null`. */
// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
export async function setAnew(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  worker: string,
  { secrets, without, tags }: Changed,
): Promise<Said<string | null>> {
  const read = async () => {
    const said = await settingsOf(permission, reach, account, worker);
    if (!said.ok) return said;
    const names = bindingsIn(said.value).map(({ name }) => String(name));
    return { ok: true, names, tags: listIn(said.value["tags"]).filter((tag) => typeof tag === "string") } as const;
  };
  const there = await read();
  if (!there.ok) return there;
  const kept = there.names.filter((name) => !without.includes(name) && !Object.hasOwn(secrets, name));
  const bindings: readonly Bound[] = [
    ...kept.map((name) => ({ type: "inherit", name })),
    ...Object.entries(secrets).map(([name, text]) => ({ type: "secret_text", name, text })),
  ];
  const wanted = tags(there.tags);
  const body = new FormData();
  body.append("settings", new Blob([JSON.stringify({ bindings, tags: wanted })], { type: "application/json" }));
  const put = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${worker}/settings`, {
    ...{ method: "PATCH", body, again: true, secrets: Object.values(secrets) },
  });
  if (!put.ok) return put;
  const now = await read();
  if (!now.ok) return now;
  const names = bindings.map(({ name }) => name);
  const wrong = [...names, ...now.names].find((name) => !names.includes(name) || !now.names.includes(name));
  if (wrong !== undefined) return { ok: true, value: wrong };
  const isTagged = [...now.tags].sort().join() === [...wanted].sort().join();
  return { ok: true, value: isTagged ? null : "tags" };
}
