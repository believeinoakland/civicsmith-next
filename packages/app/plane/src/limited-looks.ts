// What an AI's own look through limited documents reads and asks, for the package that decides when and keeps what came
// of it. All of it but a unit is read without a member's call, so what it answers goes to that package alone.
import { keptFrom, type TextKeeping, textsHeld, type UnitNumber, unitsHeld, unitsNamed } from "@civicsmith/intake-text";
import type { HiddenReader, JoinedReader, MaterialForAi } from "@civicsmith/kernel-authority";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Assistant, limitedLooker } from "@civicsmith/slice-assistant";
import {
  type Inquiries,
  projectsDrawing,
  type QuestionPosition,
  questionOf,
  questionsChangedAfter,
} from "@civicsmith/slice-inquiry";
import { type HeldQuestions, questionsFrom } from "@civicsmith/slice-question-keeping";
import type { LimitedLooker } from "@civicsmith/slice-watches";

/** Whether an AI passed the test for this work. None did, and there is none yet, so nothing is asked. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const looksTested = (): boolean => false;

type Reads = {
  readonly assistant: Assistant;
  readonly text: TextKeeping;
  readonly holder: LimitedLooker["holder"];
  readonly held: HeldQuestions;
  readonly inquiries: Inquiries;
  readonly hidden: HiddenReader;
  readonly joined: JoinedReader;
  readonly materialForAi: MaterialForAi;
  /** The scheduler's own call. */
  readonly whole: () => CallContext;
};
const AT_ONCE = 200;
/** What can't be told just now, and isn't said by a project or by the team. */
const UNTOLD: readonly string[] = ["keep_away_unready", "keep_away_unreadable"];
const ANY_OPEN = { states: ["open"], about: null, askedIn: null, norm: null, opened: null, awaitedBy: null } as const;

// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const limitedLooks = (reads: Reads): LimitedLooker => {
  const { assistant, text, holder, held, inquiries, hidden, joined, materialForAi, whole } = reads;
  /** Some units of a text that is read, with how it stands, by the same mark as the names in it are looked for by. */
  const readFrom = (document: Id<string>, after: Parameters<typeof unitsHeld>[2], limit: number) => {
    const read = unitsHeld(text, document, after, limit);
    if (!read.ok || read.value.landing || read.value.held === 0) return null;
    return { ...read.value, stands: `${read.value.reading} ${read.value.held}` };
  };
  return {
    isTested: looksTested,
    holder,
    mayRead: (projects) => {
      const may = materialForAi(projects);
      return may.ok ? "yes" : UNTOLD.includes(may.code) ? "untold" : "no";
    },
    stands: (document) => readFrom(document, null, 1)?.stands ?? null,
    text: (document) => {
      const isKept = keptFrom(text, null)(document);
      const units: { unit: number; page: number | null; characters: number }[] = [];
      // A page or a picture that nobody could read is in no unit, and what was judged without it is no "no".
      const [told] = textsHeld(text, whole(), [document]);
      let isWhole = told != null && typeof told === "object" && told.complete === "whole";
      let read = readFrom(document, null, AT_ONCE);
      const stands = read?.stands ?? null;
      while (read !== null) {
        for (const { unit, says, place, text: words } of read.units)
          if (says === "document" && isKept?.(place) !== true)
            units.push({ unit, page: place.kind === "pdf-page" ? place.page : null, characters: words.length });
          else isWhole = false;
        if (read.next === null) return { stands: read.stands, units, isWhole };
        read = readFrom(document, read.next, AT_ONCE);
        if (read?.stands !== stands) return null;
      }
      return null;
    },
    open: () => {
      const all: Id<string>[] = [];
      let after: number | null = null;
      do {
        const page: ReturnType<typeof questionsFrom> = questionsFrom(held, ANY_OPEN, after, AT_ONCE);
        all.push(...page.questions);
        after = page.next;
      } while (after !== null);
      return all;
    },
    asked: (question) => {
      const read = questionOf(inquiries, whole(), question);
      if (!read.ok || read.value.state !== "open" || read.value.limitedTo !== null) return null;
      const projects = projectsDrawing(inquiries, question)
        .filter(({ project }) => hidden(project)?.hidden === false)
        .map(({ project }) => ({ project, forAi: materialForAi([project]).ok }));
      return projects.length === 0 ? null : { question, words: read.value.words, projects };
    },
    changed: (after, limit) => {
      const { changes, next } = questionsChangedAfter(inquiries, after as QuestionPosition | null, limit);
      return { questions: changes.map((one) => one.question), next };
    },
    unit: (ctx, document, unit) => {
      const [one] = unitsNamed(text, ctx, [{ document, unit: unit as UnitNumber }]);
      if (one == null) return null;
      const { place, text: words, machineRead, hidden: isHidden } = one;
      return { place: place as JsonValue, text: words, machineRead, hidden: isHidden };
    },
    look: async (ctx, { holder: member, document, units, questions }) =>
      limitedLooker(assistant, { text, holder, hidden, joined })(ctx, {
        ...{ holder: member, document, questions },
        units: units as readonly UnitNumber[],
      }),
  };
};
