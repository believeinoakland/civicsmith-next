// Power: what a law or a policy lets one office decide, each act that used it, and what documents say of the reason and
// the decision. It says nothing of whether an act was within the power, or whether a rule was followed.

import type { PowerUse } from "@civicsmith/substrate-obligations";
import {
  act,
  askAsked,
  askedHere,
  called,
  explained,
  facts,
  fold,
  heading,
  layout,
  link,
  look,
  type Phrase,
  press,
  type Reading,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { lookForSource } from "./choosing.ts";
import { clauseSaid, forceSaid } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  entityNamed,
  formButton,
  inLine,
  note,
  pager,
  passageNamed,
  placeZone,
  powerAt,
  removedSaid,
  standardAt,
  timelineOf,
  UNTOLD,
} from "./parts.ts";
import { askFreezing, freezing } from "./power-freeze.ts";
import {
  ASK,
  askBehind,
  askDone,
  askPower,
  askUses,
  BEGUN,
  cleared,
  FREEZE,
  formOf,
  LINK,
  linkedIn,
  linking,
  type Memory,
  type PowerRead,
  type PowerView,
  type Reads,
  stating,
  statingNone,
  type UsesRead,
} from "./power-page.ts";
import { asking, askProposed, proposedOn, shownIn } from "./power-proposed.ts";
import { actSaid } from "./power-said.ts";
import { provision, recordedBy, ruleNamed } from "./standard-page.ts";
import { eventSaid } from "./timeline-page.ts";

/** What gives the power: the rule by its citation, or whatever else it was entered from. */
function givenBy({ given: { fields }, names, beside }: PowerRead): View {
  const { source } = fields;
  if ("norm" in source) {
    const [rule] = beside;
    return inLine(
      strong(
        link(
          standardAt(source.norm),
          rule?.is === "read"
            ? called(rule.value.norm.citation)
            : said(UNTOLD[rule === undefined || rule.is === "waiting" ? "waiting" : "unread"]),
        ),
      ),
      provision(source.path),
    );
  }
  if (source.kind === "clause") return called(source.clause.path);
  if (source.kind === "dependency") return explained(source.why);
  return inLine(...[source.cites].flat().map((passage) => passageNamed(names, passage)));
}

/** The head of the page: whose power it is, what gives it, whether that is in force today; and withdrawing it. */
// canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
// canon:hsx9r2 — The system never answers "within powers" or "not within powers"
function head(view: PowerView, read: PowerRead): View {
  const { given, names } = read;
  const { fields, withdrawn, inForce, adoption } = given;
  const [, other] = read.beside;
  return together(
    removedSaid(given.passagesRemoved, view.liking.language),
    facts([
      ["screen.power.whose", entityNamed(names, fields.obligor)],
      ["screen.power.given-by", givenBy(read)],
      ["screen.due-date.part-named", clauseSaid(given)],
      [
        "screen.power.today",
        forceSaid(inForce, (norm) => (other?.is === "read" ? ruleNamed(norm, other.value.norm.citation) : null)),
      ],
      ...(withdrawn === null
        ? []
        : ([
            [
              "screen.power.withdrawn",
              together(recordedBy(withdrawn.by, withdrawn.at), called(": "), written(withdrawn.reason)),
            ],
          ] satisfies readonly (readonly [Phrase, View])[])),
    ]),
    withdrawn !== null
      ? note("screen.power.withdrawn-means")
      : layout(
          "acts",
          act(OPS.withdrawObligation, {
            key: "withdraw",
            label: "screen.power.withdraw",
            tone: "quiet",
            args: ({ reason }) => ({ obligation: given.id, reason }),
          }),
        ),
  );
}

/** Who said that an act used the power, or that it didn't, when and why. */
const linkSaid = ({ by, at, reason }: PowerUse): View => together(recordedBy(by, at), called(": "), written(reason));

/** One act that used the power. One that isn't there and one that isn't for this member's eyes read alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function useRow(view: PowerView, { given: power }: PowerRead, uses: UsesRead, use: PowerUse, nth: number): View {
  const { memory, remember } = view;
  const { event: id } = use;
  const mark = withIcon("timeline");
  const event = uses.names.event(id);
  const acts = uses.beside[0];
  const one = acts?.is === "read" ? acts.value.given.acts[nth] : undefined;
  if (event === "unseen" || one === null) return row({ key: id, mark, words: said("screen.power.cant-show") });
  const words = link(
    timelineOf([id]),
    typeof event === "string" ? said(UNTOLD[event]) : eventSaid({ event, names: null }),
  );
  if (one === undefined || acts?.is !== "read") return row({ key: id, mark, words });
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  if ("unread" in one)
    return row({
      key: id,
      mark,
      words,
      says: together(
        note("screen.power.act-unread"),
        layout(
          "acts",
          press({
            key: "retry",
            label: "screen.power.try-again",
            means: "screen.power.try-again-means",
            does: () => view.go(powerAt(power.id)),
          }),
        ),
      ),
    });
  const change = (form: string): void => remember({ ...cleared(memory), form });
  const [states, none] = [formOf("state", id), formOf("none", id)];
  const { names } = acts.value;
  return row({
    key: id,
    mark,
    words,
    beneath: linkSaid(use),
    says: layout(
      "stack",
      removedSaid(one.removed, view.liking.language),
      actSaid(names, id, one),
      layout(
        "acts",
        formButton(memory.form, change, states, "screen.power.state"),
        formButton(memory.form, change, none, "screen.power.state-none"),
        act(OPS.linkUse, {
          key: "unlink",
          label: "screen.power.unlink",
          tone: "quiet",
          args: ({ reason }) => ({ obligation: power.id, event: id, linked: false, reason }),
        }),
      ),
      memory.form === states ? stating(view, power.id, id, one) : null,
      memory.form === none ? statingNone(view, power.id, id, one) : null,
    ),
  });
}

/** The acts that used the power, the oldest first, and apart those that a member said didn't. Where there is none that the
 *  member can see it says that alone, whatever the cause. */
// canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function usesOn(view: PowerView, power: PowerRead, uses: UsesRead): View {
  const { memory, remember, liking } = view;
  const { items, next, removed } = uses.given;
  const linked = linkedIn(uses.given);
  const apart = items.filter((one) => !linked.includes(one));
  const isAll = next === null && memory.turned.length === 0;
  const acts: Reading<unknown> | undefined = uses.beside[0];
  return together(
    removedSaid(removed, liking.language),
    linked.length === 0
      ? isAll
        ? note("screen.power.no-acts")
        : note("screen.power.none-on-page")
      : together(
          acts === undefined || acts.is === "read" ? null : state(acts, () => null),
          layout("sheet", ...linked.map((one, nth) => useRow(view, power, uses, one, nth))),
        ),
    apart.length === 0
      ? null
      : fold(
          "apart",
          "screen.power.didnt-use",
          layout(
            "sheet",
            ...apart.map((one) => {
              const event = uses.names.event(one.event);
              return row({
                key: one.event,
                mark: withIcon("timeline"),
                ...(event === "unseen"
                  ? { words: said("screen.power.cant-show") }
                  : {
                      words: link(
                        timelineOf([one.event]),
                        typeof event === "string" ? said(UNTOLD[event]) : eventSaid({ event, names: null }),
                      ),
                      beneath: linkSaid(one),
                    }),
              });
            }),
          ),
        ),
    pager("uses", memory.turned, next, (turned) => remember({ ...cleared(memory), form: "", turned })),
  );
}

const freezingButton = ({ memory, remember }: PowerView, office: string): View =>
  formButton(memory.form, (form) => remember({ ...cleared(memory), form, office }), FREEZE, "screen.power.table");
/** Adding an act, and the way to the office's timeline, where one is recorded. A power that was withdrawn takes no more. */
function adding(view: PowerView, { given }: PowerRead): ViewPart {
  const { memory, remember } = view;
  const { obligor } = given.fields;
  const { uses } = view.readings;
  const acts = uses.is === "read" ? shownIn(uses.value) : [];
  // What was done by a power stands after it was withdrawn, and can still be compared.
  if (given.withdrawn !== null)
    return together(
      layout("acts", freezingButton(view, obligor)),
      memory.form === FREEZE ? freezing(view, given.id) : null,
    );
  return together(
    layout(
      "acts",
      formButton(
        memory.form,
        (form) => remember({ ...cleared(memory), form, office: obligor, turnedEvents: [] }),
        LINK,
        "screen.power.link",
        true,
      ),
      freezingButton(view, obligor),
      acts.length === 0
        ? null
        : formButton(memory.form, (form) => remember({ ...cleared(memory), form }), ASK, "screen.power.ask"),
    ),
    memory.form === FREEZE ? freezing(view, given.id) : null,
    memory.form === ASK && acts.length > 0 ? asking(view, given.id, acts) : null,
    memory.form === LINK
      ? linking(view, given.id, obligor)
      : layout("links", link(timelineOf([obligor]), withIcon("timeline", said("screen.power.to-timeline")))),
  );
}

// canon:a1s848 — Power
export const power: Screen<Reads, Memory> = {
  id: "power",
  opens: ["power"],
  at: AT.power,
  frame: "working",
  title: "screen.power.title",
  place: "people",
  memory: BEGUN,
  asks: ({ subject }, memory, _me, _beside, now) => {
    const id = subject ?? "";
    const [kind, event] = memory.form.split(" ");
    const { source } = memory;
    return {
      power: askPower(id, now),
      uses: askUses(id, memory.turned),
      askedWork: askAsked({ kind: "power", id }, memory.askedWork),
      proposed: askProposed(id, memory.turnedProposed, "open", memory.decided),
      proposedAside: askProposed(id, memory.turnedAside, "aside"),
      ...(kind === LINK && memory.office !== "" && { events: askDone(memory.office, memory.turnedEvents) }),
      ...(kind === FREEZE && memory.office !== "" && askFreezing(memory, now)),
      ...(kind === ASK && { projects: look(OPS.ownProjects, {}) }),
      ...(kind === "none" && event !== undefined && { behind: askBehind(event) }),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...(memory.part === "expiry" && { zone: placeZone(now) }),
    };
  },
  draw: (view) => {
    const { power: read, uses } = view.readings;
    if (read.is !== "read")
      return together(
        heading("screen.power.purpose", "screen.power.title"),
        state(read, () => null),
      );
    const { given } = read.value;
    if (given.fields.modality !== "power")
      return together(heading("screen.power.purpose", "screen.power.title"), note("screen.power.not-a-power"));
    return together(
      heading(
        "screen.power.purpose",
        { thing: written(given.fields.performance.act), card: [said("screen.power.title")] },
        said("screen.power.says"),
      ),
      head(view, read.value),
      proposedOn(view),
      section(
        "screen.power.acts",
        together(
          state(uses, (value) => usesOn(view, read.value, value)),
          adding(view, read.value),
          askedHere(view, ["office_acts"]),
        ),
        { means: "screen.power.acts-means" },
      ),
    );
  },
};
