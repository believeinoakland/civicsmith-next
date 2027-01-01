// Whether another record is the same person: what members claimed, what may be, and claiming it. Records are linked by
// claims and never merged.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Line } from "@civicsmith/substrate-organisations";
import type { ClaimKind, ClaimsOn, IdentityClaim, IdentityCluster } from "@civicsmith/substrate-people";
import { apartOf } from "@civicsmith/ui-apart";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  type Given,
  grade,
  layout,
  type Missing,
  moment,
  type Phrase,
  press,
  type Reading,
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
  inLine,
  labelIn,
  labelSaid,
  type Names,
  note,
  passageNamed,
  removedSaid,
  spaceWord,
  wordFor,
} from "./parts.ts";
import { type ClaimsRead, type IdentityRead, type Part, unasked } from "./person-page.ts";
import { enteredFrom, sourceIn, whomIn } from "./person-stating.ts";

type BasisName = "identifiers" | "corroborated" | "name" | "memberWord";
/** What each basis is called where one is chosen, and the best grade it earns. */
// canon:ff5qgg — What earns an identity claim's grade
const BASES = {
  identifiers: ["screen.person.rests-identifiers", "A"],
  corroborated: ["screen.person.rests-corroborated", "B"],
  name: ["screen.person.rests-name", "C"],
  memberWord: ["screen.person.rests-word", "D"],
} as const satisfies Readonly<Record<BasisName, readonly [Phrase, string]>>;
const isBasis = (name: string): name is BasisName => Object.hasOwn(BASES, name);
const LETTERS = ["A", "B", "C", "D"] as const;
const KINDS = { same_as: true, not_same_as: true, unsure: true } as const satisfies Readonly<Record<ClaimKind, true>>;

/** The passages a claim rests on. */
export const passagesOf = ({ basis }: Pick<IdentityClaim, "basis">): readonly CitedPassage[] =>
  "corroborated" in basis
    ? [basis.corroborated.a, basis.corroborated.b]
    : "name" in basis
      ? [basis.name.a, basis.name.b]
      : [];

/** What is said beneath a passage that a claim cites for somebody's name: that the name isn't in it, or that this can't be
 *  told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const nameDoubt = (inText: boolean | null | undefined): ViewPart =>
  inText === false
    ? said("screen.person.name-not-found")
    : inText === true
      ? null
      : undetermined(said("screen.person.name-untold"));

/** The records besides this one that claims name, or that they join to it, as many as are told apart at once. */
export const othersIn = (claims: ClaimsOn | IdentityCluster, self: string): readonly string[] => {
  const all =
    "standing" in claims
      ? [...claims.standing, ...claims.withdrawn].flatMap(({ a, b }) => [a, b])
      : [...claims.claims.flatMap(({ a, b }) => [a, b]), ...("records" in claims ? claims.records : [])];
  return [...new Set(all)].filter((one) => one !== self).slice(0, CANDIDATES);
};
/** What tells one of them from another of that name, `null` where it isn't asked or is on its way. */
type Apart = (id: string) => ViewPart;
const apartIn = (claims: Reading<ClaimsRead | IdentityRead>, self: string): Apart => {
  if (claims.is !== "read") return () => null;
  const { given, beside = [] } = claims.value;
  const others = othersIn(given, self);
  // Each was asked two things, in the order of these.
  return (id) => {
    const at = others.indexOf(id);
    return at < 0 ? null : apartOf(beside.slice(at * 2, at * 2 + 2));
  };
};

/** One claim, with what the record says of what it rests on, and its withdrawal or the act that withdraws it. */
// canon:j4vmk8 — Where two records may be the same person, the member records a graded claim; records are never merged
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
function claimRow(names: Names, claim: IdentityClaim, self: string, apart: Apart = () => null): View {
  const { ground, inText, withdrawn } = claim;
  const because = said(codeWord(ground.bears ? "people.claim-because" : "people.claim-though", ground.found));
  // A claim between two other records names them both.
  const [first, second] = claim.a === self ? [claim.b, null] : claim.b === self ? [claim.a, null] : [claim.a, claim.b];
  return row({
    key: claim.id,
    mark:
      claim.grade.letter === null
        ? gradeOf(claim.grade)
        : grade({ scale: "subject", letter: claim.grade.letter, because, short: true }),
    words: [
      strong(entityNamed(names, first)),
      ...(second === null ? [] : [called(" / "), strong(entityNamed(names, second))]),
      dot,
      said(codeWord("people", claim.kind)),
      called(", "),
      because,
    ],
    beneath: [
      ...(second === null
        ? [apart(first)]
        : [first, second].map((one) => {
            const told = apart(one);
            return told === null ? null : together(labelSaid(names, one), called(": "), told);
          })),
      together(said({ key: "screen.person.claimed-by", values: { member: claim.by } }), gapless, moment(claim.at)),
      ...passagesOf(claim).map((passage, nth) =>
        inLine(passageNamed(names, passage), nameDoubt(nth === 0 ? inText?.a : inText?.b)),
      ),
      withdrawn === null
        ? act(OPS.withdrawIdentityClaim, {
            key: claim.id,
            args: ({ reason }) => ({ claim: claim.id, reason }),
            label: "screen.person.claim-withdraw",
            tone: "quiet",
          })
        : together(
            said({ key: "screen.person.withdrawn-by", values: { member: withdrawn.by } }),
            gapless,
            moment(withdrawn.at),
            called(": "),
            written(withdrawn.reason),
          ),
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

/** How many records that may be the same person are shown at once. */
export const CANDIDATES = 10;
/** What the two records have of one field: one line where both have the same, and a line for each where they differ. */
const compared = (name: string, here: string, there: string): readonly View[] => {
  const field = said(fieldWord(name));
  const has = (one: string): View => (one === "" ? said("screen.person.candidate-nothing") : called(one));
  return here === there
    ? [together(field, called(": "), has(here))]
    : [
        together(field, called(": "), said("screen.person.candidate-here"), gapless, has(here)),
        together(field, called(": "), said("screen.person.candidate-there"), gapless, has(there)),
      ];
};
/** The records that may be the same person, each explained field by field, with what members said already of the two. */
// canon:96be7r — A possible match is explained field by field, never with a probability
const candidates = ({ more, view: { memory, remember } }: Part): ViewPart =>
  more.candidates === undefined
    ? null
    : subsection(
        "screen.person.candidates",
        state(
          more.candidates,
          ({ given, names }) => [
            layout(
              "sheet",
              ...given.slice(0, CANDIDATES).map(({ person, fields, earns }) => {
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
                              comparing: true,
                              whom: {
                                ...memory.whom,
                                claim: { words: "", chosen: { id: person, label, kind: "person" } },
                              },
                            }),
                        }),
                  beneath: [
                    ...standingIn(more.claims)
                      .filter(({ a, b }) => a === person || b === person)
                      .map(({ kind, by }) =>
                        together(
                          said({ key: "screen.person.candidate-claimed", values: { member: by } }),
                          gapless,
                          said(codeWord("people", kind)),
                        ),
                      ),
                    ...fields.flatMap(({ field: name, here, there }) => compared(name, here, there)),
                    together(said("screen.person.candidate-earns"), gapless, gradeOf(earns)),
                  ],
                });
              }),
            ),
            given.length > CANDIDATES ? note("screen.person.candidates-more") : null,
          ],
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
  const { entity, view } = part;
  const { memory, remember, readings } = view;
  const key = `claim-${memory.made.claim}`;
  const other = memory.whom.claim.chosen;
  const basis = isBasis(memory.claimBasis) ? memory.claimBasis : null;
  const [own, theirs] = [atTimes(readings.ownLines), atTimes(readings.otherLines)];
  const shared =
    own?.is === "read" && theirs?.is === "read" ? sharedLines(own.value.given.items, theirs.value.given.items) : [];
  const bases = (Object.keys(BASES) as BasisName[]).filter(
    // An identifier can be what both hold only where this record holds one.
    (name) => name !== "identifiers" || entity.identifiers.length > 0,
  );
  const letters = basis === null ? [] : LETTERS.slice(LETTERS.indexOf(BASES[basis][1]));

  // By the basis, since each earns grades of its own.
  const gradeIn = `${key}-grade-${memory.claimBasis}`;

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
              ({ space, value }, nth): Choice => ({
                value: `${nth}`,
                words: together(spaceWord(space), called(` ${value}`)),
              }),
            ),
          },
          choices: "plain",
        });
      case "corroborated":
        if (other === null) return note("screen.person.shared-first");
        if (own?.is !== "read") return state(own ?? unasked, () => null);
        if (theirs?.is !== "read") return state(theirs ?? unasked, () => null);
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        return shared.length === 0
          ? note(
              own.value.given.next === null && theirs.value.given.next === null
                ? "screen.person.shared-none"
                : "screen.person.shared-none-cut",
            )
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
                      labelSaid(own.value.names, one.to.entity),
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

  const claim = form(
    note("screen.person.claim-says"),
    whomIn(view, "claim", "screen.person.claim-other", "screen.person.claim-other-help", entity.id),
    field({
      name: `${key}-kind`,
      label: "screen.person.claim-kind",
      takes: {
        one: Object.keys(KINDS).map((value) => ({
          value,
          words: said(codeWord("people", value as ClaimKind)),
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
          name: gradeIn,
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
          const letter = letters.length < 2 ? letters[0] : given.chosen(gradeIn);
          if (letter === undefined || letter === null || letter === "")
            return { missing: "screen.person.claim-grade-needed" };
          return { a: entity.id, b: other.id, kind, basis: rests.basis, grade: letter, note: words };
        },
        label: "screen.person.claim-act",
        tone: "primary",
        then: () => remember({ ...enteredFrom(memory, "claim", ["claim-a", "claim-b"], ["claim"]), claimBasis: "" }),
      }),
    ),
  );
  // Taken from the list above, a record is seen standing in the claim; from then on the claim stays open.
  return memory.comparing ? subsection("screen.person.claim", claim) : fold("claim", "screen.person.claim", claim);
}
const letterWord = (letter: string): WordKey | "screen.subject.no-name" =>
  wordFor("mark.grade", `${letter}.name`) ?? "screen.subject.no-name";

/** The claims on this record that stand, as far as they were read. */
const standingIn = (claims: Part["more"]["claims"]): readonly IdentityClaim[] =>
  claims?.is === "read" ? claims.value.given.standing : [];

/** "Same person?", for a person: the act takes two records of persons. */
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export function sameOn(part: Part): ViewPart {
  const { entity, more } = part;
  const { identity, claims } = more;
  if (identity === undefined || claims === undefined) return null;
  const cluster = identity.is === "read" ? identity.value.given : null;
  // Both tell of the same claims, so one letter is told of once.
  const [apart, joinedBy] = [apartIn(claims, entity.id), apartIn(identity, entity.id)];
  const went = [cluster, claims.is === "read" ? claims.value.given : null].flatMap((one) => one?.removed ?? []);
  return section(
    "screen.person.same",
    together(
      removedSaid(went, part.view.liking.language),
      cluster !== null && "undetermined" in cluster ? undetermined(said("screen.person.same-undetermined")) : null,
      state(claims, ({ given: { standing, withdrawn }, names }) =>
        together(
          standing.length === 0
            ? note("screen.person.same-none")
            : layout("sheet", ...standing.map((claim) => claimRow(names, claim, entity.id, apart))),
          withdrawn.length === 0
            ? null
            : fold(
                "withdrawn-claims",
                { key: "screen.person.withdrawn", values: { count: withdrawn.length } },
                layout("sheet", ...withdrawn.map((claim) => claimRow(names, claim, entity.id, apart))),
              ),
        ),
      ),
      state(identity, ({ given, names }) => {
        // What joins a record through another's claims is a claim between two others, and is told as that.
        const between = given.claims.filter(
          ({ a, b, withdrawn }) => withdrawn === null && a !== entity.id && b !== entity.id,
        );
        const named = new Set([entity.id, ...[...given.claims, ...standingIn(claims)].flatMap(({ a, b }) => [a, b])]);
        const through = "records" in given ? given.records.filter((one) => !named.has(one)) : [];
        return between.length + through.length === 0
          ? null
          : together(
              note("screen.person.same-through"),
              layout(
                "sheet",
                ...between.map((claim) => claimRow(names, claim, entity.id, joinedBy)),
                ...through.map((one) =>
                  row({
                    key: one,
                    mark: withIcon("subject"),
                    words: entityNamed(names, one),
                    beneath: [joinedBy(one)],
                  }),
                ),
              ),
            );
      }),
      candidates(part),
      claiming(part),
    ),
    { means: "screen.person.same-means" },
  );
}
