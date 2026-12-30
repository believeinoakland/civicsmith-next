// What rests on what: the legs on a thing asked about, a question's accounts for the packages that watch it, the readers
// that packages beneath ask.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  legsNaming,
  type QuestionId,
  questionsFrom,
  type Subject,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { INQUIRY_PAGE_MAX } from "./declare.ts";
import { basisWritten } from "./history.ts";
import { pageThrough, questionsSeen } from "./listed.ts";
import { legsSeen } from "./show.ts";
import { pageOf, placeAfter, positionAt, State } from "./state.ts";
import { accept } from "./values.ts";

type Naming = ReturnType<typeof legsNaming>["legs"][number];
/** Of the next few legs that name a thing, those that the call may see, on questions it may see; one whose grade alone
 *  was read through the thing doesn't rest on it. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
function legsOn(state: State, ctx: CallContext, on: Id<string>, after: number | null, most: number) {
  const { legs, next } = legsNaming(state.given.held, on, after, most);
  const naming = legs.filter((one) => !one.through);
  const questions = questionsSeen(
    state,
    ctx,
    naming.map((one) => one.question),
  );
  const targets = targetsSeen(
    state.given.held,
    ctx,
    naming.map(({ target, stood }) => ({ target, stood })),
  );
  return { items: naming.filter((_, place) => questions[place] && targets[place] === "seen"), next };
}

type Asked = { readonly on: string; readonly after: string | null; readonly limit: number };
export async function restingRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<C.InquiryPage<C.RestingLeg>, C.PositionMalformed>> {
  const list = `resting:${asked.on}`;
  const after = placeAfter(state, list, asked.after);
  if (!after.ok) return after;
  const page = pageThrough(pageOf(asked.limit, INQUIRY_PAGE_MAX), after.value as number | null, (from, most) =>
    legsOn(state, ctx, asked.on as Id<string>, from, most),
  );
  return accept({
    items: page.items.map(({ question, version, leg, role, live }) => ({ question, version, leg, role, live })),
    next: page.next === null ? null : positionAt(state, list, page.next),
  });
}

// ---- a question's accounts, for the packages above ----

export const basesHeld: typeof C.basesHeld = (reading, ctx, asked, position, limit) => {
  const state = State.of(reading);
  const known = heldQuestion(state.given.held, ctx, asked);
  if (!known.ok) return known;
  const question = known.value;
  const list = `bases:${question.id}`;
  const after = placeAfter(state, list, position);
  if (!after.ok) return after;
  // The last account given: its name, `null` for the live basis, and when it was written, since its name may be gone.
  const last = after.value as readonly [string | null, string] | null;
  const { versions } = question;
  const named = last === null ? -1 : versions.findIndex((one) => one.name === last[0] && one.at === last[1]);
  const rest = versions
    .slice(named + 1)
    .filter(
      (one) =>
        one.state === "accepted" &&
        (named >= 0 || last === null || last[0] === null || Date.parse(one.at) > Date.parse(last[1])),
    );
  const most = pageOf(limit, INQUIRY_PAGE_MAX);
  const taken = rest.slice(0, last === null ? most - 1 : most);
  const accounts = taken.map(
    (one): C.BasisHeld => ({
      version: one.name,
      digest: one.digest,
      hidden: one.hidden,
      claim: one.claim,
      by: one.by,
      at: one.at,
      legs: legsHeld(state, ctx, one.legs),
    }),
  );
  if (last === null) {
    const { by, at } = basisWritten(state, ctx, question);
    const legs = legsHeld(state, ctx, question.live.legs);
    accounts.unshift({ version: null, digest: null, hidden: false, claim: null, by, at, legs });
  }
  const end = accounts.at(-1);
  const more = taken.length < rest.length && end !== undefined;
  return accept({ items: accounts, next: more ? positionAt(state, list, [end.version, end.at]) : null });
};
const legsHeld = (state: State, ctx: CallContext, legs: readonly HeldLeg[]): C.BasisHeld["legs"] => {
  const seen = legsSeen(state, ctx, legs);
  return legs.map(({ leg, target, role, hunch, stood, at }, place) => ({
    leg,
    target,
    role,
    hunch,
    cited: stood?.cited ?? null,
    at,
    seen: seen[place] === true,
  }));
};

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const evidenceOn: typeof C.evidenceOn = (reading, ctx, asked) => {
  const state = State.of(reading);
  const known = heldQuestion(state.given.held, ctx, asked);
  if (!known.ok) return known;
  const { live, versions, withdrawn, cleared } = known.value;
  const placed = (
    from: C.EvidenceHeld["from"],
    legs: readonly HeldLeg[],
    of: Pick<C.EvidenceHeld, "version" | "claim" | "state"> = { version: null, claim: null, state: null },
    went: readonly Instant[] = [],
  ): readonly C.EvidenceHeld[] =>
    legsHeld(state, ctx, legs).map(({ cited: _, ...leg }, place) => ({
      ...leg,
      ...of,
      from,
      went: went[place] ?? null,
    }));
  const without = cleared.filter(({ how }) => how === "holds_without");
  return accept([
    ...placed("basis", live.legs),
    ...versions.flatMap(({ name: version, claim, state: stands, legs }) =>
      placed("version", legs, { version, claim, state: stands }),
    ),
    ...(["withdrawn", "held_without"] as const).flatMap((from) => {
      const gone = from === "withdrawn" ? withdrawn : without;
      const legs = gone.map(({ leg }) => leg);
      return placed(
        from,
        legs,
        undefined,
        gone.map(({ at }) => at),
      );
    }),
  ]);
};

// ---- what packages beneath ask ----

/** Whether a leg found by what it names is in a live basis or a version nobody rejected. One withdrawn is in neither. */
function holds(state: State, { question, version, live }: Naming): boolean {
  if (live || version === null) return live;
  const held = heldQuestion(state.given.held, state.whole, question);
  return held.ok && held.value.versions.some((one) => one.name === version && one.state !== "rejected");
}
// canon:m3nb22 — A count is a disclosure
export const citedReader: typeof C.citedReader = (reading) => {
  const state = State.of(reading);
  return (ctx, pieces) => {
    const cited = new Set<string>();
    const nameOf = ({ document, address }: PieceNamed) => JSON.stringify([document, address]);
    for (const document of new Set(pieces.map((one) => one.document))) {
      const asked = new Set(pieces.filter((one) => one.document === document).map(nameOf));
      for (let after: number | null = null; asked.size > 0; ) {
        const page: ReturnType<typeof legsOn> = legsOn(state, ctx, document, after, INQUIRY_PAGE_MAX);
        for (const one of page.items) {
          const name = one.target.kind === "content" ? nameOf(one.target) : "";
          if (asked.has(name) && holds(state, one)) {
            asked.delete(name);
            cited.add(name);
          }
        }
        if (page.next === null) break;
        after = page.next;
      }
    }
    return pieces.map((one) => cited.has(nameOf(one)));
  };
};

/** Whether a member tied a question to a document. While nobody has asked a question, what it was raised with, in the
 *  one commit that raised it, the machine only suggested; who takes the question up takes that up too. */
const tiedByMember = (question: HeldQuestion, document: Id<string>): boolean =>
  question.about.some(
    ({ subject, at }) =>
      "document" in subject && subject.document === document && (question.askedBy !== null || at !== question.at),
  );
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader: typeof C.restingReader = (reading) => {
  const state = State.of(reading);
  const { given } = state;
  return (documents, within) => {
    const { whole } = state;
    const found = new Set<QuestionId>();
    for (const document of documents) {
      const about: Subject = { document };
      const asked = { states: null, about, askedIn: null, norm: null, opened: null, awaitedBy: null };
      for (let after: number | null = null; ; ) {
        const page: ReturnType<typeof questionsFrom> = questionsFrom(given.held, asked, after, INQUIRY_PAGE_MAX);
        for (const id of page.questions) {
          const held = heldQuestion(given.held, whole, id);
          if (!held.ok) continue;
          const { limitedTo } = held.value;
          const outside = limitedTo === null || limitedTo.some((one) => !within.includes(one));
          if (outside && tiedByMember(held.value, document)) found.add(id);
        }
        if (page.next === null) break;
        after = page.next;
      }
    }
    return [...found];
  };
};
