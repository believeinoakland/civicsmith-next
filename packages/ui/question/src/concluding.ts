// Concluding: for the project the question was opened from, or, where it was opened as the team's, outside any project.
// The member chooses the reading and says what would change it. Nobody is asked whether a rule was followed: where a
// reading says so, it is told where that is shown instead.

import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  type RefusalCame,
  said,
  section,
  state,
  strong,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { accusesShown } from "./accusing.ts";
import { courtOver, isWorked, knowingly, mayDo, naming, told, typedIn } from "./acting.ts";
import { OPS } from "./ops.ts";
import { asked, joined, line, space } from "./parts.ts";
import {
  BEGINS,
  knownOfVersion,
  type Listed,
  type Naming,
  type Question,
  type QuestionView,
  stanceIn,
  type Version,
} from "./seen.ts";
import { legNamed, strengthHere, supportShown } from "./strength.ts";
import { quoted, quotedWhole } from "./targets.ts";

const missing = (what: Phrase): Missing => ({ missing: what });
/** The most readings that stand one under another to choose from; more open in a list. */
const PLAIN = 6;

/** Whether a member may conclude on a reading: one that was accepted, or that they wrote themselves, by the same act. One
 *  that makes no statement answers nothing. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
const isConcludable = ({ state: stands, by, claim }: Listed, me: string | null): boolean =>
  claim !== null && (stands === "accepted" || (stands === "considering" && by.by === "member" && by.member === me));

/** That a question opened from a contradiction is answered by settling that, which takes this one's answer with it. Whether
 *  it was settled is told by no read of the question, so the act stands beside it and refuses where it wasn't. */
const answeredThere = ({ origin: from }: Question): View | null =>
  from.from !== "package" || !from.of.startsWith("CTD-")
    ? null
    : layout(
        "note",
        said("screen.question.conclude-elsewhere"),
        space,
        thing({
          kind: "contradiction",
          id: from.of,
          name: said("screen.question.see-both"),
          card: [said("screen.document.contradiction-card")],
        }),
      );

/** What the reading chosen says, in the words that become the answer; what in it is still held as a hunch, for which the
 *  act is refused; and whether nothing for it counts, which refuses nothing here and keeps it out of a case. A project
 *  that stands on another reading is told that as the team reads it: how it reads this one itself is told once it stands
 *  on it. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
function chosenShown(view: QuestionView, question: Question, version: Naming<Version>): View {
  const { basis, claim } = version.given;
  const cited = { basis, known: knownOfVersion(version, question.question, view.memory.every, view.address.within) };
  const held = basis.legs.filter(({ leg, hunch }) => !hunch && question.hunches.includes(leg));
  return together(
    claim === null
      ? null
      : layout("box", layout("small", said("screen.question.conclude-takes")), layout("passage", quotedWhole(claim))),
    held.length === 0
      ? null
      : layout(
          "note",
          said("screen.question.conclude-hunch"),
          space,
          joined(held.map(({ leg }) => legNamed(cited, leg, question.question))),
        ),
    state(asked(view.readings.concludingStrength), (read) => {
      const here = strengthHere(view, { version: version.given.name, basis }, read);
      const says = supportShown(here, (leg) => legNamed(cited, leg, question.question));
      if (says === null) return null;
      const isTeams = view.address.within !== null && here === read;
      return together(
        says,
        // Not where the act is refused for a hunch.
        held.length === 0 ? layout("small", said("screen.question.conclude-all-the-same")) : null,
        isTeams ? layout("small", said("screen.question.for-it-as-team")) : null,
      );
    }),
  );
}

/** The form, and its act: for the project where `stance` is its last act on the question, else for the question itself. */
function concludingForm(
  view: QuestionView,
  question: Question,
  stance: { readonly project: string; readonly was: string; readonly seen: string } | null,
  offered: readonly Listed[],
  label: Phrase | null,
): View {
  const { memory, readings, remember } = view;
  const { concluding } = memory;
  const of = (part: string): string => `conclude-${part}-${memory.done}`;
  const known = knowingly(view, `conclude-${concluding.version}`);
  const persons = naming(view, "conclude");
  const op = stance === null ? OPS.concludeQuestion : OPS.conclude;
  type Said = {
    readonly question: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly limited: boolean;
  };
  /** What both acts take, or what the member has yet to say. */
  // canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
  const saidIn = (given: Given): Said | Missing => {
    const version = offered.find(({ name }) => name === concluding.version)?.name;
    if (version === undefined) return missing("screen.question.conclude-reading-needed");
    const stated = typedIn(given, of("falsifier"));
    const isNone = given.ticked(of("none")).length > 0;
    if (stated === null && !isNone) return missing("screen.contradiction.falsifier-needed");
    if (stated !== null && isNone) return missing("screen.question.conclude-falsifier-one");
    return {
      question: question.question,
      version,
      falsifier: stated === null ? { none: true } : { stated },
      limited: known.said(given),
    };
  };
  const shared = {
    ...(label !== null && { label }),
    tone: "primary" as const,
    reason: "none" as const,
    refused: (refusal: RefusalCame) => {
      known.refused(refusal);
      persons.refused(refusal);
    },
    then: () => remember({ concluding: BEGINS.concluding, persons: null, done: memory.done + 1 }),
  };
  return form(
    courtOver(view, op),
    field({
      name: of("reading"),
      label: "screen.question.conclude-reading",
      help: "screen.question.conclude-reading-help",
      takes: {
        one: offered.map(({ name, claim }) => ({
          value: name,
          words: line(called(name), claim === null ? null : quoted(claim)),
        })),
      },
      choices: offered.length > PLAIN ? "menu" : "plain",
      atOnce: {
        stands: concluding.version ?? "",
        choose: (version) => remember({ concluding: { version } }),
      },
    }),
    concluding.version === null
      ? null
      : state(asked(readings.concludingOn), (version) => chosenShown(view, question, version)),
    field({
      name: of("falsifier"),
      label: "screen.contradiction.falsifier",
      help: "screen.question.conclude-falsifier-help",
      takes: "lines",
      ownWords: true,
    }),
    field({
      name: of("none"),
      label: "screen.contradiction.or",
      help: "screen.question.conclude-none-help",
      takes: { any: [{ value: "none", words: said("screen.contradiction.no-falsifier") }] },
      choices: "plain",
    }),
    stance === null
      ? null
      : field({
          name: of("comment"),
          label: "screen.question.conclude-comment",
          help: "screen.question.conclude-comment-help",
          takes: "lines",
          ownWords: true,
        }),
    persons.box,
    known.box,
    layout(
      "acts",
      stance === null
        ? act(OPS.concludeQuestion, {
            ...shared,
            args: (given) => {
              const all = saidIn(given);
              return "missing" in all
                ? all
                : { ...all, seen: question.seen, drafted: null, acknowledged: persons.meant(given) };
            },
            ...told(view, op),
          })
        : act(OPS.conclude, {
            ...shared,
            args: (given) => {
              const all = saidIn(given);
              if ("missing" in all) return all;
              const comment = typedIn(given, of("comment"));
              return {
                ...all,
                project: stance.project,
                falsifierDrafted: null,
                comment: comment === null ? null : { words: comment, drafted: null },
                seen: stance.seen,
                was: stance.was,
              };
            },
            ...told(view, op),
          }),
    ),
  );
}

/** Concluding, where it is this project's, or nobody's, to do as things stand; else what has to be done first. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
export function concluding(view: QuestionView, { given: question }: Naming<Question>): View | null {
  const project = view.address.within;
  const stance = stanceIn(view);
  if (!isWorked(question) || !mayDo(view, project === null ? OPS.concludeQuestion : OPS.conclude)) return null;
  const stands = project === null ? question.state : (stance?.stance.state ?? null);
  const isHere = project === null ? stands === "open" || stands === "surfaced" : stands !== null && stands !== "left";
  if (!isHere) return null;
  const body = (): View => {
    if (stands === "deferred" || stands === "dismissed") return layout("note", said("screen.question.conclude-aside"));
    return state(view.readings.versions, ({ given: { items, next } }) => {
      const open = items.filter((one) => isConcludable(one, view.me?.member ?? null));
      const offered = open.filter(({ accuses }) => accuses.length === 0);
      const worded = open.map((one) => {
        const shown = accusesShown(view, question, one);
        return shown === null ? null : layout("box", strong(called(one.name)), shown);
      });
      const own =
        project === null || stance === null
          ? null
          : { project, was: stance.stance.act, seen: stance.lookAgain.stamp as string };
      const isAgain = stands === "concluded";
      const more = next === null ? null : layout("small", said("screen.question.conclude-more-readings"));
      // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
      const ofRules = offered.length === open.length ? null : layout("small", said("screen.question.conclude-rule"));
      if (offered.length === 0)
        return [layout("note", said("screen.question.conclude-no-reading")), ...worded, ofRules, more];
      const all = together(
        answeredThere(question),
        concludingForm(view, question, own, offered, isAgain ? "screen.question.conclude-again" : null),
        ...worded,
        ofRules,
        more,
      );
      return isAgain ? fold("conclude", "screen.question.conclude-again", all) : all;
    });
  };
  return section("screen.question.concluding", body(), {
    means: project === null ? "screen.question.concluding-means" : "screen.question.concluding-here-means",
  });
}
