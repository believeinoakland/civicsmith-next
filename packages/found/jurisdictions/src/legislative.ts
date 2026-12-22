// How the bodies of a view's legislative systems are addressed, read from the view's `systems` and
// `identifier_schemes`. A view the merge made holds one answer for an origin; a view given by hand that holds two is
// answered with neither.
import type { IssuedScheme, LegislativeSystem, View } from "../contract.ts";
import { isObj, isStr, oneOf, type Raw } from "./checks.ts";
import { legislativeInterfaces } from "./lists.ts";

const clientRe = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Whether a value says how a legislative system's records are asked for, its basis aside. */
export const addressingOk = (v: unknown): boolean =>
  isObj(v) && oneOf(legislativeInterfaces, v.interface) && typeof v.client === "string" && clientRe.test(v.client);

/** An addressing as compared for sameness, its basis aside. */
export const addressingKey = (v: Raw): string => JSON.stringify([v?.interface ?? null, v?.client ?? null]);

const listOf = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter(isObj) : []);

export function legislativeSystems(view: View): readonly LegislativeSystem[] {
  const said = new Map<string, Raw | null>();
  for (const s of listOf(view?.systems)) {
    if (!isStr(s.origin) || !addressingOk(s.legislative)) continue;
    const before = said.get(s.origin);
    if (before === undefined) said.set(s.origin, s.legislative);
    else if (before && addressingKey(before) !== addressingKey(s.legislative)) said.set(s.origin, null);
  }
  const schemes = listOf(view?.identifier_schemes);
  const out: LegislativeSystem[] = [];
  for (const [origin, l] of said) {
    if (!l) continue;
    out.push({
      origin,
      interface: l.interface,
      client: l.client,
      schemes: schemes
        .filter((x) => isStr(x.scheme) && Array.isArray(x.systems) && x.systems.includes(origin))
        .map(
          (x): IssuedScheme => ({
            scheme: x.scheme,
            entityKinds: Array.isArray(x.entity_kinds) ? [...x.entity_kinds] : [],
            space: x.space,
            form: typeof x.form === "string" ? x.form : null,
          }),
        ),
    });
  }
  return out;
}
