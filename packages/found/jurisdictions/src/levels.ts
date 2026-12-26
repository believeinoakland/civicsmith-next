// The level of a body that a view names.
import type { BodyLevel, View } from "../contract.ts";
import { isObj, type Raw } from "./checks.ts";
import { bodyLevels } from "./lists.ts";

const plain = (name: string): string => name.trim().toLowerCase();

/** The one level at which the view's offices and its sources' issuers put the body of that name, else null. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function bodyLevel(view: View, name: string): BodyLevel | null {
  const said = (section: Raw, field: string): Raw[] =>
    (Array.isArray(section) ? section : [])
      .filter((e: Raw) => isObj(e) && typeof e[field] === "string" && plain(e[field]) === plain(name))
      .map((e: Raw) => e.level)
      .filter((level: Raw) => level !== undefined);
  const levels = new Set([...said(view.counterparties, "body"), ...said(view.standard_sources, "issuer")]);
  const [level] = levels;
  return levels.size === 1 ? (bodyLevels.find((one) => one === level) ?? null) : null;
}
