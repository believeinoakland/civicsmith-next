// Brief counsel: the theories that a packet holds for a lawyer to weigh: writing them, each with the rules it rests on;
// those proposed, which enter a packet only as a member puts them there; and asking for some.

import {
  act,
  askedHere,
  called,
  explained,
  field,
  fold,
  layout,
  machineWork,
  paragraph,
  press,
  row,
  said,
  section,
  strong,
  subsection,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { choosingLaw } from "./choosing.ts";
import { inFile, matterNamed, normNamed } from "./counsel-named.ts";
import {
  type CounselView,
  type Draft,
  fieldIn,
  LAWS,
  type More,
  moreOf,
  NOTHING,
  PAGE,
  type Proposed,
  projectHere,
  type Theory,
} from "./counsel-seen.ts";
import { OPS } from "./ops.ts";
import {
  asDrafted,
  asked,
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  isUnread,
  joined,
  mayAct,
  maybe,
  note,
  small,
  space,
  valueOf,
} from "./parts.ts";

type Change = (some: Partial<Draft>) => void;

/** One theory of the packet: what it says, the remedy it would seek and the rules it rests on. */
// canon:svd9p8 — A packet never says "you have a claim", nor whether a protection applies
function writing(view: CounselView, draft: Draft, one: Theory, change: Change): View {
  const { memory, readings, remember } = view;
  const { key, says, remedy, norms, machine } = one;
  const known: More = { ...moreOf(maybe(readings.theories)), ...moreOf(maybe(readings.one)) };
  const mine = (some: Partial<Theory>): void =>
    change({ theories: draft.theories.map((other) => (other.key === key ? { ...other, ...some } : other)) });
  const body = layout(
    "stack",
    field({
      name: fieldIn(draft, `theory-${key}`),
      label: "screen.brief-counsel.theory",
      help: "screen.brief-counsel.theory-help",
      takes: "lines",
      most: 2_000,
      ownWords: true,
      starts: says.words,
    }),
    field({
      name: fieldIn(draft, `remedy-${key}`),
      label: "screen.brief-counsel.theory-remedy",
      help: "screen.brief-counsel.theory-remedy-help",
      takes: "lines",
      most: 2_000,
      ownWords: true,
      starts: remedy.words,
    }),
    strong(said("screen.brief-counsel.under")),
    norms.length === 0
      ? small(said("screen.brief-counsel.theory-no-rules"))
      : layout(
          "sheet",
          ...norms.map(({ id, name }) =>
            row({
              key: `${key}-${id}`,
              // A name that wasn't read yet as the version before was taken up is its id.
              words: name === id ? normNamed(known, id) : called(name),
              end: press({
                key: `rule-off-${key}-${id}`,
                label: "screen.brief-counsel.leave-out",
                means: "screen.brief-counsel.leave-out-means",
                tone: "quiet",
                does: () => mine({ norms: norms.filter((norm) => norm.id !== id) }),
              }),
            }),
          ),
        ),
    choosingLaw({
      name: `${LAWS}-${key}`,
      label: "screen.brief-counsel.rule-look",
      looking: memory.looking,
      look: (looking) => remember({ looking }),
      found: maybe(readings.laws),
      liking: view.liking,
      choose: (law) => {
        if (!norms.some(({ id }) => id === law.id)) mine({ norms: [...norms, law] });
        remember({ looking: null });
      },
    }),
    layout(
      "acts",
      press({
        key: `theory-off-${key}`,
        label: "screen.brief-counsel.theory-off",
        means: "screen.brief-counsel.leave-out-means",
        tone: "quiet",
        does: () => change({ theories: draft.theories.filter((other) => other.key !== key) }),
      }),
    ),
  );
  return machine ? machineWork(said("screen.action.proposed-machine"), body) : layout("box", asDrafted(says, body));
}

/** One proposed theory, shown whole, to be put in the packet or set aside. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function proposal(view: CounselView, draft: Draft, change: Change, more: More, one: Proposed): View {
  const { proposal: given, by, machine, at } = one;
  const id = String(one.id);
  const isIn = draft.theories.some((theory) => theory.proposal === id);
  const { norm } = inFile(more);
  const { me, readings } = view;
  const body = together(
    paragraph(written(given.says)),
    given.remedy === null ? null : paragraph(said("screen.brief-counsel.remedy"), space, written(given.remedy)),
    given.norms.length === 0
      ? null
      : small(said("screen.brief-counsel.under"), space, joined(given.norms.map((rule) => normNamed(more, rule)))),
    given.about.length === 0
      ? null
      : small(
          said("screen.brief-counsel.proposed-about"),
          space,
          joined(
            given.about.map((matter) =>
              "determination" in matter
                ? matterNamed(more, { is: "determination", id: matter.determination })
                : matterNamed(more, { is: "question", id: matter.question }),
            ),
          ),
        ),
    paragraph(small(said("screen.brief-counsel.proposed-why"), space, explained(given.why))),
    small(said(isIn ? "screen.brief-counsel.proposed-in" : "screen.brief-counsel.proposed-not-yet")),
    isIn
      ? null
      : layout(
          "acts",
          press({
            key: `take-${id}`,
            label: "screen.brief-counsel.proposed-take",
            means: "screen.brief-counsel.proposed-take-means",
            does: () =>
              change({
                next: draft.next + 1,
                theories: [
                  ...draft.theories,
                  {
                    ...{ key: draft.next, proposal: id, machine, says: { words: given.says, drafted: null } },
                    remedy: given.remedy === null ? NOTHING : { words: given.remedy, drafted: null },
                    norms: given.norms.map((rule) => ({ id: rule, name: norm(rule) })),
                  },
                ],
              }),
          }),
        ),
    isIn || me?.active !== true || !me.capabilities.includes("contribute")
      ? null
      : fold(
          `aside-${id}`,
          "screen.action.set-aside",
          layout(
            "stack",
            field({
              name: `aside-${id}`,
              label: "screen.action.set-aside-why",
              help: "screen.action.blank-none",
              takes: "lines",
              most: 2_000,
              ownWords: true,
            }),
            act(OPS.setTheoryAside, {
              key: id,
              reason: "none",
              args: ({ typed }) => ({ proposal: id, reason: typed(`aside-${id}`).trim() || null }) as never,
              ...courtBefore(readings.court, OPS.setTheoryAside.name).after,
            }),
          ),
        ),
  );
  const who = byAndWhen({ by: machine ? null : String(by), at });
  return machine
    ? machineWork(together(said("screen.action.proposed-machine"), called(" · "), who), body)
    : layout("box", small(said("screen.action.proposed-member"), called(" · "), who), body);
}

/** The theories proposed for this project that nobody has decided on. */
function proposals(view: CounselView, draft: Draft, change: Change): View | null {
  const { readings } = view;
  const reading = asked(maybe(readings.theories));
  const project = projectHere(view) ?? null;
  const all = (valueOf(reading)?.given ?? []).filter(({ proposal: given }) => given.project === project);
  const isPart = (valueOf(reading)?.given.length ?? 0) >= PAGE;
  if (isUnread(reading)) return small(said("screen.brief-counsel.proposed-unread"));
  if (all.length === 0) return isPart ? small(said("screen.brief-counsel.proposed-more")) : null;
  return subsection(
    "screen.brief-counsel.proposed",
    courtBeforeAny(readings.court, OPS.setTheoryAside.name),
    ...all.map((one) => proposal(view, draft, change, moreOf(maybe(readings.theories)), one)),
    isPart ? small(said("screen.brief-counsel.proposed-more")) : null,
  );
}

/** Asking for theories about what the packet is about, which goes to the members' work, where one can hand it to the
 *  assistant. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
function asking(view: CounselView, draft: Draft): View | null {
  const project = projectHere(view) ?? null;
  if (!view.offers(OPS.askForTheories) || !mayAct(view.me, view.readings.own, project)) return null;
  const before = courtBefore(view.readings.court, OPS.askForTheories.name);
  return subsection(
    "screen.brief-counsel.ask",
    before.note,
    act(OPS.askForTheories, {
      tone: "quiet",
      args: () =>
        draft.about.length === 0
          ? { missing: "screen.brief-counsel.ask-needed" }
          : {
              project,
              about: draft.about.map(({ is, id }) =>
                is === "determination" ? { determination: id } : { question: id },
              ),
            },
      ...before.after,
    }),
  );
}
/** The theories asked for and not done, which stand beneath the form of the packet: they have fields and acts of their own,
 *  in which Enter must not prepare it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export function theoriesAsked(view: CounselView): View | null {
  const { askedWork } = valueOf(maybe(view.readings.ground))?.more ?? {};
  const all = askedHere({ ...view, readings: { askedWork } }, ["theories"]);
  return askedWork === undefined || all === null ? null : section("screen.shell.asked-besides", all);
}

/** The theories of the packet, each a candidate, and where more can come from. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export const theoriesIn = (view: CounselView, draft: Draft, change: Change): View =>
  section(
    "screen.brief-counsel.theories",
    layout(
      "stack",
      note(said("screen.brief-counsel.theories-say")),
      ...draft.theories.map((one) => writing(view, draft, one, change)),
      layout(
        "acts",
        press({
          key: "theory",
          label: "screen.brief-counsel.theory-add",
          means: "screen.brief-counsel.theory-add-means",
          does: () =>
            change({
              next: draft.next + 1,
              theories: [
                ...draft.theories,
                { key: draft.next, says: NOTHING, remedy: NOTHING, norms: [], proposal: null, machine: false },
              ],
            }),
        }),
      ),
      proposals(view, draft, change),
      asking(view, draft),
    ),
  );
