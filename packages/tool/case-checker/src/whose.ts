// What each thing of a case is of: a finding, a calculation, or the case as a whole; and what is said of each.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseCalculation, CaseLeg } from "@civicsmith/slice-case-facts";
import type { CaseFileEntry } from "@civicsmith/slice-case-judging";
import type { Difference, Missing, SignedThing, Unconfirmed } from "../contract.ts";
import { documentsUndoing, namedBy } from "./rules.ts";

/** What stands against one thing: a finding, a calculation, or the case as a whole. */
export type Said = { readonly differs: Difference[]; readonly missing: Missing[]; readonly unconfirmed: Unconfirmed[] };
export const said = (): Said => ({ differs: [], missing: [], unconfirmed: [] });
export type One =
  { readonly differs: Difference } | { readonly missing: Missing } | { readonly unconfirmed: Unconfirmed };

export function put(to: Said, one: One): void {
  if ("differs" in one) to.differs.push(one.differs);
  else if ("missing" in one) to.missing.push(one.missing);
  else to.unconfirmed.push(one.unconfirmed);
}

const add = <K, V>(map: Map<K, Set<V>>, key: K, value: V): void => {
  const held = map.get(key);
  if (held === undefined) map.set(key, new Set([value]));
  else held.add(value);
};

/** Findings, and all that is reached from them by going on from each to those it leads to, to any depth. */
export function reachedFrom(starts: Iterable<string>, on: ReadonlyMap<string, readonly string[]>): ReadonlySet<string> {
  const reached = new Set(starts);
  for (const key of reached) for (const one of on.get(key) ?? []) reached.add(one);
  return reached;
}

/** Which findings, and which calculations, each thing of a case is of. */
export class Whose {
  readonly #entries: ReadonlySet<string>;
  readonly #ofMaterial = new Map<Sha256Hex, Set<string>>();
  readonly #ofCalculation = new Map<string, Set<string>>();
  readonly #calculationsOf = new Map<Sha256Hex, Set<string>>();

  readonly #ofRules = new Map<Sha256Hex, Set<string>>();
  readonly #determinations: CaseDocument["determinations"];

  constructor(document: CaseDocument) {
    const { chain, calculations, determinations, outcomes } = document;
    this.#determinations = determinations;
    for (const [place, { rules = [] }] of determinations.entries())
      for (const rule of rules) {
        const findings = this.determination(place);
        for (const key of findings) {
          for (const material of namedBy(rule)) add(this.#ofMaterial, material, key);
          if (!("none" in rule))
            for (const file of [rule.list.sha256, rule.by.place.sha256]) add(this.#ofRules, file, key);
        }
      }
    for (const one of outcomes)
      if (one.is === "undone")
        for (const key of this.determination(one.breach.determination))
          for (const material of documentsUndoing(one)) add(this.#ofMaterial, material, key);
    this.#entries = new Set(chain.map(({ key }) => key));
    const readFrom = new Map(
      calculations.map(({ calculation, inputs }) => [calculation, inputs.flatMap((input) => input.readFrom)]),
    );
    for (const { key, legs } of chain)
      for (const leg of legs) {
        const { target } = leg;
        if (target.kind === "calculation") add(this.#ofCalculation, target.calculation, key);
        for (const material of capturesOf(leg, readFrom)) add(this.#ofMaterial, material, key);
      }
    for (const one of calculations)
      for (const file of filesOf(one)) if (file !== null) add(this.#calculationsOf, file, one.calculation);
  }

  /** The findings of this case that a determination rests on: they carry what is stated of its rules. */
  determination(place: number): readonly string[] {
    return (this.#determinations[place]?.rests ?? []).flatMap((on) => (on.from === "this_case" ? [on.finding] : []));
  }
  /** The key of the finding at a place of the chain. */
  keyAt = (place: number): string | null => [...this.#entries][place] ?? null;
  finding = (key: string | null): readonly string[] => (key !== null && this.#entries.has(key) ? [key] : []);
  material = (sha: Sha256Hex | null): readonly string[] => (sha === null ? [] : [...(this.#ofMaterial.get(sha) ?? [])]);
  calculation = (id: string): readonly string[] => [...(this.#ofCalculation.get(id) ?? [])];
  calculationsOf = (file: Sha256Hex): readonly string[] => [...(this.#calculationsOf.get(file) ?? [])];

  signed(over: SignedThing): readonly string[] {
    if (over.signs === "case_document") return [];
    return over.signs === "finding" ? this.finding(over.finding) : this.material(over.material);
  }

  /** The findings a listed file is of, and the calculations made from it. */
  file(entry: CaseFileEntry | null): {
    readonly findings: readonly string[];
    readonly calculations: readonly string[];
  } {
    if (entry === null) return { findings: [], calculations: [] };
    if ("finding" in entry) return { findings: this.finding(entry.finding), calculations: [] };
    if ("material" in entry) return { findings: this.material(entry.material), calculations: [] };
    if (!("sha256" in entry)) return { findings: [], calculations: [] };
    if (entry.is === "rule_list" || entry.is === "place_profile")
      return { findings: [...(this.#ofRules.get(entry.sha256) ?? [])], calculations: [] };
    const calculations = this.calculationsOf(entry.sha256);
    return { findings: [...new Set(calculations.flatMap(this.calculation))], calculations };
  }
}

/** The digests of the files a calculation is made again from, `null` for one not carried. */
const filesOf = (one: CaseCalculation): readonly (Sha256Hex | null)[] => [
  ...one.inputs.map(({ sha256 }) => sha256),
  ...(one.recipe === null ? [one.workbook.copy] : one.settings.identifiers.map(({ sha256 }) => sha256)),
];

/** The documents and observations a leg rests on, whether the case lists them or not. */
function capturesOf(leg: CaseLeg, readFrom: ReadonlyMap<string, readonly Sha256Hex[]>): readonly Sha256Hex[] {
  if ("version" in leg)
    return [
      ...(leg.version === "undetermined" ? [] : [leg.version.capture]),
      ...leg.passages.map(({ capture }) => capture),
    ];
  if ("standard" in leg) return leg.standard.heldIn;
  if ("occurrence" in leg) return leg.occurrence.heldIn;
  if ("connection" in leg) return leg.connection.heldIn;
  return leg.target.kind === "calculation" ? (readFrom.get(leg.target.calculation) ?? []) : [];
}
