// The one way to make a question. Whom it is limited to is settled here, as it is made and never again.
import { type Id, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { ENTITY_ID, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { INQUIRY, SUBJECTS_MAX, textJudged } from "./declare.ts";
import { doneBy, filesOf, land, line, tell, tooLong } from "./effects.ts";
import { basisSound, limitedBeneath, never, same, unacknowledged } from "./judge.ts";
import { isMembersCall, keepWork, RAISED_TITLE, raisedOf, tellingTo } from "./raised.ts";
import { planned, type Standing } from "./rows.ts";
import { anyViewOf, askerOf, joined, limitedTo, runIn, State, shaped, viewOf, Writing } from "./state.ts";
import { BIRTHS, STATES, toldBy } from "./states.ts";
import { ASKED_IN, INSTANCE, QUESTION, SURFACED } from "./tables.ts";
import { seenByAll } from "./targets.ts";
import { accept, refuse } from "./values.ts";
import { subjectKey } from "./write.ts";

/** The type of a captured document, the one kind of bundle a question can be about. */
const DOCUMENT = "information";
/** An id of the right form for a document that is planned before the record gives it one. */
const UNBORN = "INQ-2026-0000000000000000" as C.QuestionId;

// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
function limitOf(state: State, project: Id<string> | null, surfaced: boolean): readonly Id<string>[] | null {
  if (project === null) return null;
  const { ownMatter, hidden } = state.given;
  // One that names no project is taken as hidden, and the record then refuses it.
  return ownMatter(project) || (surfaced && hidden(project)?.hidden !== false) ? [project] : null;
}
export const limitWhenMade: typeof C.limitWhenMade = (held, project, surfaced) =>
  limitOf(State.of(held), project, surfaced);

/** The words a question was surfaced in, by which the same one is found again whatever its spacing and however its
 *  letters are composed. */
export const surfacedAs = (words: string): string => sha256(words.normalize("NFC").trim().replace(/\s+/gu, " "));

/** The question that this one would only repeat, or `null`: the one the same package opened for the same thing; or, of
 *  what no package opens, the one the machine raised in the same words and for no package either, held as this one would
 *  be: one that a package opened is that package's to conclude, and stands for its own thing. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
function alreadyMade(
  state: State,
  ctx: CallContext,
  { opened, surfaced, words }: C.HeldOpening,
  limited: C.HeldQuestion["limitedTo"],
): C.HeldQuestion | null {
  const rows =
    opened !== null
      ? state.rows(
          sql`SELECT question FROM ${QUESTION} WHERE opened_by = ${opened.by} AND opened_of = ${opened.of} ORDER BY n`,
        )
      : surfaced !== null
        ? state.rows(
            sql`SELECT s.question FROM ${SURFACED} AS s JOIN ${QUESTION} AS q ON q.question = s.question WHERE s.same_as = ${surfacedAs(words)} AND q.opened_by IS NULL ORDER BY q.n`,
          )
        : [];
  for (const { question } of rows) {
    const view = viewOf(state, ctx, question);
    if (view === null) continue;
    // Of one that a member has worded otherwise since, nobody is told in what words it was raised who may not see all that
    // these rest on.
    const raised = opened === null ? raisedOf(state, view.id) : null;
    if (raised !== null && !raised.isTheirs && !tellingTo(state, ctx)(raised.made)) continue;
    if (opened !== null || same(limitedTo(state, view.id as C.QuestionId), limited)) return shaped(state, ctx, view);
  }
  return null;
}

/** What a refusal can name as an id; what the caller gave in another form they know. */
const idsAmong = (given: readonly string[]): { readonly items?: readonly Id<string>[] } => {
  const items = given.filter((one) =>
    /^[A-Z]{2,}-\d{4}-[A-Za-z0-9-]*[A-Za-z0-9]$/.test(one),
  ) as unknown as Id<string>[];
  return items.length > 0 ? { items } : {};
};

export const subjectsOf: typeof C.subjectsOf = (held, ctx, asked, { limitedTo, beside }) => {
  const { record, entities } = State.of(held).given;
  const unknown: string[] = [];
  const subjects = new Map<string, C.Subject>();
  for (const one of asked) {
    const key = subjectKey(one);
    if ("entity" in one) {
      const id = parseId(ENTITY_ID, one.entity);
      if (id.ok && entityOf(entities, ctx, id.value).ok) subjects.set(key, { entity: id.value });
      else unknown.push(key);
    } else {
      const id = one.document as Id<string>;
      const held = heldAndVisible(record, ctx, id);
      const document = held.ok && held.value.held === "bundle" && held.value.type === DOCUMENT;
      if (document && seenByAll(limitedTo, wholeRestriction(record, id))) subjects.set(key, { document: id });
      else unknown.push(key);
    }
  }
  if (unknown.length > 0) return refuse("subject_unknown", idsAmong(unknown));
  for (const one of beside) subjects.delete(subjectKey(one));
  return subjects.size + beside.length > SUBJECTS_MAX
    ? refuse("subject_unknown", { facts: [{ name: "bound", value: SUBJECTS_MAX }] })
    : accept([...subjects.values()]);
};

/** Adds what a question was raised from. The newest given is the last. */
function addInstances(tx: Transaction, question: C.QuestionId, instances: readonly string[]) {
  for (const instance of instances)
    runIn(
      tx,
      sql`INSERT INTO ${INSTANCE} (question, instance) VALUES (${question}, ${instance}) ON CONFLICT DO NOTHING`,
    );
}

// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export const openHeld: typeof C.openHeld = (writing, open, ctx, opening) => {
  const state = Writing.of(writing);
  const tx = joined(state, open);
  const { words, drafted, requirement, project, legs, surfaced, opened, dividedFrom } = opening;
  const judged = textJudged(words, "question");
  if (!judged.ok) return judged;
  never(surfaced !== null && dividedFrom !== null, "a part of a division is surfaced by nobody");
  const limited = dividedFrom === null ? limitOf(state, project, surfaced !== null) : dividedFrom.limitedTo;

  const unheld = (surfaced?.instances ?? []).filter(
    (one) => !heldAndVisible(state.given.record, ctx, one as Id<string>).ok,
  );
  if (unheld.length > 0) return refuse("instance_unknown", idsAmong(unheld));
  const already = alreadyMade(state, ctx, opening, limited);
  if (already !== null) {
    if (!STATES[already.state].closed) addInstances(tx, already.id, surfaced?.instances ?? []);
    // That a member asks what the machine had raised for the same thing keeps it; its words aren't theirs by that.
    if (surfaced === null && isMembersCall(ctx)) keepWork(tx, already.id);
    return accept({ question: shaped(state, ctx, viewOf(state, ctx, already.id) as never), already: true });
  }

  const fit = subjectsOf(state as object as C.HeldQuestions, ctx, opening.about, { limitedTo: limited, beside: [] });
  if (!fit.ok) return fit;
  const subjects = fit.value;
  if (surfaced === null) {
    const persons = unacknowledged(state, ctx, words, subjects, opening.acknowledged);
    if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });
  }

  const now = state.instant();
  const did = surfaced === null ? "asked" : "surfaced";
  const born = BIRTHS[did];
  const live: C.HeldBasis = { legs, grounds: [] };
  basisSound(live, { live, withdrawn: [] }, limited);
  never(
    limitedBeneath(state, limited, { live, versions: [] }).length > 0,
    "a question opens on one its readers can't see",
  );
  const question: Standing = {
    id: UNBORN,
    words,
    drafted,
    state: born.to,
    at: now,
    origin:
      opened !== null
        ? { from: "package", package: opened.by, of: opened.of }
        : dividedFrom !== null
          ? { from: "division", parent: dividedFrom.id }
          : { from: surfaced === null ? "member" : "machine" },
    about: subjects.map((subject) => ({ subject, by: ctx.caller, at: now, seen: true })),
    requirement,
    limitedTo: limited,
    ownMatter: dividedFrom?.ownMatter ?? (project !== null && state.given.ownMatter(project)),
    askedBy: !born.asks
      ? null
      : dividedFrom === null
        ? ctx.caller
        : (dividedFrom.askedBy ?? askerOf(state, dividedFrom.id, ctx.caller)),
    live,
    structure: null,
    withdrawn: [],
    cleared: [],
    versions: [],
    namesGone: [],
    conclusion: null,
    concludedBy: opened?.concludesItself ? opened.by : null,
    dividedInto: [],
    waits: [],
    reopened: null,
  };
  // The document names no id of its own but the one the record gives it, and the rows of a leg take the same numbers
  // under either id, so the two are planned alike.
  const titled = surfaced === null ? question : { ...question, words: RAISED_TITLE };
  const files = filesOf(state, null, titled, planned(state, question, null, false), { did: "asked", ctx, now });
  never(tooLong(files), "a question opens with more than a document holds");
  const id = land(
    state,
    tx,
    ctx,
    {
      create: INQUIRY,
      year: Number(now.slice(0, 4)),
      slug: null,
      ...(limited === null ? {} : { restrictedTo: limited }),
    },
    files,
  );
  for (const statement of planned(state, { ...question, id }, null, false).statements) runIn(tx, statement);
  if (project !== null) {
    runIn(tx, sql`INSERT INTO ${ASKED_IN} (question, project) VALUES (${id}, ${project})`);
    if (!limited?.includes(project)) runIn(tx, sql`UPDATE ${QUESTION} SET asked_apart = 1 WHERE question = ${id}`);
  }
  if (surfaced !== null) {
    // Nobody but the project's creator has joined a member's own matter, so its one owner is that member.
    const member = question.ownMatter && project !== null ? (state.given.owners(project)?.owners[0] ?? null) : null;
    runIn(
      tx,
      sql`INSERT INTO ${SURFACED} (question, run, over_project, why, same_as, matter_of, words) VALUES (${id}, ${ctx.run?.id ?? null}, ${project === null ? 0 : 1}, ${surfaced.why}, ${surfacedAs(words)}, ${member}, ${words})`,
    );
    addInstances(tx, id, surfaced.instances);
  }
  for (const what of toldBy(born, {})) tell(tx, id, what, null, now);
  line(state, tx, id, did, {}, { by: doneBy(ctx), at: now });
  const view = anyViewOf(state, ctx, id);
  if (view === null) throw new Error("question-keeping: a question is made that its maker can't see");
  return accept({ question: shaped(state, ctx, view), already: false });
};
