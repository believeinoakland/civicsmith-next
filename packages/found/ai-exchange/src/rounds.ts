// The exchange, message by message: what waits, what a reply changes, which version of each answer stands, what goes back,
// and when it is over. What each state leads to:
//
//   begin                -> the first message waits; with no element, ended (`met`)
//   a reply to it        -> what falls short is asked again, or the tries end
//   a reply to an again  -> the same, while tries are left, something got better in the last three, and a message is left
//                           that wasn't sent
//   the tries end        -> the question that comes after them (`Later`), if a try is left and there is one to ask; else ended
//   a reply to that      -> ended, as the tries had
//
// Only the state says where an exchange stands. The message that waits is made from it anew each time, to the letter.

import type { Element, Ended, Finding, Job, JsonValue, Message, State, Values, Version, Way } from "../contract.ts";
import { EXCHANGE_VERSION, isBetter, isFlaw, weightOf } from "./codes.ts";
import {
  bare,
  count,
  countAll,
  isFields,
  isTooDeep,
  type ReadItem,
  readReply,
  type Stray,
  type Tally,
} from "./reading.ts";
import { inLine, standsIn } from "./text.ts";
import { AGAIN, formOf, HOLD, OTHERS_STAND, STANDS, TOLD, toldOf } from "./words.ts";

/** The most messages of one exchange, the first and the question after the end among them. */
const TRIES = 6;
/** So many replies in a row that brought nothing better end it. */
const IDLE = 3;
/** So many things that nobody asked for are told of one reply, each in so many signs. */
const UNASKED = { most: 10, signs: 300 } as const;
const WAYS: readonly Way[] = ["told", "narrow", "afresh"];

type Chosen = State["chosen"];
type Fields = { readonly [name: string]: JsonValue };
const isFlawed = ({ code }: Finding): boolean => isFlaw(code);

/** The answers that stand, or would with these versions chosen. */
function valuesOf(job: Job, state: State, chosen: Chosen = state.chosen): Values {
  const values = new Map<string, JsonValue>();
  for (const { id } of job.elements) {
    const value = state.versions[id]?.[chosen[id] ?? -1]?.value ?? null;
    if (value !== null) values.set(id, value);
  }
  return values;
}
/** What the AI last said that the sources leave open of an element. It stands beside whichever version is chosen. */
export const openOf = (state: State, id: string): string | null =>
  state.versions[id]?.findLast(({ open }) => open !== null)?.open ?? null;

/** What tells one fault from another. Of two answers that clash, it is the same seen from either. */
const faultOf = (id: string, { code, words, other, parts = [], isOnce, says = "" }: Finding): string =>
  JSON.stringify([
    code,
    other === undefined ? [id, words, parts] : [id, other].sort(),
    // What is told once is told by its words: in others it wasn't told yet.
    ...(isOnce === true ? [says] : []),
  ]);
/** How the AI holds to a fault, among these answers, if it does. Of two answers that clash, a sentence for either is enough. */
function heldOf(state: State, values: Values, id: string, finding: Finding): State["held"][number] | undefined {
  const all = state.held.filter(
    (one) => one.fault === faultOf(id, finding) && one.value === JSON.stringify(values.get(one.id) ?? null),
  );
  return all.findLast(({ isRefuted }) => !isRefuted) ?? all.at(-1);
}
/** Whether code can still prove a fault, given the sentences that the AI names for its answer. */
function isRefuted(job: Job, { code, words = "", isFirm }: Finding, named: readonly string[]): boolean {
  const held = isFirm === true ? "never" : (TOLD[code]?.held ?? "never");
  if (held === "never") return true;
  const texts = named.flatMap((at) => job.cite(at) ?? []);
  return texts.length === 0 || (held === "by_its_words" && !texts.some((one) => standsIn(one, words)));
}

/** Every answer's codes, among the versions chosen. */
// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
export function findingsOf(
  job: Job,
  state: State,
  chosen: Chosen = state.chosen,
): ReadonlyMap<string, readonly Finding[]> {
  const values = valuesOf(job, state, chosen);
  const checked = job.check(values);
  const all = new Map<string, readonly Finding[]>();
  for (const { id } of job.elements) {
    const version = state.versions[id]?.[chosen[id] ?? -1];
    if (version === undefined) continue;
    const own = checked.get(id) ?? [];
    // What the source says outright is right, so that where it doesn't agree with another answer, that one is at fault.
    const isDirect = own.some(({ code }) => code === "says_it_directly");
    const words = openOf(state, id);
    const beside: Finding[] = words === null ? [] : [{ code: "not_settled", words }];
    const found = [
      ...version.read,
      ...(version.unasked ?? []),
      ...own.filter(({ other }) => !isDirect || other === undefined),
    ].filter((one) => {
      const held = isFlawed(one) ? heldOf(state, values, id, one) : undefined;
      if (held !== undefined) beside.push({ code: held.isRefuted ? "held_against_proof" : "held", at: held.at });
      return held === undefined || held.isRefuted;
    });
    const flaws = found.filter(isFlawed);
    const isRepaired = Object.keys(version.repairs).some((one) => one !== "kept_as_it_stood");
    all.set(id, [
      ...(flaws.length > 0 ? flaws : found),
      ...(flaws.length > 0 || isDirect ? [] : [{ code: "no_check" } as const]),
      ...(flaws.length === 0 && isRepaired ? [{ code: "read_as_meant" } as const] : []),
      ...beside,
    ]);
  }
  return all;
}

/** The faults of an answer that are still to be told: those that the AI holds to were told already. */
const toTell = (state: State, best: Values, id: string, findings: readonly Finding[] = []): readonly Finding[] =>
  findings.filter((one) => TOLD[one.code] !== undefined && heldOf(state, best, id, one) === undefined);
/** The parts of an answer that no fault touches, or none where a fault touches all of it. */
const standing = (value: JsonValue, faults: readonly Finding[]): Fields =>
  isFields(value) && faults.every(({ parts }) => parts !== undefined)
    ? Object.fromEntries(Object.entries(value).filter(([name]) => !faults.some(({ parts }) => parts?.includes(name))))
    : {};
/** What goes back to the AI for one element: its answer, what stands of it, each fault with the source's words, and the
 *  smallest change. It judges nothing. */
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
function backOf(job: Job, { id, words }: Element, best: Values, faults: readonly Finding[]): string {
  const value = best.get(id);
  /** Of what can't stand, and is told once, the same answer isn't asked for. */
  const isOver = faults.some(({ isOnce, isFirm }) => isOnce === true && isFirm === true);
  const stands = value === undefined ? {} : standing(value, faults);
  const lines = faults.map((one) => {
    const otherValue = one.other === undefined ? undefined : best.get(one.other);
    const told = toldOf(one, {
      ...(value === undefined ? {} : { value: JSON.stringify(value) }),
      ...(otherValue === undefined ? {} : { otherValue: JSON.stringify(otherValue) }),
    });
    const reads = [...new Set(one.at ?? [])].flatMap((at) => {
      const text = job.cite(at);
      return text === null ? [] : [`${at} reads: '${inLine(text)}'`];
    });
    return [told, ...reads].join(" ");
  });
  return [
    `"${id}"${words === "" ? "" : `: ${words}`}`,
    ...(value === undefined ? [] : [`Your answer: ${JSON.stringify(value)}`]),
    ...(Object.keys(stands).length === 0 ? [] : [`${STANDS} ${JSON.stringify(stands)}`]),
    ...new Set(lines),
    ...new Set(faults.map(({ code }) => TOLD[code]?.change ?? "")),
    ...(value === undefined || isOver ? [] : [HOLD]),
    AGAIN,
  ].join("\n");
}

type Words = Pick<Message, "told" | "said">;
/** The words of what waits, made from the state alone; `null` where nothing does. */
function wordsOf(job: Job, state: State): Words | null {
  const { waits } = state;
  if (waits === null) return null;
  if (waits.purpose === "first")
    return {
      told: job.told,
      said: [job.asks(null), ...(job.hasForm === true ? [] : [formOf(job.elements, "first")])].join("\n\n"),
    };
  const best = valuesOf(job, state);
  if (waits.way === null) {
    const asked = job.later?.asks(best) ?? null;
    return job.later === null || asked === null ? null : { told: job.later.told, said: asked.said };
  }
  const { way, asked: ids } = waits;
  const elements = job.elements.filter(({ id }) => ids.includes(id));
  const findings = findingsOf(job, state);
  const back =
    way === "afresh"
      ? []
      : [
          ...elements.map((one) => backOf(job, one, best, toTell(state, best, one.id, findings.get(one.id)))),
          ...(ids.length < job.elements.length ? [OTHERS_STAND] : []),
        ];
  return { told: job.told, said: [job.asks({ ids, way, best }), ...back, formOf(elements, way)].join("\n\n") };
}
/** The digest of what waits, or `null` where nothing does. */
export function digestOf(job: Job, state: State): string | null {
  const words = wordsOf(job, state);
  return words === null ? null : job.digest(JSON.stringify([words.told, words.said]));
}
/** The state in which this waits for its reply, or `null` where the same message went out before. */
function waiting(job: Job, state: State, waits: NonNullable<State["waits"]>): State | null {
  const now: State = { ...state, try: state.try + 1, waits };
  const digest = digestOf(job, now);
  return digest === null || state.sent.includes(digest) ? null : { ...now, sent: [...state.sent, digest] };
}

export const madeOf = (job: Job): string => `${EXCHANGE_VERSION}/${job.name}@${job.version}`;
export const markOf = (job: Job): string =>
  job.digest(JSON.stringify([job.told, job.later?.told ?? null, job.asks(null), formOf(job.elements, "first")]));
export function begin(job: Job): State {
  const state: State = {
    ...{ made: madeOf(job), mark: markOf(job), try: 0, waits: null, sent: [], versions: {}, chosen: {} },
    ...{ held: [], rounds: [], tried: "met", ended: "met" },
  };
  // Of a job with nothing to ask, nobody is asked.
  if (job.elements.length === 0) return state;
  const first = { purpose: "first", way: null, asked: job.elements.map(({ id }) => id) } as const;
  return waiting(job, { ...state, tried: null, ended: null }, first) ?? state;
}
const idOf = ({ try: number, sent }: State): string => `try-${number}-${sent.at(-1)}`;
export function next(job: Job, state: State): Message | null {
  const words = wordsOf(job, state);
  return words === null || state.waits === null ? null : { id: idOf(state), purpose: state.waits.purpose, ...words };
}

/** Ends the tries: asks the question that comes after them, or ends the exchange where there is none, or no try for it. */
function endTries(job: Job, state: State, tried: Ended): State {
  const over: State = { ...state, waits: null, tried, ended: tried };
  const asked = state.try < TRIES ? (job.later?.asks(valuesOf(job, state)) ?? null) : null;
  if (job.later === null || asked === null) return over;
  const waits = { purpose: job.later.purpose, way: null, asked: asked.elements.map(({ id }) => id) };
  return waiting(job, { ...state, tried }, waits) ?? over;
}
function askAgain(job: Job, state: State): State {
  const findings = findingsOf(job, state);
  const best = valuesOf(job, state);
  const flawed = job.elements.map(({ id }) => id).filter((id) => findings.get(id)?.some(isFlawed));
  // One to which the AI last gave no answer, and said that the sources leave it open, isn't pressed further; nor is one that
  // it holds to.
  const asked = flawed.filter((id) => {
    const last = state.versions[id]?.at(-1);
    return (last?.value !== null || last.open === null) && toTell(state, best, id, findings.get(id)).length > 0;
  });
  const isHeld = flawed.every((id) => findings.get(id)?.some(({ code }) => code === "held_against_proof"));
  if (asked.length === 0) return endTries(job, state, flawed.length === 0 ? "met" : isHeld ? "held" : "not_settled");
  if (state.try >= TRIES) return endTries(job, state, "most_tries");
  if (state.rounds.length - 1 - state.rounds.findLastIndex(({ better }) => better.length > 0) >= IDLE)
    return endTries(job, state, "no_better");
  for (let turn = 0; turn < WAYS.length; turn++) {
    const way = WAYS[(state.try - 1 + turn) % WAYS.length] as Way;
    const waits = waiting(job, state, { purpose: "again", way, asked });
    if (waits !== null) return waits;
  }
  return endTries(job, state, "nothing_new_to_ask");
}

/** Whether a version has a whole answer in it, right or wrong. */
const isWritten = (version: Version | undefined): boolean =>
  version !== undefined &&
  version.value !== null &&
  !version.read.some(({ code }) => code === "left_out" || code === "not_offered" || code === "unclear");

/** Chooses the best version of each element that was asked: never one without an answer in place of a written one. Those whose
 *  answers don't agree with each other are taken together, so that a change of both isn't refused for the one that comes
 *  first. Answers the ids of those that are better. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
function choose(
  job: Job,
  state: State,
  asked: readonly string[],
): { readonly chosen: Chosen; readonly better: string[] } {
  const last = Object.fromEntries(asked.map((id) => [id, (state.versions[id]?.length ?? 0) - 1]));
  const candidate: Chosen = { ...state.chosen, ...last };
  if (state.rounds.length === 0) return { chosen: candidate, better: [...asked] };
  let { chosen } = state;
  const better: string[] = [];
  const [before, after] = [findingsOf(job, state), findingsOf(job, state, candidate)];
  const linked = (id: string): readonly string[] =>
    [...(before.get(id) ?? []), ...(after.get(id) ?? [])].flatMap(({ other }) => other ?? []);
  const left = new Set(asked);
  for (const first of asked) {
    if (!left.delete(first)) continue;
    const together = [first];
    for (const one of together)
      for (const id of [...left])
        if ((linked(one).includes(id) || linked(id).includes(one)) && left.delete(id)) together.push(id);
    const tried = { ...chosen, ...Object.fromEntries(together.map((id) => [id, last[id] ?? 0])) };
    const weigh = (versions: Chosen) => {
      const own = findingsOf(job, state, versions);
      return weightOf(together.flatMap((id) => own.get(id) ?? []));
    };
    const written = (id: string, versions: Chosen): boolean => isWritten(state.versions[id]?.[versions[id] ?? -1]);
    if (together.some((id) => written(id, chosen) && !written(id, tried))) continue;
    if (!isBetter(weigh(tried), weigh(chosen))) continue;
    chosen = tried;
    better.push(...together);
  }
  return { chosen, better };
}

/** The state after a reply, with what the reply was asked and what it brought. */
function withRound(
  job: Job,
  state: State,
  chosen: Chosen,
  better: readonly string[],
  repairs: Tally,
  beside: State["rounds"][number]["beside"] = {},
): State {
  const { purpose, way, asked } = state.waits as NonNullable<State["waits"]>;
  const now: State = { ...state, chosen, waits: null };
  const codes = [...findingsOf(job, now)].map(([id, own]) => [id, own.map(({ code }) => code)] as const);
  const round = { purpose, way, asked, better, repairs, codes: Object.fromEntries(codes), beside };
  return { ...now, rounds: [...state.rounds, round] };
}

const cut = (words: string): string =>
  words.length <= UNASKED.signs
    ? words
    : `${[...words.slice(0, 2 * UNASKED.signs)].slice(0, UNASKED.signs - 1).join("")}…`;
/** Marks the answers that go back for something in the reply that nobody asked for. What belongs to an answer that this message
 *  didn't ask for is told at the first that it did. */
function markUnasked(
  job: Job,
  items: ReadonlyMap<string, ReadItem>,
  strays: readonly Stray[],
  given: Values,
  versions: { [id: string]: readonly Version[] },
): void {
  if (job.unasked === undefined) return;
  const [first] = items.keys();
  const elements = new Set(job.elements.map(({ id }) => bare(id)));
  const remarks = [...items].flatMap(([name, { remark }]) =>
    remark === undefined ? [] : [{ name, value: remark.words, said: remark.said, holds: false }],
  );
  const back = new Map<string, Finding[]>();
  let many = 0;
  // An AI that is asked about one answer may repeat the others, which stand.
  const fields = strays.filter(({ name }) => !elements.has(bare(name))).map((one) => ({ ...one, said: null }));
  for (const { name, value: whole, said, holds } of [...remarks, ...fields]) {
    const value = isTooDeep(whole) ? "…" : whole;
    const of = job.unasked(name, value, given, holds);
    if (of.length === 0) continue;
    const named = of.filter((id) => items.has(id));
    const asked = named.length > 0 ? named : first === undefined ? [] : [first];
    const field = `${JSON.stringify(name)}: ${JSON.stringify(said ?? value)}`;
    for (const id of asked) {
      const words = cut(id === name && said !== null ? said : field);
      // Each names the first of them, and that one the second, so that what is given for them is taken together.
      const other = asked.find((one, at) => one !== id && (at === 0 || id === asked[0]));
      back.set(id, [
        ...(back.get(id) ?? []),
        { code: "not_offered", words, ...(other === undefined ? {} : { other }) },
      ]);
    }
    if (++many === UNASKED.most) break;
  }
  for (const [id, unasked] of back) {
    const all = versions[id] ?? [];
    const last = all.at(-1);
    if (last === undefined) continue;
    // That it was left out is told by what stood in its place.
    versions[id] = [
      ...all.slice(0, -1),
      { ...last, read: last.read.filter(({ code }) => code !== "left_out"), unasked },
    ];
  }
}
/** Fills in what the reply left out and what can only be one thing by the answers beside it. */
function fillLeftOut(
  job: Job,
  items: ReadonlyMap<string, ReadItem>,
  given: Map<string, JsonValue>,
  versions: { [id: string]: readonly Version[] },
): void {
  if (job.leftOut === undefined) return;
  for (const [id, { isSaid, kept, open }] of items) {
    const all = versions[id] ?? [];
    const last = all.at(-1);
    if (
      last === undefined ||
      last.value !== null ||
      last.unasked !== undefined ||
      isSaid ||
      kept.length > 0 ||
      open !== null
    )
      continue;
    const value = job.leftOut(id, given);
    if (value === null) continue;
    const repairs: Tally = { ...last.repairs };
    count(repairs, "empty_read");
    const filled: Version = { ...last, value, repairs, read: last.read.filter(({ code }) => code !== "left_out") };
    versions[id] = [...all.slice(0, -1), filled];
    given.set(id, value);
  }
}

function takeAnswers(
  job: Job,
  state: State,
  { purpose, way, asked }: NonNullable<State["waits"]>,
  reply: string,
): State {
  const elements = job.elements.filter(({ id }) => asked.includes(id));
  const read = readReply(reply, elements, purpose === "again");
  const versions = { ...state.versions };
  const held = [...state.held];
  const [best, before] = [valuesOf(job, state), findingsOf(job, state)];
  for (const [id, { value: given, repairs, findings, open, kept, isSaid }] of read.items) {
    const all: Tally = { ...repairs };
    const former = way === "told" || way === "narrow" ? best.get(id) : undefined;
    const faults = toTell(state, best, id, before.get(id));
    let [value, found, keeps] = [given, findings, null as number | null];
    if (value === null && !isSaid && kept.length > 0 && former !== undefined) {
      // It names what shows its answer, and doesn't write the answer again.
      keeps = state.chosen[id] ?? 0;
      [value, found] = [former, state.versions[id]?.[keeps]?.read ?? []];
    } else if (isFields(value) && former !== undefined) {
      // Only what was asked about is changed.
      const [stands, now] = [standing(former, faults), value];
      if (Object.entries(stands).some(([name, one]) => JSON.stringify(now[name]) !== JSON.stringify(one))) {
        keeps = state.chosen[id] ?? 0;
        value = { ...now, ...stands };
        found = found.filter(({ parts }) => !parts?.some((name) => Object.hasOwn(stands, name)));
      }
    }
    if (keeps !== null) count(all, "kept_as_it_stood");
    if (value !== null) {
      const mended = job.mend(id, value);
      value = mended.value;
      for (const one of mended.repairs) count(all, one);
    }
    versions[id] = [...(versions[id] ?? []), { try: state.try, value, repairs: all, read: found, open, keeps }];
    if (former !== undefined && JSON.stringify(value) === JSON.stringify(former))
      for (const one of faults)
        if (kept.length > 0 || one.isOnce === true)
          held.push({
            ...{ id, value: JSON.stringify(value), fault: faultOf(id, one) },
            at: kept.filter((at) => job.cite(at) !== null),
            isRefuted: one.isOnce === true ? one.isFirm === true : isRefuted(job, one, kept),
          });
  }
  // Of a reply without any usable answer nothing is filled in: it would be better than none, and nobody gave it.
  if ([...read.items.values()].some(({ value }) => value !== null)) {
    const given = new Map(best);
    for (const id of read.items.keys()) {
      const value = versions[id]?.at(-1)?.value ?? null;
      if (value !== null) given.set(id, value);
    }
    markUnasked(job, read.items, read.strays, given, versions);
    fillLeftOut(job, read.items, given, versions);
  }
  const now: State = { ...state, versions, held };
  const { chosen, better } = choose(job, now, asked);
  return askAgain(job, withRound(job, now, chosen, better, { ...read.repairs }));
}

/** Takes the reply to the question that came after the tries. */
function takeLater(job: Job, state: State, tried: Ended, reply: string): State {
  const stood = valuesOf(job, state);
  const read = readReply(reply, job.later?.asks(stood)?.elements ?? [], false);
  const versions = { ...state.versions };
  const given = new Map<string, JsonValue>();
  const beside = new Map<string, JsonValue>();
  const repairs: Tally = { ...read.repairs };
  const unusable: string[] = [];
  // One to which nothing was said stays as it stood, and that is no fault.
  for (const [id, { value: said, repairs: own, findings, open, isSaid }] of read.items) {
    if (said === null) {
      if (isSaid) unusable.push(id);
      continue;
    }
    const mended = job.mend(id, said);
    const all: Tally = { ...own };
    for (const one of mended.repairs) count(all, one);
    given.set(id, mended.value);
    const before = versions[id];
    if (before === undefined) {
      countAll(repairs, all);
      beside.set(id, mended.value);
    } else
      versions[id] = [
        ...before,
        { try: state.try, value: mended.value, repairs: all, read: findings, open, keeps: null },
      ];
  }
  const now: State = { ...state, versions };
  let { chosen } = state;
  const better: string[] = [];
  const weigh = (one: Chosen) => weightOf([...findingsOf(job, now, one).values()].flat().filter(isFlawed));
  for (const together of job.later?.takes(stood, given, unusable) ?? []) {
    // Only what this reply answered can take a place.
    if (!together.every((id) => versions[id]?.at(-1)?.try === state.try)) continue;
    const other = { ...chosen, ...Object.fromEntries(together.map((id) => [id, (versions[id]?.length ?? 1) - 1])) };
    if (isBetter(weigh(chosen), weigh(other))) continue;
    chosen = other;
    better.push(...together);
  }
  return { ...withRound(job, now, chosen, better, repairs, Object.fromEntries(beside)), ended: tried };
}

export function take(job: Job, state: State, message: string, reply: string): State {
  if (state.waits === null || message !== idOf(state)) return state;
  return state.tried === null ? takeAnswers(job, state, state.waits, reply) : takeLater(job, state, state.tried, reply);
}
