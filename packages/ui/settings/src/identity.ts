// Who the team is: its kinds, its focus and why it exists, who may see that, and what its public page says of it.

import { codeWord } from "@civicsmith/edge-words";
import type { OWN_KIND_MAX, TeamDescription, TeamKind } from "@civicsmith/kernel-instance";
import type { TeamAccount } from "@civicsmith/slice-public-read";
import {
  act,
  empty,
  facts,
  field,
  form,
  type Given,
  heading,
  layout,
  list,
  look,
  type Phrase,
  type Reading,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, line, orNull } from "./parts.ts";

type Reads = { readonly said: Answer<"teamDescription">; readonly page: Answer<"readTeamPage"> };
/** Who is to see it, as chosen on this visit. */
type Memory = { readonly seenBy: TeamDescription["seenBy"] | null };
type Identity = ScreenView<Reads, Memory>;

const KINDS: Readonly<Record<TeamKind, Phrase>> = {
  professional: "screen.identity.professional",
  issue_specific: "screen.identity.issue-specific",
  community: "screen.identity.community",
  catch_all: "screen.identity.catch-all",
};
/** The most characters of a kind the team describes itself. */
const OWN_KIND: typeof OWN_KIND_MAX = 120;
/** The box that a team ticks to describe a kind of its own. */
const ELSE = "else";

const linesOf = (typed: string): readonly string[] =>
  typed
    .split("\n")
    .map((one) => one.trim())
    .filter((one) => one !== "");

/** What is said, as facts, of which only those there are: the kinds, in words; and the rest in the team's own. */
const read = (
  kinds: readonly View[],
  { focus, purpose, seenBy }: Pick<TeamDescription, "focus" | "purpose"> & Partial<Pick<TeamDescription, "seenBy">>,
): View =>
  facts([
    ...(kinds.length === 0 ? [] : [["screen.identity.kinds", line(...kinds)] as const]),
    ...(focus.length === 0 ? [] : [["screen.identity.focus", list(focus.map(written))] as const]),
    ...(purpose === null ? [] : [["screen.identity.purpose-of", written(purpose)] as const]),
    ...(seenBy === undefined ? [] : [["screen.identity.seen-by", said(codeWord("instance", seenBy))] as const]),
  ]);
const kindsOf = ({ kinds, ownKind }: Pick<TeamDescription, "kinds" | "ownKind">): readonly View[] => [
  ...kinds.map((one) => said(codeWord("instance", one))),
  ...(ownKind === null ? [] : [written(ownKind)]),
];

/** What an administrator gave, as `setTeamDescription` takes it. */
function given({ typed, ticked }: Given): Omit<TeamDescription, "seenBy"> {
  const kinds = ticked("kinds");
  return {
    kinds: (Object.keys(KINDS) as TeamKind[]).filter((one) => kinds.includes(one)),
    ownKind: kinds.includes(ELSE) ? orNull(typed("own-kind")) : null,
    focus: [...new Set(linesOf(typed("focus")))],
    purpose: orNull(typed("purpose")),
  };
}

// canon:xdg7jf — The team says who it is and why
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
function saying({ memory, remember }: Identity, held: TeamDescription | null): View {
  const seenBy = memory.seenBy ?? held?.seenBy ?? null;
  return form(
    field({
      name: "kinds",
      label: "screen.identity.kinds-ask",
      takes: {
        any: [
          ...Object.entries(KINDS).map(([value, words]) => ({ value, words: said(words) })),
          { value: ELSE, words: said("screen.identity.something-else") },
        ],
      },
      choices: "plain",
      held: held === null ? [] : [...held.kinds, ...(held.ownKind === null ? [] : [ELSE])],
    }),
    field({
      name: "own-kind",
      label: "screen.identity.own-kind",
      help: "screen.identity.own-kind-help",
      takes: "line",
      most: OWN_KIND,
      ownWords: true,
      ...(held?.ownKind != null && { starts: held.ownKind }),
    }),
    field({
      name: "focus",
      label: "screen.identity.focus",
      help: "screen.identity.focus-help",
      takes: "lines",
      ownWords: true,
      starts: held?.focus.join("\n") ?? "",
    }),
    field({
      name: "purpose",
      label: "screen.identity.purpose-ask",
      takes: "lines",
      ownWords: true,
      starts: held?.purpose ?? "",
    }),
    field({
      name: "seen-by",
      label: "screen.identity.seen-by",
      takes: {
        one: [
          { value: "members", words: said("screen.identity.members-only") },
          { value: "public", words: said("screen.identity.public-too") },
        ],
      },
      choices: "plain",
      atOnce: {
        stands: seenBy ?? "",
        choose: (value) => remember({ seenBy: value === "public" ? "public" : "members" }),
      },
    }),
    seenBy === "public" ? layout("note", said("screen.identity.warning")) : null,
    act(OPS.setTeamDescription, {
      label: "screen.identity.save",
      tone: "primary",
      args: (from) => {
        const says = given(from);
        if (from.ticked("kinds").includes(ELSE) && says.ownKind === null)
          return { missing: "screen.identity.own-kind-needed" };
        // Nothing said is nothing for anybody to see.
        if (says.kinds.length === 0 && says.ownKind === null && says.focus.length === 0 && says.purpose === null)
          return { description: null };
        // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
        if (seenBy === null) return { missing: "screen.identity.seen-by-needed" };
        return { description: { ...says, seenBy, warned: seenBy === "public" } };
      },
    }),
  );
}

const some = <T>(all: readonly T[]): readonly [T, ...T[]] | null =>
  all[0] === undefined ? null : [all[0], ...all.slice(1)];
type PublicKind = NonNullable<TeamAccount["kinds"]>[number];
/** The kinds of team as the public page has them. */
const PUBLIC_KINDS: Readonly<Record<TeamKind, PublicKind>> = {
  professional: "professional",
  issue_specific: "issue_specific",
  community: "neighborhood_or_community",
  catch_all: "catch_all",
};
/** What the public page would say of what the team wrote. */
const forPublic = ({ kinds, ownKind, focus, purpose }: TeamDescription): TeamAccount => ({
  kinds: some([...kinds.map((one) => PUBLIC_KINDS[one]), ...(ownKind === null ? [] : [{ inItsWords: ownKind }])]),
  focus: some(focus),
  why: purpose,
});
const isSame = (one: TeamAccount, other: TeamAccount | null): boolean =>
  JSON.stringify([one.kinds, one.focus, one.why]) === JSON.stringify([other?.kinds, other?.focus, other?.why]);

/** What a member who can't change it reads: what was said, and who sees it, by what the public page says and not by what
 *  was chosen, since the page changes by an act of its own. */
// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const forMember = (page: Reading<Reads["page"]>, held: TeamDescription | null): View =>
  together(
    held === null ? empty("screen.identity.none") : null,
    page.is !== "read" && held !== null ? read(kindsOf(held), { focus: held.focus, purpose: held.purpose }) : null,
    state(page, ({ account }) => {
      const isThere = held !== null && account !== null && isSame(forPublic(held), account);
      return together(
        held === null
          ? null
          : read(kindsOf(held), { focus: held.focus, purpose: held.purpose, seenBy: isThere ? "public" : "members" }),
        account === null || isThere ? null : section("screen.identity.public-now", accountSaid(account)),
      );
    }),
  );

const accountSaid = (account: TeamAccount): View =>
  read(
    (account.kinds ?? []).map((one) =>
      typeof one === "string" ? said(codeWord("public-read", one)) : written(one.inItsWords),
    ),
    { focus: account.focus ?? [], purpose: account.why },
  );

/** What the public page says now, and changing it to what is saved above, or to nothing. It changes by these acts alone:
 *  whatever is saved for the members stays as it is. */
// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
function publicly(page: Reading<Reads["page"]>, held: TeamDescription | null): View {
  return section(
    "screen.identity.public-page",
    state(page, ({ account }) => {
      const wanted = held?.seenBy === "public" ? forPublic(held) : null;
      const says = wanted !== null && (wanted.kinds ?? wanted.focus ?? wanted.why) !== null ? wanted : null;
      return together(
        account === null ? empty("screen.identity.public-none") : accountSaid(account),
        says === null
          ? account === null
            ? layout("note", said("screen.identity.public-how"))
            : layout("note", said(held === null ? "screen.identity.public-alone" : "screen.identity.public-still"))
          : isSame(says, account)
            ? null
            : layout("note", said("screen.identity.public-differs")),
        layout(
          "acts",
          says === null || isSame(says, account)
            ? null
            : act(OPS.showAccount, {
                key: "show",
                label: "screen.identity.public-show",
                args: () => ({ account: says, warned: true }),
              }),
          account === null
            ? null
            : act(OPS.showAccount, {
                key: "take-off",
                label: "screen.identity.public-take-off",
                warns: ["screen.identity.public-take-off-says"],
                args: () => ({ account: null, warned: true }),
              }),
        ),
      );
    }),
  );
}

// canon:testvy — Who your team is
// canon:n304vg — An administrator changes any of it at any time
export const identity: Screen<Reads, Memory> = {
  id: "identity",
  at: AT.identity,
  frame: "working",
  title: "screen.identity.title",
  place: "settings",
  memory: { seenBy: null },
  asks: () => ({ said: look(OPS.teamDescription, {}), page: look(OPS.readTeamPage, {}) }),
  draw: (view) =>
    together(
      heading("screen.identity.purpose", "screen.identity.title", said("screen.identity.says")),
      state(view.readings.said, ({ description }) =>
        view.me?.administrator === true
          ? together(saying(view, description), publicly(view.readings.page, description))
          : forMember(view.readings.page, description),
      ),
    ),
};
