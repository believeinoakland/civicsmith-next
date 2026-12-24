// The team's page: who it is, what it has published, handing it material, how it works, and its members' way in.

import type { CasesPage, TeamPage } from "@civicsmith/slice-public-read";
import {
  act,
  called,
  changed,
  day,
  empty,
  facts,
  field,
  fold,
  form,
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
  said,
  type Screen,
  type ScreenView,
  screenAddress,
  section,
  state,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, CASES, type Computer, caseAddress, computerField, handleTyped, KEYS_FILE, signsOn } from "./parts.ts";

/** How many published cases stand here; the list of all has its own page. */
const NEWEST = 5;

type Reads = { readonly team: TeamPage; readonly cases: CasesPage };
type Memory = { readonly computer: Computer | null };
type Front = ScreenView<Reads, Memory>;

const KINDS = {
  professional: "screen.front.kind-professional",
  issue_specific: "screen.front.kind-issue",
  neighborhood_or_community: "screen.front.kind-community",
  catch_all: "screen.front.kind-any",
} as const;

/** Several of the team's own words, one beside another. */
const each = (all: readonly View[]): ViewPart => (all.length === 1 ? (all[0] ?? null) : list(all));

const notSetUp = together(
  paragraph(said("screen.front.no-team")),
  layout("acts", link(screenAddress(AT.setup), said("screen.front.set-up"), { as: "button" })),
);

function about({ identity, account }: TeamPage): View {
  const { team, domain, stake } = identity;
  return together(
    // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
    account?.why == null ? null : paragraph(written(account.why)),
    facts([
      ...(account?.focus == null
        ? []
        : [["screen.front.looks-into", each(account.focus.map((one) => written(one)))] as const]),
      ...(account?.kinds == null
        ? []
        : [
            [
              "screen.front.kind",
              each(account.kinds.map((one) => (typeof one === "string" ? said(KINDS[one]) : written(one.inItsWords)))),
            ] as const,
          ]),
      // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
      ...(stake === null
        ? []
        : [
            [
              "screen.front.stake",
              together(
                written(stake.says),
                layout("note", said("screen.front.since"), called(" "), day(stake.since.slice(0, 10))),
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
                layout(
                  "note",
                  said("screen.front.website-checked"),
                  called(" "),
                  day(domain.verifiedAt.slice(0, 10)),
                ),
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
  return fold(
    "keys",
    "screen.front.keys",
    together(
      paragraph(said("screen.front.keys-say")),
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
            layout("acts", link(KEYS_FILE, said("screen.front.keys-file"), { as: "button" })),
          ),
      owners?.current === true ? null : paragraph(said("screen.front.keys-old")),
    ),
  );
}

/** What stands of an edition beside its title: nothing where it simply stands. */
// canon:jz05sp — Change weighs as much as state
function standingOf({ standing }: CasesPage["cases"][number]): View | null {
  if (standing.deletedBy !== null) return changed("screen.front.case-deleted");
  if (standing.withdrawn) return changed("screen.front.case-withdrawn");
  return null;
}

const published = ({ readings }: Front): View =>
  section(
    "screen.front.published",
    state(
      readings.cases,
      ({ cases, next }) =>
        together(
          layout(
            "sheet",
            ...cases.map((one) =>
              row({
                key: one.case,
                mark: withIcon("case"),
                words: link(caseAddress(one.case), one.title === null ? gap("withheld") : written(one.title)),
                beneath: together(
                  said({ key: "screen.front.edition", values: { edition: one.newest } }),
                  day(one.publishedAt.slice(0, 10)),
                  standingOf(one),
                ),
              }),
            ),
          ),
          next === null ? null : layout("acts", link(CASES, said("screen.front.published-all"))),
        ),
      { none: ({ cases }) => cases.length === 0, empty: empty("screen.front.published-none") },
    ),
  );

const LEFT = { signed_out: "screen.front.signed-out", ended: "screen.front.ended" } as const;

function members({ me, memory, remember, device }: Front): View {
  if (me !== null)
    return layout(
      "panel",
      section(
        "screen.front.members",
        paragraph(said({ key: "screen.shell.signed-in-as", values: { member: me.member } })),
      ),
    );
  const computer = memory.computer ?? (device.own ? "own" : null);
  return layout(
    "panel",
    section(
      "screen.front.members",
      form(
        device.left === null ? null : layout("note", said(LEFT[device.left])),
        field({ name: "handle", label: "screen.entry.handle", takes: "line", autocomplete: "username" }),
        field({
          name: "password",
          label: "screen.shell.password",
          takes: "password",
          autocomplete: "current-password",
        }),
        computerField(computer, (chosen) => remember({ computer: chosen })),
        layout(
          "acts",
          act(OPS.signIn, {
            args: ({ typed }) => {
              const handle = handleTyped(typed("handle"));
              if (handle === "" || typed("password") === "") return { missing: "screen.front.both-needed" };
              if (computer === null) return { missing: "screen.entry.device-needed" };
              return { handle, password: typed("password"), computer };
            },
            signs: signsOn,
            tone: "primary",
          }),
          link(screenAddress(AT.forgot), said("screen.front.forgot")),
        ),
      ),
      { means: "screen.front.members-means" },
    ),
    layout("note", said("screen.front.invited")),
  );
}

const theTeam = (view: Front): View =>
  layout(
    "stack",
    heading("screen.front.purpose", "screen.front.about"),
    layout("stack", state(view.readings.team, about)),
    published(view),
    section(
      "screen.front.hand-over",
      together(
        paragraph(said("screen.front.hand-over-says")),
        layout(
          "acts",
          link(screenAddress(AT.doorbell), withIcon("add", said("screen.doorbell.title")), { as: "button" }),
        ),
      ),
    ),
    section(
      "screen.front.how",
      together(
        paragraph(said("screen.front.how-says")),
        layout("acts", link(screenAddress(AT.tour), withIcon("wizard", said("screen.front.how-go")), { as: "button" })),
      ),
    ),
    view.readings.team.is === "read" ? signingKeys(view.readings.team.value.keys) : null,
  );

// canon:cagrsg — Your team's page
export const front: Screen<Reads, Memory> = {
  id: "front",
  at: AT.front,
  frame: "public",
  title: "screen.front.title",
  memory: { computer: null },
  asks: () => ({
    team: look(OPS.readTeamPage, {}),
    cases: look(OPS.listCases, { project: null, after: null, limit: NEWEST }),
  }),
  draw: (view) => {
    const { team } = view.readings;
    if (team.is === "read" && team.value.identity.team === "team_unrecorded")
      return together(heading("screen.front.purpose", "screen.front.title"), notSetUp);
    return forWidth(
      layout("beside", theTeam(view), members(view)),
      // On a phone the two stand one under the other: a member's own device begins with their way in, any other with
      // the team.
      view.device.own || view.device.left !== null
        ? layout("stack", members(view), theTeam(view))
        : layout("stack", theTeam(view), members(view)),
    );
  },
};
