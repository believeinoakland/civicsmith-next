import re
def sub(f,a,b,n=1):
    s=open(f).read(); assert s.count(a)==n,(f,a,s.count(a)); open(f,'w').write(s.replace(a,b))
c='contract.ts'
sub(c,"  proceedingKinds as proceedingKindsImpl,\n","  proceedingKinds as proceedingKindsImpl,\n  responseStatuses as responseStatusesImpl,\n")
sub(c,"// ---- the rules and the kinds of proceeding the places give ----","// ---- the rules, the kinds of proceeding and the response statuses the places give ----")
sub(c,"""> = proceedingKindsImpl;
""","""> = proceedingKindsImpl;

/** Where the places chosen give a response status: the law it stands in, as the profile cites it; the kind of action it is
 *  an answer to, by its key for programs and by what the profile calls it, which a screen shows (labels that profiles word
 *  differently are joined by `; `), or `null` where the profile says none; and what that rests on, for each place that
 *  gives it so. */
export type StatusGiven = {
  readonly citation: string;
  readonly appliesTo: { readonly kind: string; readonly label: string } | null;
  readonly bases: readonly PlaceBasis[];
};

/** A status that an office may report of what is asked of it, such as that a recommendation has been implemented, as the
 *  places chosen list it: its key (`status`), as `substrate/obligations`' `declare_obligation` takes it in `reported`, for
 *  programs; what it says, in the profile's words (`label`); and where the places give it, in the order chosen. The words
 *  are what an office reported, and never Civicsmith's own judgment of it.
 *
 *  Where the places word one key differently, it stands once, `differs` is `true`, and `meanings` tells each wording with
 *  where it is given, none taken as the status's own. That act takes such a key, and which wording was meant couldn't be
 *  told afterward: so a screen says that the places differ on it, by what each says, and doesn't offer it. Another law, or
 *  another kind of action, under the same words is no difference: `givenBy` tells each. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export type ResponseStatus =
  | {
      readonly status: string;
      readonly differs: false;
      readonly label: string;
      readonly givenBy: readonly StatusGiven[];
    }
  | {
      readonly status: string;
      readonly differs: true;
      readonly meanings: readonly { readonly label: string; readonly givenBy: readonly StatusGiven[] }[];
    };

/** Takes nothing, and answers the names of the places chosen that this release holds, and the response statuses they list,
 *  in the order the places were chosen: so a team that chose no place is told from one whose places list none. That
 *  somebody looked is kept nowhere. Admitted to a member's session. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const responseStatuses: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly statuses: readonly ResponseStatus[] },
  never,
  "look"
> = responseStatusesImpl;
""")
p='src/place-lists.ts'
sub(p,"// What the places chosen give a member to choose from: their deadline rules, and their kinds of proceeding.","// What the places chosen give a member to choose from: their deadline rules, their kinds of proceeding, and the statuses an\n// office may report.")
sub(p,"""readonly forum_kind: ForumKind };
""","""readonly forum_kind: ForumKind };
type Status = Based & {
  readonly status: string;
  readonly label: string;
  readonly citation: string;
  readonly applies_to?: string;
};
""")
open(p,'a').write("""
/** The response statuses of the places combined, one to a key. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function statusesOf({ view }: Combined): readonly C.ResponseStatus[] {
  const vocabulary = view.vocabulary as { readonly response_statuses?: readonly Status[] } | undefined;
  const actions = (view.action_kinds ?? []) as unknown as readonly ActionKind[];
  const givenBy = ({ citation, applies_to, bases }: Status): C.StatusGiven => {
    const action = actions.find(({ kind }) => kind === applies_to);
    return {
      citation,
      appliesTo: action === undefined ? null : { kind: action.kind, label: action.label },
      bases: basesOf(bases),
    };
  };
  const byStatus = Map.groupBy(vocabulary?.response_statuses ?? [], ({ status }) => status);
  return [...byStatus].map(([status, given]) => {
    const meanings = [...Map.groupBy(given, ({ label }) => label)].map(([label, alike]) => ({
      label,
      givenBy: alike.map(givenBy),
    }));
    const [one] = meanings;
    return one !== undefined && meanings.length === 1
      ? { status, differs: false, ...one }
      : { status, differs: true, meanings };
  });
}
""")
s='src/setup.ts'
sub(s,"import { kindsOf, rulesOf } from","import { kindsOf, rulesOf, statusesOf } from")
sub(s,"  proceedingKinds,\n  setCourt","  proceedingKinds,\n  responseStatuses,\n  setCourt")
sub(s,"""kinds: given === null ? [] : kindsOf(given) } };
        },
        null,
        null,
      ),
""","""kinds: given === null ? [] : kindsOf(given) } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        responseStatuses,
        async () => {
          const { places, given } = chosenPlaces(recordedChoice(store) ?? []);
          return { ok: true, value: { places, statuses: given === null ? [] : statusesOf(given) } };
        },
        null,
        null,
      ),
""")
o='src/setup-ops.ts'
sub(o,"""looks("proceeding_kinds", SESSION);
""","""looks("proceeding_kinds", SESSION);
export const responseStatuses: typeof C.responseStatuses = looks("response_statuses", SESSION);
""")
sub(o,"""// chosen give (whom to turn to, deadline rules, kinds of proceeding), the team's languages, and whether members are told
// what a court can reach.""","""// chosen give (whom to turn to, deadline rules, kinds of proceeding, response statuses), the team's languages, and whether
// members are told what a court can reach.""")
d='test/declaration.test.ts'
sub(d,"  recordTeam,\n  setCourt","  recordTeam,\n  responseStatuses,\n  setCourt")
sub(d,"    describeOp(proceedingKinds),\n","    describeOp(proceedingKinds),\n    describeOp(responseStatuses),\n")
sub('CLAUDE.md',"their deadline rules (`deadlineRules`) and kinds of proceeding (`proceedingKinds`) for a member to choose among","their deadline rules (`deadlineRules`), kinds of proceeding (`proceedingKinds`) and the statuses an office may report (`responseStatuses`) for a member to choose among")
t='test/place-lists.test.ts'
sub(t,"over a combination of a held profile and an altered copy of it: no\n// two profiles held today differ on a rule or on a kind of proceeding.","over a combination of a held profile and an altered copy of it: no\n// two profiles held today differ on a rule, a kind of proceeding or a response status.")
sub(t,"import { kindsOf, rulesOf } from","import { kindsOf, rulesOf, statusesOf } from")
sub(t,"readonly proceeding_kinds: Entry[] };","readonly proceeding_kinds: Entry[] } & {\n  readonly vocabulary: { readonly response_statuses: Entry[] };\n};")
open(t,'a').write("""
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a response status that the places word differently is said to be differed on, and one given under another law alone is not", () => {
  const { given } = withAltered(({ vocabulary: { response_statuses } }) => {
    entry(response_statuses, "status", "implemented").label = "Done";
    entry(response_statuses, "status", "declined").citation = "Test Stat. § 9.99";
  });
  const statuses = statusesOf(given);
  const [held, altered] = given.view.profiles.map((profile) => [{ profile, basis: "TEST" }]);
  const by = (citation: string, bases: unknown) => ({ citation, appliesTo: null, bases });
  assert.deepEqual(
    statuses.filter(({ status }) => status === "implemented" || status === "declined"),
    [
      {
        status: "implemented",
        differs: true,
        meanings: [
          { label: "Implemented", givenBy: [by("Test Stat. § 3.40", held)] },
          { label: "Done", givenBy: [by("Test Stat. § 3.40", altered)] },
        ],
      },
      {
        status: "declined",
        differs: false,
        label: "Will not be implemented",
        givenBy: [by("Test Stat. § 3.41", held), by("Test Stat. § 9.99", altered)],
      },
    ],
  );
});
""")
