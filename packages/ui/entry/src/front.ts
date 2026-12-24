// The team's page: who it is, what it has published, handing it material, how it works, and its members' way in.

import { codeWord } from "@civicsmith/edge-words";
import type { CasePage, CasesPage, FindingOpening, FindingPage, TeamPage } from "@civicsmith/slice-public-read";
import {
  called,
  changed,
  dataAt,
  day,
  empty,
  facts,
  fold,
  forWidth,
  gap,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  paragraph,
  row,
  type Screen,
  type ScreenDesk,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  teamHead,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, CASES, type Computer, caseAddress, findingAddress, KEYS_FILE, logoOf, nameOf } from "./parts.ts";
import { signInForm } from "./sign-in.ts";

/** How many published cases stand here; the list of all has its own page. */
const NEWEST = 3;

/** The newest cases, as the list gives them. */
const LISTED = look(OPS.listCases, { project: null, after: null, limit: NEWEST });

type Reads = { readonly team: TeamPage; readonly cases: CasesPage };
type Memory = {
  readonly computer: Computer | null;
  /** What each case found, by the case: the first finding it relies on. */
  readonly claims: Readonly<Record<string, string>>;
};
type CaseFindings = Extract<CasePage["findings"], readonly unknown[]>;
type Front = ScreenView<Reads, Memory>;

/** Several of the team's own words, one beside another. */
const each = (all: readonly View[]): ViewPart => (all.length === 1 ? (all[0] ?? null) : list(all));

const notSetUp = together(
  paragraph(said("screen.front.no-team")),
  layout("acts", link(screenAddress(AT.setup), said("screen.front.set-up"), { as: "button" })),
);

/** The most characters of why a team exists that stand under its name; a longer text is told whole further down. */
const UNDER_THE_NAME = 320;

/** What the team says of itself in a line: why it exists, or what it looks into. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
function inALine({ account }: TeamPage): ViewPart {
  if (account?.why != null && account.why.length <= UNDER_THE_NAME) return called(account.why);
  return account?.focus == null
    ? null
    : together(said("screen.front.looks-into"), called(` ${account.focus.join(", ")}.`));
}

/** What else there is to know of the team, none of which has a place of its own on the page. */
function about({ identity, account }: TeamPage): View {
  const { team, domain } = identity;
  return together(
    account?.why == null || account.why.length <= UNDER_THE_NAME ? null : paragraph(written(account.why)),
    facts([
      ...(account?.focus == null
        ? []
        : [["screen.front.looks-into", each(account.focus.map((one) => called(one)))] as const]),
      ...(account?.kinds == null
        ? []
        : [
            [
              "screen.front.kind",
              each(
                account.kinds.map((one) =>
                  typeof one === "string" ? said(codeWord("public-read", one)) : called(one.inItsWords),
                ),
              ),
            ] as const,
          ]),
      // canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
      ...(domain === null
        ? []
        : [
            [
              "screen.front.website",
              together(
                identifier(domain.host),
                layout("note", said("screen.front.website-checked"), called(" "), day(domain.verifiedAt.slice(0, 10))),
              ),
            ] as const,
          ]),
      [
        "screen.front.short-name",
        // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
        typeof team === "string"
          ? undetermined(said("screen.front.name-untold"))
          : together(identifier(team.slug), layout("note", said("screen.front.short-name-means"))),
      ],
    ]),
  );
}

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
function signingKeys({ keys, owners }: TeamPage["keys"]): View {
  return section(
    "screen.front.keys",
    together(
      layout("note", said("screen.front.keys-say")),
      keys.length === 0
        ? empty("screen.front.keys-none")
        : together(
            list(
              keys.map(({ key, revoked }) =>
                together(
                  identifier(key),
                  revoked === true ? together(called(" · "), said("screen.front.key-revoked")) : null,
                  revoked === null ? together(called(" "), undetermined(said("screen.front.key-untold"))) : null,
                ),
              ),
            ),
            layout("acts", link(KEYS_FILE, said("screen.front.keys-file"))),
          ),
      owners?.current === true ? null : layout("note", said("screen.front.keys-old")),
    ),
  );
}

/** What a case is listed by: its title; that this is withheld; or, of an edition deleted, which has no title any more,
 *  its number. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
const listedAs = ({ case: id, title, standing }: CasesPage["cases"][number]): View =>
  title !== null ? called(title) : standing.deletedBy === null ? gap("withheld") : identifier(id);

/** What stands of an edition beside its title: nothing where it simply stands. */
// canon:jz05sp — Change weighs as much as state
function standingOf({ standing }: CasesPage["cases"][number]): View | null {
  if (standing.deletedBy !== null) return changed("screen.front.case-deleted");
  if (standing.withdrawn) return changed("screen.front.case-withdrawn");
  return null;
}

/** The first of the findings a case relies on, as its newest edition says it. */
const findingOf = ({ memory }: Front, id: string): ViewPart => {
  const claim = memory.claims[id];
  return claim === undefined ? null : called(claim);
};

/** Asks for the first finding each listed case relies on. The list doesn't say it, and it stands on two more pages: which
 *  question it answers on the case's, and its words on the finding's own. What can't be had is left out, and the case's
 *  link leads to it. */
function begins({ ask, remember }: ScreenDesk<Memory>): () => void {
  let left = false;
  let claims: Memory["claims"] = {};
  const learn = async ({ case: id, newest }: CasesPage["cases"][number]): Promise<void> => {
    const page = await ask(dataAt<CasePage>(caseAddress(id)));
    const all = page.is === "read" && Array.isArray(page.value.findings) ? (page.value.findings as CaseFindings) : [];
    const first = all.find((one) => "role" in one && one.role === "relied_on") as FindingOpening | undefined;
    if (typeof first?.question !== "string") return;
    const finding = await ask(dataAt<FindingPage>(findingAddress(first.question)));
    if (finding.is !== "read" || left) return;
    const here = finding.value.published.find(({ in: at }) => at.case === id && at.edition === newest);
    if (typeof here?.claim !== "string") return;
    claims = { ...claims, [id]: here.claim };
    remember({ claims });
  };
  void ask(LISTED).then((listed) => {
    if (listed.is === "read") for (const one of listed.value.cases) void learn(one);
  });
  return () => {
    left = true;
  };
}

const published = (view: Front): View =>
  section(
    "screen.front.published",
    state(
      view.readings.cases,
      ({ cases }) =>
        together(
          layout(
            "sheet",
            ...cases.map((one) =>
              row({
                key: one.case,
                mark: withIcon("case"),
                words: strong(link(caseAddress(one.case), listedAs(one))),
                beneath: [
                  together(
                    said({ key: "screen.front.edition", values: { edition: one.newest } }),
                    called(" · "),
                    day(one.publishedAt.slice(0, 10)),
                    called(" · "),
                    said("screen.front.signed"),
                  ),
                  standingOf(one),
                ],
                says: findingOf(view, one.case),
              }),
            ),
          ),
          layout("acts", link(CASES, said("screen.front.published-all"))),
        ),
      { none: ({ cases }) => cases.length === 0, empty: empty("screen.front.published-none") },
    ),
  );

/** How the last session here ended. */
const LEFT = {
  signed_out: ["accepted", "screen.front.signed-out", "screen.front.signed-out-says"],
  ended: ["clock", "screen.front.ended", "screen.front.ended-says"],
} as const;

function howItEnded(left: "signed_out" | "ended"): View {
  const [icon, is, says] = LEFT[left];
  return row({ mark: withIcon(icon), words: [strong(said(is)), called(" "), said(says)] });
}

function members({ me, memory, remember, device }: Front): View {
  return layout(
    "panel",
    section(
      "screen.front.members",
      me !== null
        ? paragraph(said({ key: "screen.shell.signed-in-as", values: { member: me.member } }))
        : together(
            device.left === null ? null : howItEnded(device.left),
            signInForm({ computer: memory.computer, own: device.own, choose: (computer) => remember({ computer }) }),
            layout("small", said("screen.front.invited")),
          ),
      { means: "screen.front.members-means" },
    ),
  );
}

const theTeam = (view: Front): View => {
  const { team } = view.readings;
  return layout(
    "stack",
    published(view),
    section(
      "screen.front.hand-over",
      together(
        layout("note", said("screen.front.hand-over-says")),
        layout("acts", link(screenAddress(AT.doorbell), withIcon("add", said("screen.doorbell.title")))),
      ),
    ),
    section(
      "screen.front.how",
      together(
        layout("note", said("screen.front.how-says")),
        layout("acts", link(screenAddress(AT.tour), withIcon("wizard", said("screen.front.how-go")))),
      ),
    ),
    team.is !== "read" ? null : stakeOf(team.value),
    team.is !== "read"
      ? null
      : fold("about", "screen.front.about", together(about(team.value), signingKeys(team.value.keys))),
  );
};

/** What the team has at stake, which is never folded away. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
const stakeOf = ({ identity: { stake } }: TeamPage): ViewPart =>
  stake === null
    ? null
    : section(
        "screen.front.stake",
        layout(
          "note",
          called(stake.says),
          called(" "),
          said("screen.front.since"),
          called(" "),
          day(stake.since.slice(0, 10)),
          called("."),
        ),
      );

/** On a phone the members' card stands last, so a link at the top leads to it. Without this line there is none. */
const toMembers = ({ me }: Front): View | null =>
  me === null ? layout("top", link("#field-handle", said("screen.front.sign-in"))) : null;

// canon:cagrsg — Your team's page
export const front: Screen<Reads, Memory> = {
  id: "front",
  at: AT.front,
  frame: "public",
  head: "own",
  title: "screen.front.title",
  memory: { computer: null, claims: {} },
  asks: () => ({ team: look(OPS.readTeamPage, {}), cases: LISTED }),
  begins,
  draw: (view) => {
    const { team } = view.readings;
    if (team.is === "read" && team.value.identity.team === "team_unrecorded")
      return together(heading("screen.front.purpose", "screen.front.title"), notSetUp);
    const name = team.is === "read" ? nameOf(team.value) : view.team;
    return together(
      forWidth(together(), together(toMembers(view))),
      name === null
        ? heading("screen.front.purpose", "screen.front.title")
        : teamHead(
            "screen.front.purpose",
            { name, logo: logoOf(team) },
            team.is === "read" ? inALine(team.value) : null,
          ),
      team.is === "read" ? null : state(team, () => null),
      layout("beside", theTeam(view), members(view)),
    );
  },
};
