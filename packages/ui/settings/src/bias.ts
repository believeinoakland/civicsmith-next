// The bias the team, or a project, declares: the lens in force, and the ways to the sets it is made of, to reading an
// outside policy, and to the work made under an earlier lens. What the views share is in `bias-seen.ts`.

import { codeWord } from "@civicsmith/edge-words";
import type { LensInForce, LensStatement, StatementRef } from "@civicsmith/slice-bias";
import { askChosen, lookForWhom } from "@civicsmith/ui-apart";
import {
  type Ask,
  askAsked,
  called,
  each,
  empty,
  facts,
  heading,
  identifier,
  layout,
  link,
  list,
  loading,
  look,
  moment,
  NOTHING_ASKED,
  type Phrase,
  press,
  row,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tabs,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { askAbout } from "./about.ts";
import { earlier } from "./bias-debts.ts";
import { policy } from "./bias-policy.ts";
import {
  type BiasMemory,
  type BiasReads,
  type BiasView,
  isInside,
  isProject,
  kindSaid,
  lensAbout,
  MOST,
  mayWrite,
  PAGE,
  placeOf,
  setAbout,
  subjectApart,
  subjectNamed,
  VIEWS,
  worded,
  writtenAbout,
} from "./bias-seen.ts";
import { sets } from "./bias-sets.ts";
import { beginning } from "./bias-writing.ts";
import { type Answer, OPS, POLICY_KIND } from "./ops.ts";
import { AT, asked, line, memberNamed, pageAt, space, turning } from "./parts.ts";

// ---- the lens in force ----

const statementRow = (view: BiasView, one: LensStatement): View =>
  row({
    key: `${one.set}-${one.id}`,
    mark: withIcon("flagged"),
    words: [strong(kindSaid(one)), called(" · "), said("screen.bias.about"), space, subjectNamed(view, one.subject)],
    beneath: subjectApart(view, one.subject),
    says: worded(
      one.text,
      line(
        together(said("screen.bias.why"), space, written(one.justification)),
        said(one.level === "team" ? "screen.bias.teams" : "screen.bias.projects"),
        one.locked ? said("screen.bias.locked") : null,
      ),
    ),
  });

/** The words of a statement in force, `null` where it is in neither lens: the one shown, or the team's, which still has
 *  what a project's sets aside. */
const wordsIn = ({ readings }: BiasView, { statements }: LensInForce, { set, statement }: StatementRef) => {
  const team = asked(readings.teamLens);
  const teams = team.is === "read" && team.value.lens.inForce === true ? team.value.lens.statements : [];
  return [...statements, ...teams].find((one) => one.set === set && one.id === statement)?.text ?? null;
};
/** A statement named from elsewhere: by its words, or by the identifiers it has, with the way to its set. */
const statementNamed = (view: BiasView, lens: LensInForce, ref: StatementRef): View => {
  const words = wordsIn(view, lens, ref);
  if (words !== null) return written(words);
  if (view.address.subject !== null && asked(view.readings.teamLens).is === "waiting") return loading;
  return together(
    said("screen.bias.statement-elsewhere"),
    space,
    identifier(placeOf(ref)),
    space,
    openSet(view, ref.set, placeOf(ref)),
  );
};

/** What the lens says of itself aloud: what a project's statements do to the team's, and what the record doesn't hold. */
// canon:er92en — The reader is the backstop
const disclosed = (view: BiasView, lens: LensInForce): View | null => {
  const { overrides, interactions, newSubjects } = lens.disclosures;
  if (overrides.length + interactions.length + newSubjects.length === 0) return null;
  return section(
    "screen.bias.disclosed",
    layout(
      "sheet",
      ...overrides.map(({ by, of, does, outcome, justification, teamJustification }) =>
        row({
          key: `override-${by.set}-${by.statement}`,
          mark: withIcon("changed"),
          words: [strong(said(codeWord("bias", does))), called(": "), statementNamed(view, lens, of)],
          beneath: line(
            together(said("screen.bias.projects-why"), space, written(justification)),
            teamJustification === null
              ? null
              : together(said("screen.bias.teams-why"), space, written(teamJustification)),
          ),
          says: outcome === "violation" ? layout("small", said("screen.bias.locked-stands")) : null,
          end: tag(codeWord("bias", outcome), { as: outcome === "violation" ? "attention" : "plain" }),
        }),
      ),
      ...interactions.map(({ project, team, loosens, justification, teamJustification }) =>
        row({
          key: `meets-${project.set}-${project.statement}-${team.set}-${team.statement}`,
          mark: withIcon("connection"),
          words: [
            strong(said("screen.bias.same-subject")),
            space,
            statementNamed(view, lens, project),
            called(" · "),
            statementNamed(view, lens, team),
          ],
          beneath: line(
            together(said("screen.bias.projects-why"), space, written(justification)),
            together(said("screen.bias.teams-why"), space, written(teamJustification)),
          ),
          says: loosens ? layout("small", said("screen.bias.loosens-says")) : null,
          end: loosens ? tag("screen.bias.loosens", { as: "attention" }) : null,
        }),
      ),
      ...newSubjects.map(({ statement, subject }) =>
        row({
          key: `new-${statement.set}-${statement.statement}`,
          mark: withIcon("undetermined"),
          words: [strong(said("screen.bias.new-subject")), space, statementNamed(view, lens, statement)],
          beneath: together(said("screen.bias.new-subject-id"), space, identifier(subject)),
        }),
      ),
    ),
    { means: "screen.bias.disclosed-means" },
  );
};

/** The adoptions that put nothing in force, since what they pin was only offered. */
// canon:vm8mwb — An adoption that pins a proposed revision says so wherever the lens is read
const waiting = (view: BiasView, pins: LensInForce["pinsNotInForce"]): View | null =>
  pins.length === 0
    ? null
    : section(
        "screen.bias.not-in-force",
        together(
          layout(
            "sheet",
            ...pins.map(({ set, revision, level, standsAt, by, at }) =>
              row({
                key: `${set}-${level}`,
                mark: withIcon("clock"),
                words: together(
                  said({ key: "screen.bias.version", values: { number: revision } }),
                  called(" · "),
                  identifier(set),
                ),
                beneath: line(
                  together(said("screen.bias.adopted-by"), space, memberNamed(by), called(", "), moment(at)),
                  said(codeWord("bias", level)),
                ),
                end: together(tag(codeWord("bias", standsAt), { as: "plain" }), space, openSet(view, set)),
              }),
            ),
          ),
          layout("note", said("screen.bias.not-in-force-says")),
        ),
      );
/** The way to a set; not while one is being written, which would be lost by it. */
const openSet = ({ memory, remember }: BiasView, set: string, key = set): View | null =>
  memory.writing !== null
    ? null
    : press({
        key,
        label: "screen.bias.open",
        means: "screen.bias.open-means",
        tone: "quiet",
        does: () => remember({ view: "sets", set }),
      });

const inForce = (view: BiasView, { lens, next }: Answer<"readLens">): View => {
  const { memory, remember } = view;
  const inside = isInside(view);
  // canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
  if (lens.inForce === null)
    return together(
      undetermined(said("screen.bias.words-gone")),
      list(
        lens.unreadable.map(({ set, revision }) => [
          identifier(set),
          called(" · "),
          said({ key: "screen.bias.version", values: { number: revision } }),
        ]),
      ),
      waiting(view, lens.pinsNotInForce),
    );
  if (!lens.inForce && inside === "waiting") return loading;
  if (!lens.inForce && !inside) return together(empty("screen.bias.none-seen"), waiting(view, lens.pinsNotInForce));
  // canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
  if (!lens.inForce)
    return together(
      empty(view.address.subject === null ? "screen.bias.none-team" : "screen.bias.none-project"),
      layout("note", said("screen.bias.none-says")),
      mayWrite(view)
        ? layout(
            "acts",
            press({
              label: "screen.bias.write",
              means: "screen.bias.write-means",
              does: () =>
                remember({
                  view: "sets",
                  set: null,
                  ...(memory.writing === null && beginning(view, view.address.subject)),
                }),
            }),
            press({
              label: "screen.bias.draft-from-policy",
              means: "screen.bias.draft-from-policy-means",
              does: () => remember({ view: "policy" }),
            }),
          )
        : null,
      waiting(view, lens.pinsNotInForce),
    );
  return together(
    section(
      view.address.subject === null ? "screen.bias.in-force-team" : "screen.bias.in-force-project",
      together(
        layout("sheet", ...lens.statements.map((one) => statementRow(view, one))),
        turning("lens", memory.lensTurned, next, (lensTurned) => remember({ lensTurned })),
      ),
      { means: "screen.bias.in-force-means" },
    ),
    inside === false && lens.sets.every(({ level }) => level === "team")
      ? layout("note", said("screen.bias.none-seen"))
      : null,
    ...lens.sets.map((set) =>
      subsection(
        { key: "screen.bias.set-named", values: { title: set.title } },
        facts([
          [
            "screen.bias.adopted",
            together(
              said("screen.bias.by"),
              space,
              memberNamed(set.by),
              called(", "),
              moment(set.at),
              called(" · "),
              said(set.level === "team" ? "screen.bias.for-team" : "screen.bias.for-project"),
              called(": "),
              written(set.reason),
            ),
          ],
          // canon:x6e0ym — The manifest carries each adoption's statement of what it does not enforce
          [
            "screen.bias.does-not-enforce",
            set.doesNotEnforce === null ? said("screen.bias.does-not-enforce-unstated") : written(set.doesNotEnforce),
          ],
          ...(set.source === null ? [] : ([["screen.bias.drawn-from", sourceSaid(set.source)]] as const)),
        ]),
        openSet(view, set.set),
      ),
    ),
    // canon:sp591w — Manifest
    facts([["screen.bias.lens", line(identifier(lens.fingerprint), said("screen.bias.lens-says"))]]),
    disclosed(view, lens),
    waiting(view, lens.pinsNotInForce),
  );
};
const sourceSaid = (source: NonNullable<LensInForce["sets"][number]["source"]>): View =>
  line(
    written(source.name),
    source.address === null ? null : called(source.address),
    source.retrieved === null ? null : together(said("screen.bias.read-on"), space, called(source.retrieved)),
  );

// ---- the screen ----

const VIEW_WORDS = {
  lens: "screen.bias.view-lens",
  sets: "screen.bias.view-sets",
  policy: "screen.bias.view-policy",
  earlier: "screen.bias.view-earlier",
} as const satisfies Record<BiasMemory["view"], Phrase>;

const toTeam: View = link(screenAddress(AT.bias), withIcon("group", said("screen.bias.to-team")));
/** Whose lens this is, and the way to the team's from a project's. A project's own is reached from the project. */
const whose = ({ address: { subject }, readings: { project } }: BiasView): View =>
  subject === null
    ? layout("small", said("screen.bias.whose-team"))
    : together(
        layout(
          "small",
          said("screen.bias.whose-project"),
          space,
          state(asked(project), ({ name }) =>
            thing({ kind: "project", id: subject, name: called(name), card: [called(name)] }),
          ),
        ),
        layout("links", toTeam),
      );

const BEGIN: BiasMemory = {
  view: "lens",
  lensTurned: [],
  set: null,
  offered: false,
  setsTurned: [],
  teamSetsTurned: [],
  historyTurned: [],
  writing: null,
  begun: 0,
  policy: null,
  policyMissing: null,
  policyTurned: [],
  proposalsTurned: [],
  asideTurned: [],
  askedWork: NOTHING_ASKED,
  debtsTurned: [],
  settledTurned: [],
};

// canon:4710mj — Declared bias
export const bias: Screen<BiasReads, BiasMemory> = {
  id: "bias",
  at: AT.bias,
  frame: "working",
  title: "screen.bias.title",
  place: "settings",
  memory: BEGIN,
  asks: ({ subject: project }, memory, _me, _beside, now): { readonly [K in keyof BiasReads]: Ask<BiasReads[K]> } => {
    const { view, writing, set } = memory;
    const page = (after: string | null, limit = PAGE) => ({ after, limit });
    const seesSets = view === "sets" && writing === null;
    return {
      lens: each(look(OPS.readLens, { project, ...page(pageAt(memory.lensTurned), MOST) }), (all) =>
        // Elsewhere than on the lens itself only its names are read.
        askAbout(lensAbout(all), now).slice(0, view === "lens" ? undefined : 1),
      ),
      ...(project !== null &&
        isProject(project) && {
          project: look(OPS.projectStanding, { project }),
          // By it a project's statement names the team's it takes the place of.
          ...((view === "lens" || writing !== null) && {
            teamLens: look(OPS.readLens, { project: null, ...page(null, MOST) }),
          }),
        }),
      ...(seesSets &&
        set === null && {
          teamSets: look(OPS.biasSets, { project: null, ...page(pageAt(memory.teamSetsTurned)) }),
          ...(project !== null && {
            sets: look(OPS.biasSets, { project, ...page(pageAt(memory.setsTurned)) }),
          }),
        }),
      ...(seesSets &&
        set !== null && {
          set: each(look(OPS.readBiasSet, { set, revision: null }), (one) => askAbout(setAbout(one), now)),
          history: look(OPS.biasSetHistory, { set, ...page(pageAt(memory.historyTurned)) }),
        }),
      ...(seesSets &&
        set !== null &&
        memory.offered !== false && {
          offered: each(look(OPS.readBiasSet, { set, revision: memory.offered }), (one) =>
            askAbout(setAbout(one), now),
          ),
        }),
      ...(view === "sets" &&
        writing !== null && {
          ...(writing.set === null && { ownAccount: look(OPS.biasOpeningText, {}) }),
          ...(writtenAbout(writing).length > 0 && {
            apart: each(look(OPS.labelsOf, { ids: writtenAbout(writing).slice(0, MOST) }), () =>
              writtenAbout(writing).map((id) => askChosen(id, now)),
            ),
          }),
          ...(writing.edit?.looked != null && {
            found: lookForWhom(writing.edit.looked, null, now, PAGE),
          }),
          ...(writing.edit?.passagesFor != null && {
            passages: look(OPS.search, {
              ask: {
                query: writing.edit.passagesFor,
                within: { in: "whole", from: null },
                only: null,
                lanes: ["passages"],
                on: null,
                join: null,
              },
              after: null,
              limit: PAGE,
            }),
          }),
        }),
      ...(view === "policy" && {
        // One for the team names nothing, and is found by the name of its kind.
        askedWork: askAsked(
          project === null ? { kind: "bias", id: POLICY_KIND } : { kind: "project", id: project },
          memory.askedWork,
        ),
        proposals: look(OPS.openStatementProposals, { request: null, ...page(pageAt(memory.proposalsTurned)) }),
        proposalsAside: look(OPS.openStatementProposals, {
          request: null,
          aside: true,
          ...page(pageAt(memory.asideTurned)),
        }),
        ...(memory.policy !== null && {
          sentences: look(OPS.readPolicy, { text: memory.policy.text, ...page(pageAt(memory.policyTurned), MOST) }),
        }),
      }),
      ...(view === "earlier" && {
        debts: each(look(OPS.biasDebts, { project, open: true, ...page(pageAt(memory.debtsTurned)) }), ({ items }) =>
          projectsOf(items).map((one) => look(OPS.projectStanding, { project: one })),
        ),
        settled: each(
          look(OPS.biasDebts, { project, open: false, ...page(pageAt(memory.settledTurned)) }),
          ({ items }) => projectsOf(items).map((one) => look(OPS.projectStanding, { project: one })),
        ),
      }),
    };
  },
  draw: (view) => {
    const { address, memory, readings, remember } = view;
    if (address.subject !== null && !isProject(address.subject))
      return together(
        heading("screen.bias.purpose", "screen.bias.title"),
        empty("screen.bias.no-project"),
        layout("links", toTeam),
      );
    const shown = {
      lens: () => state(readings.lens, ({ given }) => inForce(view, given)),
      sets: () => sets(view),
      policy: () => policy(view),
      earlier: () => earlier(view),
    }[memory.view];
    return together(
      heading("screen.bias.purpose", "screen.bias.title", said("screen.bias.says")),
      whose(view),
      tabs({
        name: "view",
        label: "screen.bias.views",
        tabs: VIEWS.map((value) => ({ value, words: VIEW_WORDS[value] })),
        stands: memory.view,
        choose: (value) => {
          const chosen = VIEWS.find((one) => one === value);
          if (chosen !== undefined) remember({ view: chosen });
        },
        body: shown(),
      }),
    );
  },
};
const projectsOf = (items: Answer<"biasDebts">["items"]): readonly string[] => [
  ...new Set(items.flatMap(({ project }) => (project === null ? [] : [project]))),
];
