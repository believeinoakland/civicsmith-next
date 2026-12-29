// A matter: which it is and whether it is one to plan for (the contract's rule "one matter"), how well it is borne out,
// what the plan offers for it, and how it is read. What was done about it is `done.ts`.
import { parsePortionPath } from "@civicsmith/found-passages";
import { coversPart, type ListPart } from "@civicsmith/found-rule-questions";
import { compareInstants, type Outcome } from "@civicsmith/kernel-grammar";
import { call, type OffendingItems } from "@civicsmith/kernel-ops";
import {
  type DeterminationId,
  determinations,
  type NormShown,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import type { Stage } from "@civicsmith/slice-escalation";
import type { QuestionState } from "@civicsmith/slice-inquiry";
import { barOf, stanceOf } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { DoneAbout, GroundOf, LiveOf } from "./answers.ts";
import { doneFor, isUntold, standsOf } from "./done.ts";
import type { MatterHeld } from "./rows.ts";
import type { Door, Eyes, Withheld } from "./sight.ts";
import { type AboutHeld, accept, everyItem, naming, type OfNorm, PLANS_PAGE_MAX, refuse } from "./values.ts";
import { writtenOrNone } from "./words.ts";

// ---- which it is, and is it one to plan for ----

/** The states in which a question is no longer one to plan for. One concluded still is, whoever concluded it. */
const SET_ASIDE: ReadonlySet<QuestionState> = new Set<QuestionState>(["deferred", "dismissed", "divided"]);
const isLive = (eyes: Eyes, about: AboutHeld): boolean => {
  if ("question" in about) {
    const question = eyes.question(about.question);
    return question !== null && !SET_ASIDE.has(question.state);
  }
  const held = eyes.determination(about.determination);
  return held !== null && held.standing.is !== "superseded";
};
// canon:0pn2qs — Matter
export const liveOf: LiveOf = ({ eyes }, { about }) => isLive(eyes, about);

type AboutRefused = "question_unknown" | "determination_unknown" | "outcome_unknown" | "matter_not_live";
/** What a member names a matter by, judged as the call sees it: held, one to plan for, and by its parsed portion. */
export function judgeAbout(
  eyes: Eyes,
  asked:
    | { readonly question: string }
    | { readonly determination: string; readonly norm: string; readonly portion: string | null },
): Outcome<AboutHeld, AboutRefused, OffendingItems> {
  if ("question" in asked) {
    const question = eyes.question(asked.question);
    if (question === null) return refuse("question_unknown", naming(asked.question));
    const about = { question: question.id };
    return isLive(eyes, about) ? accept(about) : refuse("matter_not_live", naming(question.id));
  }
  const held = eyes.determination(asked.determination);
  if (held === null) return refuse("determination_unknown", naming(asked.determination));
  const portion = asked.portion === null ? null : parsePortionPath(asked.portion);
  const about =
    portion !== null && !portion.ok
      ? null
      : { determination: held.determination, norm: asked.norm, portion: portion === null ? null : portion.path };
  if (about === null || eyes.outcome(about) === null) return refuse("outcome_unknown", naming(asked.norm));
  return isLive(eyes, about) ? accept(about) : refuse("matter_not_live", naming(held.determination));
}

// ---- how well it is borne out ----

/** Whether a finding among those a determination rests on falls short of the project's bar; `null` where one can't be
 *  told, or may be among what is withheld. */
async function isShort(
  { rows, eyes }: Door,
  rests: readonly RestsOnHeld[],
  withheld: boolean,
): Promise<boolean | null> {
  const { project } = rows;
  const { stances, short } = eyes.state.given;
  if (project === null) return false;
  const bar = barOf(stances, eyes.ctx, project);
  if (bar.ok && bar.value === null) return false;
  const each = await Promise.all(rests.map((finding) => short(eyes.ctx, project, finding)));
  return each.includes(true) || (withheld || each.includes(null) ? null : false);
}
/** The norm of a matter that the door sees, as it reads to the call. */
function readOf(eyes: Eyes, about: OfNorm): NormShown {
  const read = eyes.outcome(about);
  if (read === null) throw new TypeError("plans: a matter was read that the call may not see");
  return read;
}
/** Whether the evidence shows the call that the act broke nothing of the norm: it reads so, on every part on which it once
 *  read as not followed and wasn't shown followed since; and nothing of that is withheld from the call, which else would
 *  be told that there is nothing to put right by one who can't know it. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function isKept({ reads, shows, had, withheld }: NormShown): boolean {
  if (withheld || (reads !== "followed" && reads !== "asked_nothing") || !("part" in shows)) return false;
  const kept: (ListPart | null)[] = [shows.part];
  // The newest first.
  for (const { outcome, part } of had)
    if (outcome === "followed") kept.push(part);
    else if (outcome === "not_followed" && !kept.some((one) => coversPart(one, part))) return false;
  return true;
}
/** Whether a matter that the door sees may be an infraction: of a suspected one, what a member said; of a determined one,
 *  unless the evidence shows that it is none. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const infractionOf = ({ eyes }: Door, { about, infraction }: MatterHeld): boolean =>
  "question" in about ? infraction : !isKept(readOf(eyes, about));
/** The outcomes by which the evidence shows how a norm came out. */
const SHOWN: ReadonlySet<NormShown["reads"]> = new Set<NormShown["reads"]>([
  "followed",
  "not_followed",
  "asked_nothing",
]);
// canon:mfsxfm — Action plan
export const groundOf: GroundOf = (door, matter) =>
  door.eyes.once(`ground ${matter.matter}`, async (): ReturnType<GroundOf> => {
    const { about } = matter;
    if ("question" in about) return { support: "hypothetical", infraction: infractionOf(door, matter) };
    const held = door.eyes.determination(about.determination);
    if (held === null) throw new TypeError("plans: a matter was read that the call may not see");
    const infraction = infractionOf(door, matter);
    if (!SHOWN.has(readOf(door.eyes, about).reads)) return { support: "undetermined", infraction };
    const short = await isShort(door, held.rests, held.withheld);
    return { support: short === null ? "undetermined" : short ? "short" : "established", infraction };
  });

// ---- what is offered ----

/** The stages an escalation is moved to; it begins at the one before them. */
const STAGES_ON: ReadonlySet<string> = new Set<Stage>([
  "notification",
  "clock",
  "response_evaluation",
  "legal_tools",
  "sustained_attention",
  "political_accountability",
]);
/** The steps after which the chance to fix is offered again: what was sent but for that chance itself, and each stage
 *  its escalation was moved to. */
function lastStep({ done, moves }: DoneAbout) {
  const sent = done.flatMap(({ did, at }) => (did === "sent_else" && at !== null ? [at] : []));
  const moved = moves.flatMap(({ is, at }) => (STAGES_ON.has(is) ? [at] : []));
  return [...sent, ...moved].toSorted(compareInstants).at(-1) ?? null;
}
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:38x8md — The chance to fix is offered before any other step and after each later one, and never withdrawn
// canon:bgzrrs — When the violating party fixes the act, recognition is offered
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
export function offersOf(infraction: boolean, about: DoneAbout): readonly C.StandingOffer[] {
  if (!infraction) return [];
  const [cure] = about.cures;
  return [
    { offer: "document" },
    { offer: "chance_to_fix", after: lastStep(about) },
    ...(cure === undefined
      ? []
      : ([{ offer: "recognition", cured: "followed" in cure.by ? "followed" : "undone", part: cure.part }] as const)),
  ];
}

/** Which offers stand for a matter that the door sees, answered at once. */
export const offeredNow = (door: Door, matter: MatterHeld): readonly C.StandingOffer["offer"][] =>
  offersOf(infractionOf(door, matter), doneFor(door, matter)).map(({ offer }) => offer);

// ---- how it is read ----

/** The determinations that rest on a finding on a question, the newest first. */
async function determinedSince(
  { state, ctx }: Eyes,
  question: string,
  withheld: Withheld,
): Promise<readonly DeterminationId[]> {
  const by = { project: null, event: null, office: null, norm: null, outcome: null, superseded: false };
  const found = await everyItem((after) =>
    call(state.given.ops, ctx, determinations, { ...by, finding: question, after, limit: PLANS_PAGE_MAX }),
  );
  return (withheld.of(found) ?? []).map(({ determination }) => determination);
}
/** Whether the plan's project concluded a question, or the team did outside any project. */
async function isConcluded({ rows, eyes }: Door, question: string, byTeam: boolean): Promise<boolean> {
  if (byTeam || rows.project === null) return byTeam;
  const stance = await stanceOf(eyes.state.given.stances, eyes.ctx, rows.project, question);
  return stance.ok && stance.value.stance.conclusion !== null;
}
async function aboutShown(door: Door, matter: MatterHeld, withheld: Withheld): Promise<C.MatterShown["about"]> {
  const { about, was } = matter;
  const { eyes } = door;
  if ("question" in about) {
    const question = eyes.question(about.question);
    if (question === null) throw new TypeError("plans: a matter was read that the call may not see");
    const { id, state, conclusion } = question;
    const [concluded, since] = await Promise.all([
      isConcluded(door, id, conclusion !== null),
      determinedSince(eyes, id, withheld),
    ]);
    const seen = withheld.among(since, (one) => !eyes.tellsOfSource(one));
    return { question: id, state, concluded, determinedSince: seen };
  }
  const held = eyes.determination(about.determination);
  if (held === null) throw new TypeError("plans: a matter was read that the call may not see");
  const { norm, portion, reads, shows, withheld: isWithheld } = readOf(eyes, about);
  if (isWithheld) withheld.note();
  return {
    determination: held.determination,
    ...{ norm, portion, reads },
    part: reads !== null && "part" in shows ? shows.part : null,
    withheld: isWithheld,
    standing: held.standing,
    was: was === null ? null : (withheld.of(eyes.question(was))?.id ?? null),
  };
}

/** A matter that the door sees, as it is read. */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
export async function matterShown(door: Door, matter: MatterHeld, withheld: Withheld): Promise<C.MatterShown> {
  const { rows, eyes } = door;
  const [about, ground] = await Promise.all([aboutShown(door, matter, withheld), groundOf(door, matter)]);
  const done = doneFor(door, matter);
  if (isUntold(done.untold)) withheld.note();
  const { escalation } = done;
  const added = rows.act(matter.act);
  return {
    matter: matter.matter,
    about,
    ...ground,
    live: liveOf(door, matter),
    wants: writtenOrNone(rows, eyes, matter.wants),
    stands: standsOf(done),
    offers: offersOf(ground.infraction, done),
    escalation:
      escalation === null
        ? null
        : {
            escalation: escalation.escalation,
            stage: escalation.stage,
            state: escalation.state,
            ended: escalation.ended,
          },
    arose: matter.arose === null ? null : (withheld.of(eyes.entry(matter.arose))?.entry ?? null),
    by: added.by as C.MatterShown["by"],
    at: added.at,
  };
}
