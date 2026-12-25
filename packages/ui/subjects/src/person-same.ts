// Whether another record is the same person: what members claimed, what may be, and claiming it. Records are linked by
// claims and never merged.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { ClaimBasis, ClaimKind, IdentityClaim, Line } from "@civicsmith/substrate-organisations";
import {
  act,
  type Choice,
  called,
  day,
  field,
  fold,
  form,
  type Given,
  grade,
  layout,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  atTimes,
  dot,
  entityNamed,
  gapless,
  gradeOf,
  labelIn,
  type Names,
  note,
  passageNamed,
  wordFor,
} from "./parts.ts";
import type { Part } from "./person-page.ts";
import { enteredFrom, sourceIn, whomIn } from "./person-stating.ts";

type BasisName = "identifiers" | "corroborated" | "name" | "memberWord";
/** What each basis is called, and the best grade it earns. */
// canon:ff5qgg — What earns an identity claim's grade
const BASES = {
  identifiers: ["screen.person.basis-identifiers", "A"],
  corroborated: ["screen.person.basis-corroborated", "B"],
  name: ["screen.person.basis-name", "C"],
  memberWord: ["screen.person.basis-word", "D"],
} as const satisfies Readonly<Record<BasisName, readonly [Phrase, string]>>;
const isBasis = (name: string): name is BasisName => Object.hasOwn(BASES, name);
const LETTERS = ["A", "B", "C", "D"] as const;
const KINDS = { same_as: true, not_same_as: true, unsure: true } as const satisfies Readonly<Record<ClaimKind, true>>;

const basisNameOf = (basis: ClaimBasis): BasisName =>
  "identifiers" in basis
    ? "identifiers"
    : "corroborated" in basis
      ? "corroborated"
      : "name" in basis
        ? "name"
        : "memberWord";
/** The passages a claim rests on. */
export const passagesOf = ({ basis }: Pick<IdentityClaim, "basis">): readonly CitedPassage[] =>
  "corroborated" in basis
    ? [basis.corroborated.a, basis.corroborated.b]
    : "name" in basis
      ? [basis.name.a, basis.name.b]
      : [];

// canon:j4vmk8 — Where two records may be the same person, the member records a graded claim; records are never merged
function claimRow(names: Names, claim: IdentityClaim, self: string): View {
  const because = said(BASES[basisNameOf(claim.basis)][0]);
  return row({
    key: claim.id,
    mark:
      claim.grade.letter === null
        ? gradeOf(claim.grade)
        : grade({ scale: "subject", letter: claim.grade.letter, because, short: true }),
    words: [
      strong(entityNamed(names, claim.a === self ? claim.b : claim.a)),
      dot,
      said(codeWord("organisations", claim.kind)),
      called(", "),
      because,
    ],
    beneath: [
      together(
        said({ key: "screen.person.claimed-by", values: { member: claim.by } }),
        gapless,
        day(claim.at.slice(0, 10)),
      ),
      ...passagesOf(claim).map((passage) => passageNamed(names, passage)),
      act(OPS.withdrawIdentityClaim, {
        key: claim.id,
        args: ({ reason }) => ({ claim: claim.id, reason }),
        label: "screen.person.claim-withdraw",
        tone: "quiet",
      }),
    ],
    says: written(claim.note),
  });
}

/** The posts, licenses and memberships that both records hold with the same thing, each cited: a pair of lines. */
const sharedLines = (mine: readonly Line[], theirs: readonly Line[]): readonly (readonly [Line, Line])[] =>
  mine.flatMap((one) =>
    theirs
      .filter(
        (other) =>
          other.kind === one.kind &&
          other.to.entity === one.to.entity &&
          "passage" in one.basis &&
          "passage" in other.basis,
      )
      .map((other) => [one, other] as const),
  );

/** The records that may be the same person, each explained field by field. */
// canon:96be7r — A possible match is explained field by field, never with a probability
const candidates = ({ more, view: { memory, remember } }: Part): ViewPart =>
  more.candidates === undefined
    ? null
    : subsection(
        "screen.person.candidates",
        state(
          more.candidates,
          ({ given, names }) =>
            layout(
              "sheet",
              ...given.map(({ person, fields }) => {
                const label = labelIn(names, person);
                return row({
                  key: person,
                  mark: withIcon("subject"),
                  words: strong(entityNamed(names, person)),
                  end:
                    label === null
                      ? null
                      : press({
                          key: person,
                          label: "screen.person.candidate-take",
                          means: "screen.person.candidate-take-means",
                          does: () =>
                            remember({
                              whom: {
                                ...memory.whom,
                                claim: { words: "", chosen: { id: person, label, kind: "person" } },
                              },
                            }),
                        }),
                  beneath: fields.map(({ field: name, here, there }) =>
                    together(
                      said(fieldWord(name)),
                      called(": "),
                      here === there ? called(here) : together(called(here), called(" / "), called(there)),
                    ),
                  ),
                });
              }),
            ),
          { none: ({ given }) => given.length === 0, empty: note("screen.person.candidates-none") },
        ),
      );
const FIELDS: Readonly<Record<string, Phrase>> = {
  identifiers: "screen.person.field-identifiers",
  names: "screen.person.field-names",
  posts: "screen.person.field-posts",
  dates: "screen.person.field-dates",
};
const fieldWord = (name: string): Phrase => FIELDS[name] ?? FIELDS[`${name}s`] ?? "screen.person.field-other";

/** Claiming that another record is, or is not, this person. */
// canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
function claiming(part: Part): View {
  const { entity, more, view } = part;
  const { memory, remember, readings } = view;
  const key = `claim-${memory.made}`;
  const other = memory.whom.claim.chosen;
  const basis = isBasis(memory.claimBasis) ? memory.claimBasis : null;
  const lines = more.lines.is === "read" ? more.lines.value : null;
  const otherLines = atTimes(readings.otherLines);
  const theirs = otherLines?.is === "read" ? otherLines.value.given.items : [];
  const shared =
    lines === null
      ? []
      : sharedLines(
          lines.given.items.filter(
            (line) => line.withdrawn === null && "entity" in line.from && line.from.entity === entity.id,
          ),
          theirs,
        );
  const bases = (Object.keys(BASES) as BasisName[]).filter(
    // An identifier can be what both hold only where this record holds one.
    (name) => name !== "identifiers" || entity.identifiers.length > 0,
  );
  const letters = basis === null ? [] : LETTERS.slice(LETTERS.indexOf(BASES[basis][1]));

  const basisFrom = ({ chosen, ticked }: Given, words: string): { readonly basis: unknown } | Missing => {
    switch (basis) {
      case "identifiers": {
        const held = entity.identifiers[Number(chosen(`${key}-identifier`) ?? Number.NaN)];
        return held === undefined
          ? { missing: "screen.person.identifier-needed" }
          : { basis: { identifiers: { space: held.space, value: held.value } } };
      }
      case "corroborated": {
        const pair = shared.find(([one, two]) => `${one.id} ${two.id}` === chosen(`${key}-shared`));
        if (pair === undefined) return { missing: "screen.person.shared-needed" };
        const [one, two] = pair;
        return {
          basis: {
            corroborated: {
              a: "passage" in one.basis ? one.basis.passage : null,
              b: "passage" in two.basis ? two.basis.passage : null,
              fact: { a: one.id, b: two.id },
            },
          },
        };
      }
      case "name": {
        const [a, b] = [memory.source["claim-a"].chosen, memory.source["claim-b"].chosen];
        return a === null || b === null
          ? { missing: "screen.person.claim-sources-needed" }
          : { basis: { name: { a: a.passage, b: b.passage, directory: ticked(`${key}-directory`).length > 0 } } };
      }
      case "memberWord":
        return { basis: { memberWord: words } };
      default:
        return { missing: "screen.person.basis-needed" };
    }
  };

  const basisFields = (): ViewPart => {
    switch (basis) {
      case "identifiers":
        return field({
          name: `${key}-identifier`,
          label: "screen.person.identifier",
          help: "screen.person.identifier-help",
          takes: {
            one: entity.identifiers.map(
              ({ space, value }, nth): Choice => ({ value: `${nth}`, words: called(`${space} ${value}`) }),
            ),
          },
          choices: "plain",
        });
      case "corroborated":
        if (other === null) return note("screen.person.shared-first");
        if (otherLines?.is !== "read") return state(otherLines ?? { is: "waiting" }, () => null);
        return shared.length === 0
          ? note("screen.person.shared-none")
          : field({
              name: `${key}-shared`,
              label: "screen.person.shared",
              takes: {
                one: shared.map(
                  ([one, two]): Choice => ({
                    value: `${one.id} ${two.id}`,
                    words: together(
                      said(codeWord("organisations", one.kind)),
                      gapless,
                      called((lines === null ? null : labelIn(lines.names, one.to.entity)) ?? one.to.entity),
                    ),
                  }),
                ),
              },
              choices: "plain",
            });
      case "name":
        return [
          sourceIn(view, "claim-a", "screen.person.claim-source-a"),
          sourceIn(view, "claim-b", "screen.person.claim-source-b"),
          field({
            name: `${key}-directory`,
            label: "screen.person.directory",
            help: "screen.person.directory-help",
            takes: { any: [{ value: "yes", words: said("screen.person.directory-yes") }] },
            choices: "plain",
          }),
        ];
      default:
        return null;
    }
  };

  return fold(
    "claim",
    "screen.person.claim",
    form(
      note("screen.person.claim-says"),
      whomIn(view, "claim", "screen.person.claim-other", "screen.person.claim-other-help", entity.id),
      field({
        name: `${key}-kind`,
        label: "screen.person.claim-kind",
        takes: {
          one: Object.keys(KINDS).map((value) => ({
            value,
            words: said(codeWord("organisations", value as ClaimKind)),
          })),
        },
        choices: "plain",
      }),
      field({
        name: `${key}-basis`,
        label: "screen.person.claim-basis",
        help: "screen.person.claim-basis-help",
        takes: { one: bases.map((value): Choice => ({ value, words: said(BASES[value][0]) })) },
        choices: "plain",
        atOnce: { stands: memory.claimBasis, choose: (claimBasis) => remember({ claimBasis }) },
      }),
      basisFields(),
      letters.length < 2
        ? null
        : field({
            name: `${key}-grade`,
            label: "screen.person.claim-grade",
            help: "screen.person.claim-grade-help",
            takes: { one: letters.map((value): Choice => ({ value, words: said(letterWord(value)) })) },
            choices: "menu",
          }),
      field({ name: `${key}-note`, label: "screen.person.claim-why", takes: "lines", ownWords: true }),
      layout(
        "acts",
        act(OPS.claimIdentity, {
          reason: "own",
          args: (given) => {
            if (other === null) return { missing: "screen.person.claim-other-needed" };
            const kind = given.chosen(`${key}-kind`);
            if (kind === null || kind === "") return { missing: "screen.person.claim-kind-needed" };
            const words = given.typed(`${key}-note`).trim();
            if (words === "") return { missing: "screen.person.claim-why-needed" };
            const rests = basisFrom(given, words);
            if ("missing" in rests) return rests;
            const letter = letters.length < 2 ? letters[0] : given.chosen(`${key}-grade`);
            if (letter === undefined || letter === null || letter === "")
              return { missing: "screen.person.claim-grade-needed" };
            return { a: entity.id, b: other.id, kind, basis: rests.basis, grade: letter, note: words };
          },
          label: "screen.person.claim-act",
          tone: "primary",
          then: () => remember({ ...enteredFrom(memory, ["claim-a", "claim-b"], ["claim"]), claimBasis: "" }),
        }),
      ),
    ),
  );
}
const letterWord = (letter: string): WordKey | "screen.subject.no-name" =>
  wordFor("mark.grade", `${letter}.name`) ?? "screen.subject.no-name";

/** "Same person?", for a person: the act takes two records of persons. */
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export function sameOn(part: Part): ViewPart {
  const { entity, more } = part;
  if (more.identity === undefined) return null;
  return section(
    "screen.person.same",
    together(
      state(
        more.identity,
        ({ given, names }) => {
          const claims = given.claims.filter(({ withdrawn }) => withdrawn === null);
          const others = "records" in given ? given.records.filter((one) => one !== entity.id) : [];
          // A record joined through another's claims has no claim of its own here, and is named by itself.
          const through = others.filter(
            (one) => !claims.some(({ a, b }) => (a === one && b === entity.id) || (b === one && a === entity.id)),
          );
          return together(
            "undetermined" in given ? undetermined(said("screen.person.same-undetermined")) : null,
            claims.length === 0 ? null : layout("sheet", ...claims.map((claim) => claimRow(names, claim, entity.id))),
            through.length === 0
              ? null
              : together(
                  note("screen.person.same-through"),
                  layout(
                    "sheet",
                    ...through.map((one) =>
                      row({ key: one, mark: withIcon("subject"), words: entityNamed(names, one) }),
                    ),
                  ),
                ),
          );
        },
        { none: ({ given }) => given.claims.length === 0, empty: note("screen.person.same-none") },
      ),
      candidates(part),
      claiming(part),
    ),
    { means: "screen.person.same-means" },
  );
}
