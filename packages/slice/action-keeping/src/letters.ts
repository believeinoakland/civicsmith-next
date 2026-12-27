// What was sent and what came back, as it is read: one entry, an action's whole correspondence, and every reply of an
// office.
import type { When } from "@civicsmith/found-civil-time";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type AsJson, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { PAGE_MAX } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { answeredBy, asHappened, type Letter, sendingStands } from "./fold.ts";
import { type HeldAction, type HeldEntry, heldAction, lettersOf } from "./held.ts";
import { stageInLaw } from "./kinds.ts";
import type { EntrySays } from "./parts.ts";
import { pageOf, type State, takesPart } from "./state.ts";
import { ACTION, NAMED } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** An action's entries in the order they happened, those taken back too. */
export const entriesInOrder = (held: HeldAction): readonly HeldEntry[] =>
  [...held.entries].sort((a, b) => asHappened(a.letter, b.letter));

function heldAs(eyes: Eyes, held: EntrySays["held"]): C.HeldAs | null {
  if (held === null) return null;
  return "document" in held
    ? { document: held.document === null ? null : eyes.thing(held.document) }
    : { account: eyes.read(held.account) as C.Written };
}
function saidBy(eyes: Eyes, by: EntrySays["saidBy"]): C.SaidBy | null {
  if (by === null || by === "addressee") return by;
  if ("undetermined" in by) return { undetermined: eyes.read(by.undetermined) as C.Written };
  const other = eyes.read(by.other) as EntityId | null;
  return { other: other === null ? null : eyes.entity(other) };
}
/** What arose from a reply, as far as the call may see it. */
const arisenFrom = (eyes: Eyes, held: HeldEntry): C.EntryShown["arisen"] =>
  held.arisen.flatMap(({ value }) => {
    const seen =
      "project" in value
        ? eyes.project(value.project)
        : eyes.thing("question" in value ? (value.question as Id<string>) : value.matter);
    return seen === null ? [] : [value];
  });

/** An entry as the call may see it. `standing` are the action's entries that count. */
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export const entryShown = (eyes: Eyes, held: HeldEntry, standing: readonly Letter[]): C.EntryShown =>
  eyes.apart(() => entryRead(eyes, held, standing));
function entryRead(eyes: Eyes, held: HeldEntry, standing: readonly Letter[]): Omit<C.EntryShown, "withheld"> {
  const { says } = held;
  const wrote = <T>(kept: T) => eyes.read(kept);
  const receipt = held.receipt?.value ?? null;
  const pressure = held.takenBack === null ? held.pressure : null;
  const by = heldAs(eyes, says.held);
  const document = says.is === "sent" && by !== null && "document" in by ? by.document : null;
  const gone = document === null ? null : eyes.state.given.passagesRemoved(eyes.ctx, document);
  return {
    entry: held.entry,
    action: eyes.held.action,
    is: says.is,
    at: says.at,
    by: wrote(says.by) as string | null,
    held: by,
    note: wrote(says.note) as C.Written | null,
    stage: says.stage,
    stageInLaw: stageInLaw(eyes.state, eyes.held.kind, says.stage),
    // What a sending answers is as it was stated; of the others the rule tells it (which entries count).
    answers: says.is === "sent" ? says.answers : answeredBy(held.letter, standing),
    spokenBy: says.spokenBy,
    receipt:
      receipt === null
        ? null
        : {
            ...receipt,
            means: wrote(receipt.means) as string | null,
            on: wrote(receipt.on) as string | null,
            held: heldAs(eyes, receipt.held) as C.HeldAs,
          },
    saidBy: saidBy(eyes, says.saidBy),
    came: says.came,
    decided: decidedShown(eyes, says),
    fee: feeShown(eyes, says),
    pressure:
      pressure === null
        ? null
        : {
            kind: pressure.value.kind,
            note: wrote(pressure.value.note) as C.Written,
            by: pressure.by,
            at: pressure.at,
          },
    claims:
      held.layout?.value.flatMap((one) => {
        const claim = eyes.thing(one.claim as Id<string>);
        return claim === null ? [] : [{ ...one, note: wrote(one.note) as C.Written | null }];
      }) ?? null,
    notQuotable: held.notQuotable === null ? null : (wrote(held.notQuotable.value) as string | null),
    arisen: arisenFrom(eyes, held),
    stands: held.takenBack === null,
    takenBack:
      held.takenBack === null
        ? null
        : { by: held.takenBack.by, at: held.takenBack.at, why: wrote(held.takenBack.value.why) as C.Written },
    expunged: held.expunged,
    // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    passageRemoved: gone === null || held.takenBack === null ? gone : { ...gone, came: null },
    recordedBy: held.by,
    recordedAt: held.at,
  };
}
const decidedShown = (eyes: Eyes, { decided }: EntrySays): C.DecidedAsked | null =>
  decided === null
    ? null
    : {
        ...decided,
        officeSays: eyes.read(decided.officeSays) as string | null,
        exemptions: eyes.read(decided.exemptions) as string | null,
      };
const feeShown = (eyes: Eyes, { fee }: EntrySays): C.FeeQuote | null =>
  fee === null ? null : { ...fee, basis: eyes.read(fee.basis) as string | null };

/** An action's whole correspondence as the call sees it, in the order it happened. */
export function correspondenceShown(eyes: Eyes): readonly C.EntryShown[] {
  const standing = lettersOf(eyes.held);
  return entriesInOrder(eyes.held).map((one) => entryShown(eyes, one, standing));
}

// ---- the ops ----

type Answer<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

export async function correspondenceRun(
  state: State,
  ctx: CallContext,
  { action, after, limit }: { readonly action: string; readonly after: string | null; readonly limit: number },
): Answer<C.ActionPage<C.EntryShown>, C.ActionUnknown | C.PositionMalformed> {
  const held = heldAction(state, action);
  const eyes = held === null ? null : Eyes.on(state, ctx, held);
  if (held === null || eyes === null) return refuse("action_unknown", { items: [action as Id<string>] });
  const page = pageOf(state, `correspondence ${action}`, entriesInOrder(held), after, limitOf(limit, PAGE_MAX));
  if (!page.ok) return page;
  const standing = lettersOf(held);
  const { items, next } = page.value;
  return accept({ items: items.map((one) => entryShown(eyes, one, standing)), next });
}

/** The entities that are read as one of those given: each itself, the office it is read as, and every office an action
 *  is addressed to, or a reply is said to be by, that a correction leads to the same. Nobody tells of a correction, so
 *  each such office is read as it stands now; the index is walked from one to the next, never through the actions. */
export function readAs(state: State, entities: readonly EntityId[]): readonly EntityId[] {
  const { organisations } = state.given;
  const are = new Set(entities.map((one) => officeReadAs(organisations, one)));
  const named = state
    .rows(
      sql`WITH RECURSIVE each_named(how, thing) AS (SELECT 'to', (SELECT min(thing) FROM ${NAMED} WHERE how = 'to') UNION ALL SELECT 'said_by', (SELECT min(thing) FROM ${NAMED} WHERE how = 'said_by') UNION ALL SELECT o.how, (SELECT min(n.thing) FROM ${NAMED} n WHERE n.how = o.how AND n.thing > o.thing) FROM each_named o WHERE o.thing IS NOT NULL) SELECT DISTINCT thing FROM each_named WHERE thing IS NOT NULL`,
    )
    .map((row) => row.thing as EntityId)
    .filter((one) => are.has(officeReadAs(organisations, one)));
  return [...new Set([...are, ...entities, ...named])];
}

/** Every reply of an office's, and how its replies and the team's sendings to it stand, over the actions addressed to it
 *  and those where a reply is said to be its own. Each action is read under the call's sight, a counsel matter's by who
 *  takes part in it alone. */
// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
export async function responsesOfRun(
  state: State,
  ctx: CallContext,
  { office, after, limit }: { readonly office: string; readonly after: string | null; readonly limit: number },
): Answer<
  C.ActionPage<C.ResponseShown> & Record<"replies" | "speakerUndetermined" | "waiting" | "unanswered", number>,
  "entity_unknown" | C.PositionMalformed | "arguments_malformed"
> {
  const entity = entityOf(state.given.entities, ctx, office);
  if (!entity.ok) return refuse(entity.code, { items: [office as Id<string>] });
  const is = officeReadAs(state.given.organisations, entity.value.id);
  const given = readAs(state, [entity.value.id]);
  const names = (how: "to" | "said_by") =>
    new Set(
      given.flatMap((one) =>
        state
          .rows(sql`SELECT DISTINCT action FROM ${NAMED} WHERE thing = ${one} AND how = ${how}`)
          .map((row) => String(row.action)),
      ),
    );
  const addressed = names("to");
  const counts = { replies: 0, speakerUndetermined: 0, waiting: 0, unanswered: 0 };
  const found: { readonly n: number; readonly letter: Letter; readonly shown: () => C.ResponseShown }[] = [];
  for (const action of new Set([...addressed, ...names("said_by")])) {
    const held = heldAction(state, action);
    const eyes = held === null ? null : Eyes.on(state, ctx, held);
    if (held === null || eyes === null) continue;
    if (held.project !== null && state.given.counselMatter(held.project) && !takesPart(state, ctx, held.project))
      continue;
    const standing = lettersOf(held);
    const its = addressed.has(action);
    for (const letter of standing) {
      const entry = held.entries.find((one) => one.entry === letter.entry);
      if (entry === undefined) continue;
      if (letter.is === "sent" && its) {
        const stands = sendingStands(letter.entry, standing).is;
        if (stands === "waits") counts.waiting += 1;
        if (stands === "unanswered") counts.unanswered += 1;
      }
      if (letter.is !== "received") continue;
      const by = entry.says.saidBy;
      if (its && by !== null && typeof by === "object" && "undetermined" in by) counts.speakerUndetermined += 1;
      const other = by !== null && typeof by === "object" && "other" in by ? by.other : null;
      const named = other === null ? null : held.words(other.act, other.quoted);
      const own =
        (its && letter.own) || (named !== null && officeReadAs(state.given.organisations, named as EntityId) === is);
      // Whoever is not shown who else it is by is not told here either.
      if (!own || (named !== null && (eyes.read(other) === null || eyes.entity(named as EntityId) === null))) continue;
      counts.replies += 1;
      found.push({ n: entry.n, letter, shown: () => responseShown(eyes, entry, standing) });
    }
  }
  found.sort((a, b) => asHappened(b.letter, a.letter));
  const page = pageOf(state, `responses ${is}`, found, after, limitOf(limit, PAGE_MAX));
  if (!page.ok) return page;
  return accept({ items: page.value.items.map((one) => one.shown()), next: page.value.next, ...counts });
}
function responseShown(eyes: Eyes, held: HeldEntry, standing: readonly Letter[]): C.ResponseShown {
  const answers = answeredBy(held.letter, standing);
  const asked = eyes.held.entries.find((one) => one.entry === answers && one.takenBack === null);
  return eyes.apart(() => ({
    entry: held.entry,
    action: eyes.held.action,
    asked: (asked?.says.at as AsJson<When> | undefined) ?? null,
    came: held.says.at,
    decided: decidedShown(eyes, held.says),
    fee: feeShown(eyes, held.says),
    arisen: arisenFrom(eyes, held),
  }));
}
/** The project of an action, for the reader the record asks. */
export const projectOf = (state: State, action: string): { readonly project: Id<string> | null } | null => {
  const [row] = state.rows(sql`SELECT project FROM ${ACTION} WHERE action = ${action}`);
  return row === undefined ? null : { project: row.project as Id<string> | null };
};
