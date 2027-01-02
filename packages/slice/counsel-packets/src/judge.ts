// What an act that assembles a packet states, judged: who may, what each part names, and in what words. All of it is
// answered at once, so that it is judged when the act begins and once more in the transaction that writes.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { ACTION_TEXT_MAX, type ActionHeld } from "@civicsmith/slice-action";
import type { BlankFilled } from "@civicsmith/slice-filing-facts";
import { TEMPLATE_ID } from "@civicsmith/slice-filing-templates";
import { FILINGS_MAX } from "@civicsmith/slice-filings";
import { type HoldFromAsked, type PressureListed, pressureSeen } from "@civicsmith/slice-litigation-holds";
import { gate } from "@civicsmith/slice-project-stances";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { accusing, type Said, saidByAction, saidByBlanks } from "./accusing.ts";
import type { Eyes, Named } from "./eyes.ts";
import { inSession, type PacketRow, SLOTS, type State, type TheoryRow, type VersionRow } from "./state.ts";
import { proposalFor } from "./theories.ts";
import { accept, type Field, keyOf, type Refusal, refuse, refuseAt, refuseOf, spelled, wordingOf } from "./values.ts";

export const PACKET_MAX: typeof C.PACKET_MAX = Object.freeze({
  matters: 50,
  challenged: 50,
  named: 50,
  theories: 50,
  chronology: 500,
});

export type Matter = Extract<Named, { readonly is: "determination" | "question" }>;
/** The determinations among them, whose norms may be quoted. */
export const determinationsIn = (about: readonly Named[]) =>
  about.flatMap((one) => (one.is === "determination" ? [one.determination] : []));
export type Theory = Pick<TheoryRow, "by" | "machine" | "proposal" | "uptake"> & { readonly norms: readonly NormId[] };
export type Judged = {
  readonly packet: PacketRow | null;
  readonly latest: VersionRow | null;
  readonly project: Id<string> | null;
  readonly action: ActionHeld | null;
  readonly about: readonly Matter[];
  readonly pressure: readonly { readonly from: HoldFromAsked; readonly project: Id<string> | null }[];
  readonly theories: readonly Theory[];
  readonly template: { readonly template: string; readonly version: number } | null;
  readonly own: boolean;
  readonly words: ReadonlyMap<string, { readonly words: string; readonly drafted: C.Written["drafted"] }>;
};

/** Why a member may not act in a project, or `null` where they may, who has been seen to see it. */
export function actsIn(state: State, ctx: CallContext, project: Id<string> | null) {
  if (project === null) return null;
  const may = gate(state.given.stances, ctx, project);
  if (!may.ok) return may.code;
  return may.value.acts.may ? null : may.value.acts.why;
}
/** The first of a list that is there twice, or that is past its bound. */
export function overOf(field: Field, keys: readonly string[], bound: number) {
  if (keys.length > bound) return refuseOf("too_many", field, { size: keys.length, bound });
  return new Set(keys).size < keys.length ? refuseOf("too_many", field) : null;
}

/** The matters named, each seen by the call; or the refusal of the first that isn't. */
export function mattersOf(eyes: Eyes, about: readonly C.PacketMatterAsked[]) {
  const matters: Matter[] = [];
  for (const one of about) {
    if ("determination" in one) {
      const held = eyes.determination(one.determination);
      if (held === null) return refuseAt("determination_unknown", one.determination);
      matters.push({ is: "determination", determination: held.determination, project: held.project });
    } else {
      const held = eyes.question(one.question);
      if (held === null) return refuseAt("question_unknown", one.question);
      matters.push({ is: "question", question: held.id });
    }
  }
  return accept(matters as readonly Matter[]);
}
export function normsOf(state: State, ctx: CallContext, norms: readonly string[]) {
  const twice = overOf("norms", norms, PACKET_MAX.named);
  if (twice !== null) return twice;
  for (const norm of norms)
    if (!normOf(state.given.norms, ctx, norm as NormId).ok) return refuseAt("norm_unknown", norm);
  return accept(norms as readonly NormId[]);
}

/** Judges what a packet states, but for the findings it names, what they rest on and the template it is briefed by, which have to be waited for. What
 *  the caller may not see is told of first, then what they may do, and only then what is wrong with what they wrote. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function judged(eyes: Eyes, asked: C.PacketAsked) {
  const { state, ctx } = eyes;
  if (!inSession(ctx)) return refuse("not_a_session");
  const known = asked.packet === null ? null : eyes.packet(asked.packet);
  if (asked.packet !== null && known === null) return refuseAt("packet_unknown", asked.packet);
  const packet = known?.packet ?? null;
  const action = asked.action === null ? null : eyes.action(asked.action as ActionHeld["action"]);
  if (asked.action !== null && action === null) return refuseAt("action_unknown", asked.action);
  // Whoever names a project they may not see is told what they would be of an id that names none.
  const project = action === null ? (asked.project as Id<string> | null) : action.project;
  for (const named of new Set([project, asked.project as Id<string> | null, packet?.project ?? null])) {
    const refused = named !== null && !eyes.project(named) ? actsIn(state, ctx, named) : null;
    if (refused !== null) return refuse(refused);
  }
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const stays = actsIn(state, ctx, packet === null ? project : packet.project);
  if (stays !== null) return refuse(stays);
  if (asked.project !== null && asked.project !== project) return refuseOf("packet_malformed", "project");
  if (packet !== null && packet.action !== (action?.action ?? null)) return refuseOf("packet_malformed", "action");
  if (packet !== null && packet.project !== project) return refuseOf("packet_malformed", "project");
  // canon:343836 — A write over a stale base is never silently applied
  const latest = known?.versions.at(-1) ?? null;
  if (packet !== null && latest !== null && state.readAs(packet.packet, latest.version) !== asked.seen)
    return refuseAt("packet_moved", packet.packet);

  if (asked.for === "claim") {
    if (asked.challenged.length > 0) return refuseOf("packet_malformed", "challenged");
    if (asked.pressure.length > 0) return refuseOf("packet_malformed", "pressure");
  }
  if (asked.about.length + asked.challenged.length + asked.pressure.length === 0)
    return refuseOf("packet_malformed", "about");
  const over =
    overOf("about", asked.about.map(keyOf), PACKET_MAX.matters) ??
    overOf(
      "challenged",
      asked.challenged.map(({ statement }) => keyOf(statement.words.trim())),
      PACKET_MAX.challenged,
    ) ??
    overOf("pressure", asked.pressure.map(keyOf), PACKET_MAX.named) ??
    overOf(
      "theories",
      asked.theories.flatMap(({ proposal }) => proposal ?? []),
      PACKET_MAX.theories,
    ) ??
    overOf(
      "theories",
      asked.theories.map((_, n) => String(n)),
      PACKET_MAX.theories,
    ) ??
    asked.challenged.map(({ findings }) => overOf("findings", findings.map(keyOf), PACKET_MAX.named)).find(Boolean) ??
    null;
  if (over !== null) return over;

  const words = wordsOf(asked);
  if (!words.ok) return words;
  const about = mattersOf(eyes, asked.about);
  if (!about.ok) return about;
  const pressure: { from: HoldFromAsked; project: PressureListed["project"] }[] = [];
  for (const from of asked.pressure) {
    const held = pressureSeen(state.given.holds, ctx, from);
    if (!held.ok) return refuseAt("pressure_unknown", ...Object.values(from).map(String));
    pressure.push({ from, project: held.value.project });
  }
  const theories: Theory[] = [];
  for (const [n, theory] of asked.theories.entries()) {
    const norms = normsOf(state, ctx, theory.norms);
    if (!norms.ok) return norms;
    const says = words.value.get(SLOTS.theory(n))?.words ?? "";
    const from = proposalFor(eyes, packet, {
      ...{ proposal: theory.proposal, norms: norms.value, says },
      remedy: words.value.get(SLOTS.remedy(n))?.words ?? null,
    });
    if (!from.ok) return from;
    theories.push({ ...from.value, norms: norms.value });
  }
  const accuses = accusing(eyes, action?.action ?? null, determinationsIn(about.value), [
    ...ownWords(words.value),
    ...saidByAction(action),
  ]);
  if (accuses !== null) return accuses;
  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  if (action?.tier.governs === "not_without_counsel" && asked.counsel === null)
    return refuseAt("counsel_missing", action.action);
  const template = asked.brief !== null && "template" in asked.brief ? asked.brief : null;
  return accept({
    ...{ packet, latest, project, action, about: about.value, pressure, theories, template },
    ...{ own: asked.brief !== null && template === null, words: markedBy(words.value, theories) },
  } satisfies Judged);
}
/** What a member says in a packet in words of their own: all they wrote but who counsel is, and the statements
 *  challenged, which are given as they were said. */
export const ownWords = (words: Judged["words"]): readonly Said[] =>
  [...words].flatMap(([slot, { words: said }]) => {
    const [of] = slot.split("/");
    const field = of === "theory" ? "says" : of;
    return field === "reason" || field === "says" || field === "remedy" || field === "brief" ? [[field, said]] : [];
  });
/** Why the template a packet is to be briefed by is none for it, or what the briefing says in a member's words, of which there is
 *  nothing without a template: it isn't offered for that, or a team's own
 *  has words that accuse, or what a blank of either is filled with does; a starter one's own words are Civicsmith's. It
 *  is waited for, so whoever writes asks it last: one retired
 *  after that is kept, and the packet reads as moved. No version's words ever change. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export async function templateRefused(eyes: Eyes, { template, action, about }: Judged) {
  if (template === null) return accept(NOTHING);
  const briefing = await eyes.briefedBy(template.template, template.version, action?.action ?? null);
  const code = briefing.ok ? briefing.value.refusedFor : briefing.code;
  if (code !== null) return refuseAt(code, template.template);
  if (!briefing.ok) return accept(NOTHING);
  const says = saidByBriefing({ template: template.template, ...briefing.value });
  return accusing(eyes, action?.action ?? null, determinationsIn(about), says) ?? accept(says);
}
const NOTHING: readonly Said[] = [];
/** What a briefing by a template says in a member's words: a team's own template, whose starter one's are Civicsmith's, and
 *  what its blanks are filled with. */
export const saidByBriefing = (of: {
  readonly template: string;
  readonly words: string | null;
  readonly blanks: readonly BlankFilled[];
}): readonly Said[] => [
  ...(parseId(TEMPLATE_ID, of.template).ok ? [["brief", of.words] as const] : []),
  ...saidByBlanks(of.blanks),
];
/** What was proposed carries no mark but the proposal's own: that it is the machine's, or a member's. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function markedBy(words: Judged["words"], theories: readonly Theory[]): Judged["words"] {
  const marked = new Map(words);
  for (const [n, { proposal, machine }] of theories.entries())
    for (const slot of [SLOTS.theory(n), SLOTS.remedy(n)]) {
      const said = marked.get(slot);
      if (said !== undefined && (proposal !== null || machine)) marked.set(slot, { ...said, drafted: null });
    }
  return marked;
}

/** Everything a member wrote in a packet, by the place it fills, each held to its bound. */
function wordsOf(asked: C.PacketAsked) {
  const { long, name } = ACTION_TEXT_MAX;
  const words = new Map<string, { readonly words: string; readonly drafted: C.Written["drafted"] }>();
  let refused: Refusal<"text_malformed"> | null = null;
  const put = (slot: string, said: ReturnType<typeof wordingOf>) => {
    if (said.ok) words.set(slot, said.value);
    else refused ??= said;
  };
  put(SLOTS.reason, wordingOf(asked.reason, "reason", long));
  for (const [n, { statement }] of asked.challenged.entries())
    put(SLOTS.statement(n), wordingOf(statement, "statement", long));
  for (const [n, { says, remedy }] of asked.theories.entries()) {
    put(SLOTS.theory(n), wordingOf(says, "says", long));
    if (remedy !== null) put(SLOTS.remedy(n), wordingOf(remedy, "remedy", long));
  }
  if (asked.brief !== null && "words" in asked.brief)
    put(SLOTS.brief, wordingOf(asked.brief, "brief", FILINGS_MAX.words, "bytes"));
  if (asked.counsel !== null) {
    const parts: Record<string, string | null> = { contact: null };
    for (const [part, value] of Object.entries(asked.counsel)) {
      if (value === null) continue;
      const said = spelled(value, "counsel", name);
      if (said.ok) parts[part] = said.value;
      else refused ??= said;
    }
    // One place holds all that names counsel, so that it goes as one.
    words.set(SLOTS.counsel, { words: keyOf(parts), drafted: null });
  }
  return refused === null ? accept(words as Judged["words"]) : (refused as Refusal<"text_malformed">);
}
