// What the cases do by hand: ask a question with nothing beside its words, and what `slice/citing` and an earlier
// Civicsmith would have written.
import { type Id, writeDocument } from "@civicsmith/kernel-grammar";
import { promote, readBundle } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import {
  type HeldLeg,
  type HeldQuestion,
  legKeyOf,
  openHeld,
  type QuestionId,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import { openQuestion, surfaceQuestion } from "../../contract.ts";
import { AI, value, type Who, type World } from "./world.ts";

export const ASKED = {
  question: "Was the harbor lease put to a vote?",
  project: null,
  about: [],
  requirement: null,
  acknowledged: [],
  drafted: null,
} as const;
type Asked = Partial<Record<keyof typeof ASKED, unknown>>;
export const asking = (w: World, who: Who, more: Asked = {}) =>
  w.ask(who, openQuestion, { ...ASKED, ...more } as never);
export const asked = async (w: World, who: Who, more: Asked = {}): Promise<QuestionId> =>
  value(await asking(w, who, more)).question;

/** Has the assistant raise a question from one document. */
export const surfacing = async (w: World, who: Who = AI, question: string = ASKED.question) =>
  w.ask(who, surfaceQuestion, {
    question,
    about: [],
    from: { instances: [await w.document(null)], why: "Two dates differ" },
  });
export const surfaced = async (w: World, who: Who = AI, question?: string): Promise<QuestionId> =>
  value(await surfacing(w, who, question)).question;

const contentOf = (document: Id<string>) =>
  ({ kind: "content", document, address: "a".repeat(64) }) as unknown as HeldLeg["target"];
const legOn = (target: HeldLeg["target"]): HeldLeg => {
  return {
    target,
    role: "supports",
    ground: null,
    stated: {},
    hunch: false,
    note: null,
    by: { by: "member", member: "ann" as never },
    at: "2026-12-01T00:00:00.000Z" as never,
    leg: legKeyOf(target, "supports"),
    drafted: null,
    applied: [],
    stood: { limited: null, startedBy: null, cited: null, through: [], compared: null },
  };
};
/** Cites a document, or another question, on a question, as a member's act of `slice/citing` does. */
export async function cited(w: World, who: Who, question: Id<string>, on?: QuestionId): Promise<HeldQuestion> {
  const ctx = await w.as(who);
  const target = on === undefined ? contentOf(await w.document(null)) : { kind: "inquiry" as const, inquiry: on };
  const live = { legs: [legOn(target)], grounds: [] };
  const act = { did: "leg_cited", said: {}, acknowledged: [] } as const;
  const before = await w.read(who, question);
  return w.act(ctx, (tx) => ({ ok: true, value: value(writeHeld(w.writing, tx, ctx, before, { live }, act)) }));
}
/** Divides a question of one leg into two that each take it. */
export async function divided(w: World, who: Who, question: Id<string>): Promise<void> {
  const ctx = await w.as(who);
  const whole = await cited(w, who, question);
  const { legs } = whole.live;
  w.act(ctx, (tx) => {
    const dividedInto = ["Was it on the agenda?", "Was it voted on?"].map((words) => {
      const part = {
        words,
        drafted: null,
        about: [],
        requirement: null,
        acknowledged: [],
        project: null,
        legs,
        surfaced: null,
        opened: null,
        dividedFrom: whole,
      };
      return { question: value(openHeld(w.writing, tx, ctx, part)).question.id, legs: legs.map(({ leg }) => leg) };
    });
    const act = { did: "divided", said: {}, acknowledged: [] } as const;
    return { ok: true, value: value(writeHeld(w.writing, tx, ctx, whole, { dividedInto }, act)) };
  });
}
/** A question as an earlier Civicsmith wrote it, which is read and never written. */
export async function fromEarlier(w: World): Promise<Id<string>> {
  const ann = await w.as("ann");
  const { fields } = value(readBundle(w.keeping.record, ann, await asked(w, "ann")));
  const focus = { ...fields, object_type: "focus", schema: "focus@1", current_state: "surfaced" };
  const { store, record, attributed } = w.keeping;
  const landed = transact(store, attributed, (tx) =>
    promote(record, tx, ann, {
      target: { create: "focus" as never, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [{ held: "inline", path: "bundle.md", text: writeDocument(focus as never, ""), sha256: null }],
      resolves: [],
    }),
  );
  return value(landed).bundle;
}
