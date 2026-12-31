import { askHold } from "@civicsmith/kernel-store";
import { compositionDigest, type LegTarget } from "@civicsmith/slice-basis";
import {
  expungeHeld,
  type HeldAct,
  type HeldLeg,
  type HeldNext,
  type HeldOpening,
  type HeldQuestion,
  type HeldVersion,
  legKeyOf,
  openHeld,
  writeHeld,
} from "../../contract.ts";
import { value, world } from "./world.ts";

export type World = Awaited<ReturnType<typeof world>>;
export type Ctx = Awaited<ReturnType<World["as"]>>;

export const AT = "2026-12-01T00:00:00.000Z" as never;
export const QUESTION: HeldOpening = {
  words: "Was the harbor lease put to a vote?",
  drafted: null,
  about: [],
  requirement: null,
  acknowledged: [],
  project: null,
  legs: [],
  surfaced: null,
  opened: null,
  dividedFrom: null,
};
export const on = (target: LegTarget, more: Partial<HeldLeg> = {}): HeldLeg => {
  const role = more.role ?? "supports";
  return {
    target,
    role,
    ground: null,
    stated: {},
    hunch: false,
    note: null,
    by: { by: "member", member: "ann" },
    at: AT,
    leg: legKeyOf(target, role),
    drafted: null,
    applied: [],
    stood: { limited: null, startedBy: null, cited: null, through: [], compared: null },
    ...more,
  };
};
export const content = (document: string) =>
  ({ kind: "content", document, address: "a".repeat(64) }) as unknown as LegTarget;
export const onQuestion = (question: HeldQuestion, more: Partial<HeldLeg> = {}) =>
  on({ kind: "inquiry", inquiry: question.id }, more);
export const versionOf = (name: string, legs: readonly HeldLeg[], more: Partial<HeldVersion> = {}): HeldVersion => {
  const plain = {
    name,
    description: `The account ${name}`,
    claim: "It was not",
    derivedFrom: null,
    by: { by: "member", member: "ann" } as const,
    at: AT,
    regrouped: null,
    ...more,
  };
  const {
    state: _,
    moved: __,
    hidden: ___,
    drafted: ____,
    legLeftBehind: _____,
    suggested: ______,
    ...said
  } = {
    ...plain,
  } as HeldVersion;
  const bare = legs.map(({ leg: _, drafted: __, stood: ___, applied, ...leg }) => ({
    ...leg,
    applied: applied.map(({ statement, effect }) => ({ statement: `${statement.set}/${statement.statement}`, effect })),
  }));
  return {
    legs,
    grounds: [],
    digest: compositionDigest({ ...said, legs: bare, grounds: [] }),
    state: "considering",
    moved: null,
    hidden: false,
    drafted: null,
    legLeftBehind: false,
    suggested: null,
    ...plain,
  };
};

export const open = (w: World, ctx: Ctx, more: Partial<HeldOpening> = {}) =>
  w.act(ctx, (tx) => openHeld(w.writing, tx, ctx, { ...QUESTION, ...more }));
export const asked = (w: World, ctx: Ctx, more: Partial<HeldOpening> = {}): HeldQuestion =>
  value(open(w, ctx, more)).question;
export const write = (
  w: World,
  ctx: Ctx,
  question: HeldQuestion,
  did: HeldAct["did"],
  next: HeldNext = {},
  more: Partial<HeldAct> = {},
) => w.act(ctx, (tx) => writeHeld(w.writing, tx, ctx, question, next, { did, said: {}, acknowledged: [], ...more }));
export const wrote = (...given: Parameters<typeof write>): HeldQuestion => value(write(...given));

export const CONCLUSION = {
  claim: "It was not",
  falsifier: { stated: "Minutes that record a vote" },
  drafted: null,
  applied: [],
  lens: { project: null, lens: { inForce: false } },
  by: "" as never,
  at: AT,
  adopted: true,
} as const;
export const concludedOn = ({ name, digest }: HeldVersion): HeldNext => ({
  conclusion: { ...CONCLUSION, version: name, digest },
});
export const statement = (project: string | null) => ({
  statement: { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s1" } as never,
  effect: { did: "excluded" } as const,
  project: project as never,
  fingerprint: "f" as never,
  by: "bo" as never,
  at: AT,
});
export const wait = (name: string): HeldQuestion["waits"][number] => ({
  wait: name as never,
  what: "The clerk's answer",
  from: "The clerk",
  by: "2027-01-10",
  setBy: "" as never,
  setIn: null,
  looked: null,
  ended: null,
});
export const code = (outcome: { readonly ok: boolean; readonly code?: string }) => (outcome.ok ? "ok" : outcome.code);
export const SURFACED = { instances: [] as string[], why: "Two dates differ" };

/** Divides a question of one leg into two that each take it. */
export const divide = (w: World, ctx: Ctx, whole: HeldQuestion) =>
  w.act(ctx, (tx) => {
    const { legs } = whole.live;
    const dividedInto = ["Was it on the agenda?", "Was it voted on?"].map((words) => {
      const { question } = value(openHeld(w.writing, tx, ctx, { ...QUESTION, words, legs, dividedFrom: whole }));
      return { question: question.id, legs: legs.map(({ leg }) => leg) };
    });
    return writeHeld(w.writing, tx, ctx, whole, { dividedInto }, { did: "divided", said: {}, acknowledged: [] });
  });
export type Expunging = Parameters<typeof expungeHeld>[4];
export const expunged = (
  w: World,
  ctx: Ctx,
  question: HeldQuestion,
  places: Expunging["places"],
  ground: Expunging["ground"],
  suggestion: Expunging["suggestion"] = null,
  over: Parameters<typeof askHold>[1] = { form: "whole" },
) =>
  askHold(w.start.store, over, (hold) =>
    w.act(ctx, (tx) =>
      expungeHeld(w.writing, tx, ctx, question, { places, ground, reason: "Not ours to hold", hold, suggestion }),
    ),
  );
/** The tables, of any package, that hold a word anywhere. */
export const holding = (state: DurableObjectState, word: string): readonly string[] =>
  state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => !name.startsWith("_cf_"))
    .filter((name) => JSON.stringify(state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));
