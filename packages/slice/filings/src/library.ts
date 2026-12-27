// The library: the team's templates and the starter ones read alike, which version is offered for what, and the label
// (the contract's head, "the label"). It judges and writes nothing. Whoever needs any of this of a template asks here,
// so that a starter one and a team's are told apart in this file and in `starters.ts` alone.
import { localDay } from "@civicsmith/found-civil-time";
import { needsLawyerReview } from "@civicsmith/found-jurisdictions";
import { instantAt, parseId } from "@civicsmith/kernel-grammar";
import type { ActionKind } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { TEMPLATE_ID } from "./declare.ts";
import {
  type ReviewHeld,
  reviewsHeld,
  said,
  type TemplateHeld,
  type TemplateNamed,
  type TemplateVersionHeld,
  templateHeld,
  templatesHeld,
  templateVersionsHeld,
  versionsHeld,
} from "./held.ts";
import { versionState } from "./stands.ts";
import { type Starter, startersIn, zoneIn } from "./starters.ts";
import type { State } from "./state.ts";
import { asJson, titleKey } from "./values.ts";

/** One version, whoever's: how it is named, its words, `null` once expunged, and whether it is offered. */
export type Version = {
  readonly named: TemplateNamed;
  readonly words: string | null;
  readonly offered: boolean;
  /** The row of a team's; a starter one is all its template says. */
  readonly held: TemplateVersionHeld | null;
};
export type Template = Pick<TemplateHeld, "kind" | "use" | "purpose" | "profiles"> & {
  readonly template: string;
  /** `null` once the act that gave it is expunged. */
  readonly title: string | null;
  /** The first first; there is always one. */
  readonly versions: readonly Version[];
} & ({ readonly held: TemplateHeld; readonly starter: null } | { readonly held: null; readonly starter: Starter });

/** What a template is asked for: words to send for a kind and a purpose, or a briefing, for one kind or for any. */
export type For =
  | { readonly use: "send"; readonly kind: ActionKind; readonly purpose: C.TextPurpose["for"] }
  | { readonly use: "brief"; readonly kind: ActionKind | null };

/** Where a template stands in the list, part by part: by its kind, then its title, those without one last, then its
 *  name. */
export const placeOf = ({ kind, title, template }: Template): readonly string[] => [
  kind,
  title === null ? "1" : "0",
  titleKey(title ?? ""),
  template,
];
export function comesAfter(one: readonly string[], other: readonly string[]): boolean {
  const at = one.findIndex((part, i) => part !== other[i]);
  return at >= 0 && (one[at] ?? "") > (other[at] ?? "");
}

/** The library as it stands while one call reads it: made anew in each call, and once more in a transaction. The rows are
 *  read at each asking, the profiles once. */
export class Library {
  readonly state: State;
  private readonly starters: ReadonlyMap<string, Starter>;
  private readonly zone: string | null;
  constructor(state: State) {
    this.state = state;
    const { view } = state.given.profiles();
    this.starters = startersIn(view);
    this.zone = zoneIn(state.given.jurisdiction().view);
  }

  private ofTeam(held: TemplateHeld): Template {
    const { template, kind, use, purpose, profiles, act } = held;
    const versions = templateVersionsHeld(this.state, template).map((one): Version => {
      const words = said(this.state, one.act, "words")?.words ?? null;
      const stands = versionState({ inUse: one.inUse, held: words !== null });
      // canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
      const offered = held.state === "in_use" && stands === "in_use";
      return { named: { template, version: one.version, digest: null }, words, offered, held: one };
    });
    const title = said(this.state, act, "title")?.words ?? null;
    return { template, kind, use, purpose, profiles, title, versions, held, starter: null };
  }
  private static ofProfile(starter: Starter): Template {
    const { template, version, digest, kind, use, purpose, profiles, title, words } = starter;
    const versions = [{ named: { template, version, digest }, words, offered: true, held: null }];
    return { template, kind, use, purpose, profiles, title, versions, held: null, starter };
  }
  /** A template by a team's id, or by the name a profile gives a starter one, letter for letter. */
  one(template: string): Template | null {
    const id = parseId(TEMPLATE_ID, template);
    if (id.ok) {
      const held = templateHeld(this.state, id.value);
      return held === null ? null : this.ofTeam(held);
    }
    const starter = this.starters.get(template);
    return starter === undefined ? null : Library.ofProfile(starter);
  }
  /** Every template, by kind and title; one whose title is gone stands last of its kind. */
  all(): readonly Template[] {
    const all = [
      ...templatesHeld(this.state).map((held) => this.ofTeam(held)),
      ...[...this.starters.values()].map(Library.ofProfile),
    ];
    return all
      .map((one) => ({ one, place: placeOf(one) }))
      .sort((a, b) => (comesAfter(a.place, b.place) ? 1 : -1))
      .map(({ one }) => one);
  }
  /** One version, by its template's name and its number. */
  version(template: string, version: number): { readonly of: Template; readonly version: Version } | null {
    const of = this.one(template);
    const found = of?.versions.find((one) => one.named.version === version);
    return of === null || found === undefined ? null : { of, version: found };
  }
  /** The version a text or a template keeps the name of, or `null` where its profile holds that one no longer. */
  named({ template, version, digest }: TemplateNamed) {
    const found = this.version(template, version);
    return found?.version.named.digest === digest ? found : null;
  }

  /** Why a version is not offered now for what is asked, or `null` where it is. */
  // canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  refusedFor(of: Template, version: Version, asked: For): C.TemplateRetired | C.TemplateNotOffered | null {
    if (of.held?.state === "retired") return "template_retired";
    const fits =
      of.use === asked.use &&
      (asked.kind === null || of.kind === asked.kind) &&
      (asked.use === "brief" || of.purpose === asked.purpose);
    return fits && version.offered ? null : "template_not_offered";
  }
  /** The templates offered for what is asked, in the library's order, each with its versions offered, the latest first. */
  offeredFor(asked: For): readonly { readonly of: Template; readonly versions: readonly Version[] }[] {
    return this.all().flatMap((of) => {
      const versions = of.versions.filter((one) => this.refusedFor(of, one, asked) === null).reverse();
      return versions.length === 0 ? [] : [{ of, versions }];
    });
  }

  /** The reviews members recorded of one version. */
  reviewsOf({ named }: Version): readonly ReviewHeld[] {
    return reviewsHeld(this.state, named.template).filter(
      (one) => one.version === named.version && one.digest === named.digest,
    );
  }
  /** Whether a version carries the label. One that began with a starter one is put, with every review of it, in the shape
   *  a profile states a template in, so that one judge answers of all the reviews together. */
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  labeled(of: Template, version: Version): boolean {
    if (version.held !== null && !version.held.starterBorn) return false;
    const recorded = this.reviewsOf(version).map((one) => ({
      ...{ kind: one.asLawyer ? "lawyer" : "member", version: one.version, whole: one.whole, outcome: one.found },
      at: this.dayOf(one.at),
    }));
    const reviews = [...(of.starter?.reviews ?? []), ...recorded];
    return needsLawyerReview(asJson({ version: version.named.version, reviews }));
  }
  /** A day in the team's zone, as a profile's reviews state theirs. Where the zone can't be told no day is stated, by
   *  which no review takes the label off, and a concern puts it back. */
  private dayOf(at: string): string | null {
    if (this.zone === null) return null;
    const day = localDay(instantAt(Date.parse(at), "second"), this.zone);
    if (typeof day !== "string") throw new TypeError(`filings: the day of a review was refused (${day.refused})`);
    return day;
  }
  /** How a version that words were taken from stands now, for a text of it. */
  since(named: TemplateNamed): Pick<NonNullable<C.OutgoingShown["template"]>, "since" | "needsReview"> {
    const found = this.named(named);
    if (found === null) return { since: "later_version", needsReview: true };
    const { of, version } = found;
    const needsReview = this.labeled(of, version);
    if (of.held?.state === "retired") return { since: "retired", needsReview };
    const later = of.versions.some((one) => one.offered && one.named.version > named.version);
    return { since: later ? "later_version" : "current", needsReview };
  }

  /** Whether what a version is made from is, at whatever remove, a starter's. */
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  starterBorn(from: TemplateVersionHeld["from"]): boolean {
    if (from === null) return false;
    if ("text" in from)
      return versionsHeld(this.state, from.text).some((one) => one.version <= from.version && one.starterBorn);
    if (from.digest !== null) return true;
    return this.version(from.template, from.version)?.version.held?.starterBorn === true;
  }
  /** The template in use, of a kind, that has a title, `null` for none. */
  titled(kind: string, title: string): Template | null {
    return (
      this.all().find(
        (one) =>
          one.kind === kind &&
          one.held?.state !== "retired" &&
          one.title !== null &&
          titleKey(one.title) === titleKey(title),
      ) ?? null
    );
  }
}
