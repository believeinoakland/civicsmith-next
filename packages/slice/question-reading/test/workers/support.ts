// What a test does in this package's world: it brings documents in, and asks, writes and reads questions by the keeper's
// own writer, as the packages above do.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import {
  type Arrival,
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { beginOwnBrowserFetch, OWN_BROWSER_COSTS } from "@civicsmith/intake-member-sign-ins";
import { expungeDocument, removePassage } from "@civicsmith/intake-withholding";
import { type GradeLetter, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type Answer, call, type Nature, type Op } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { askHold, transact } from "@civicsmith/kernel-store";
import { compositionDigest, type FrozenStrength, type LegTarget } from "@civicsmith/slice-basis";
import { attestText, contentNamed } from "@civicsmith/slice-content";
import {
  expungeHeld,
  type HeldAct,
  type HeldLeg,
  type HeldNext,
  type HeldOpening,
  type HeldQuestion,
  type HeldVersion,
  heldQuestion,
  openHeld,
  QUESTION_KEEPING_PACKAGE,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import {
  citableStill,
  judgeLeg,
  type LegShown,
  type LegToJudge,
  legRead,
  registerAcceptedFindings,
} from "../../contract.ts";
import { at, bytesOf, type CallerName, value } from "./callers.ts";
import type { World } from "./world.ts";

const statedOf = (bytes: Uint8Array, address: string, question: Id<string> | null): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "letter.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: { address } },
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question, project: null },
  limitedTo: null,
});
const BY = { component: QUESTION_KEEPING_PACKAGE.name, version: "1.0.0" };
/** A paragraph of a text, counted from zero. */
export const para = (n: number): JsonValue => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
export type More = Partial<Pick<HeldLeg, "hunch" | "note" | "stated" | "role" | "ground">>;

const frozen = (letter: GradeLetter): FrozenStrength => {
  const graded = { state: "graded", letter, sourceWithheld: false } as const;
  return { capture: graded, connection: graded, testimony: { state: "unrated", letter: null } };
};
export function using(w: World) {
  const { clock } = w;
  /** Each request is its own in production: a case lets the object commit between two. */
  const turn = (): Promise<void> => new Promise((resolve) => void setTimeout(resolve, 0));
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }> {
    await turn();
    const answer = (await call(w.above, await w.as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<T> {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** Runs what is due, until nothing is or the clock would have to move. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 80; i += 1) {
      const alarm = w.alarm();
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      await turn();
      assert.deepEqual((await fire(w.scheduler)).threw, [], "a consumer threw");
    }
  }
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 600; i += 1) {
      const alarm = w.alarm();
      if (alarm === null || alarm > until) break;
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      await turn();
      assert.deepEqual((await fire(w.scheduler)).threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }
  /** A text a member brought in, for a question or for none, that came from an address, scanned and read. */
  async function read(
    text: string,
    address = "https://port.example.org/letter",
    question: Id<string> | null = null,
    arrival: Arrival | null = null,
  ): Promise<Id<string>> {
    const body = bytesOf(text);
    const stated = statedOf(body, address, question);
    const { upload } = await done("ann", beginUpload, arrival === null ? stated : { ...stated, arrival });
    for (let i = 0; i * UPLOAD_PART_BYTES < body.length; i += 1) {
      const bytes = body.slice(i * UPLOAD_PART_BYTES, (i + 1) * UPLOAD_PART_BYTES);
      await done("ann", putUploadPart, { upload, index: i, bytes });
    }
    const { document } = await done("ann", finishUpload, { upload });
    await settle();
    return document;
  }
  /** A text that a member's own browser fetched, which nobody gave. */
  async function fetched(text: string, address: string): Promise<Id<string>> {
    const costsShown = [...OWN_BROWSER_COSTS];
    const { ticket } = await done("ann", beginOwnBrowserFetch, { address: address as never, costsShown });
    return read(text, address, null, { came: "own_browser", ticket, means: "saved_file", signedInAs: null });
  }
  /** Limits a document to projects by the record alone, as one given in confidence is. */
  async function limit(document: Id<string>, restrictedTo: readonly Id<string>[]): Promise<void> {
    const ctx = await w.as("ann");
    const projects = [...ctx.sight.projects] as Id<string>[];
    const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
    value(
      transact(w.captureStore, by, (tx) =>
        restrictBundles(w.captureRecord, tx, ctx, {
          bundles: [document],
          restrictedTo,
          projects,
          reason: "it was given in confidence",
        }),
      ),
    );
  }

  /** Removes a passage from a letter the team sent, whose words were of a document that a member expunges. */
  async function passageGone(letter: Id<string>): Promise<RemovedNote> {
    w.letters.add(letter);
    const of = await read("The words that were filled in.\n", "https://port.example.org/notes");
    const ground = { ground: "unlawful_to_hold" } as const;
    await done("ann", expungeDocument, { document: of, ground, reason: "It names a child." });
    await settle();
    // What is read in the very millisecond in which the copy takes the file's place counts as read in the copy.
    clock.advance(1000);
    const going = { document: letter as never, words: ["A letter, with ", { of }] };
    value(await removePassage(w.withholding, await w.as("scheduler"), going));
    return { went: "passage", document: letter, on: new Date(clock.now()).toISOString().slice(0, 10) };
  }

  const held = async (question: string, who: CallerName = "ann"): Promise<HeldQuestion> =>
    value(heldQuestion(w.held, await w.as(who), question));
  const opening = (over: Partial<HeldOpening> & Pick<HeldOpening, "words">): HeldOpening => ({
    drafted: null,
    about: [],
    requirement: null,
    acknowledged: [],
    project: null,
    legs: [],
    surfaced: null,
    opened: null,
    dividedFrom: null,
    ...over,
  });
  async function opened(who: CallerName, over: Parameters<typeof opening>[0]): Promise<HeldQuestion> {
    const ctx = await w.as(who);
    return value(
      transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) =>
        openHeld(w.writing, tx, ctx, opening(over)),
      ),
    ).question;
  }
  /** Asks a question, in a project or none. */
  const asked = (
    words: string,
    about: HeldOpening["about"] = [],
    project: Id<string> | null = null,
  ): Promise<HeldQuestion> => opened("ann", { words, about, project });
  /** A question the machine raises over the team's record, as nobody has asked it. */
  const surfaced = (words: string, about: HeldOpening["about"]): Promise<HeldQuestion> =>
    opened("team", { words, about, surfaced: { instances: [], why: "Two papers disagree." } });
  /** Divides a question into parts, each with the leg of its place, and answers them. */
  async function divided(question: string, words: readonly string[]): Promise<readonly HeldQuestion["id"][]> {
    clock.advance(1000);
    const ctx = await w.as("ann");
    const parent = value(heldQuestion(w.held, ctx, question));
    return value(
      transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) => {
        const taken = words.map((_, place) => parent.live.legs.slice(place, place + 1));
        const parts = words.map((one, place) => {
          const part = opening({ words: one, dividedFrom: parent, legs: taken[place] ?? [] });
          return value(openHeld(w.writing, tx, ctx, part)).question.id;
        });
        const dividedInto = parts.map((part, place) => ({
          question: part,
          legs: (taken[place] ?? []).map((leg) => leg.leg),
        }));
        const act = { did: "divided", said: { reason: "They are two." }, acknowledged: [] } as const;
        const done = writeHeld(w.writing, tx, ctx, parent, { state: "divided", dividedInto }, act);
        return done.ok ? { ok: true as const, value: parts } : done;
      }),
    );
  }
  async function write(question: string, next: HeldNext, act: Partial<HeldAct> & Pick<HeldAct, "did">) {
    clock.advance(1000);
    const ctx = await w.as("ann");
    return value(
      transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) =>
        writeHeld(w.writing, tx, ctx, value(heldQuestion(w.held, ctx, question)), next, {
          said: {},
          acknowledged: [],
          ...act,
        }),
      ),
    );
  }
  /** Judges a leg as an act does before its transaction, and answers the refusal, or `null`. */
  async function judged(question: HeldQuestion, leg: LegToJudge, limited = false, who: CallerName = "ann") {
    return await judgeLeg(w.reading, await w.as(who), question, leg, limited);
  }
  const cites = (target: LegTarget | { readonly document: string; readonly place: JsonValue | null }): LegToJudge => ({
    as: "cited",
    rests: "kind" in target ? { target: target as unknown as JsonValue } : target,
    role: "supports",
  });
  /** Cites something on a question, as the act does: judged, judged again within, and written. */
  async function cited(question: string, leg: LegToJudge, more: More = {}, limited = false): Promise<HeldLeg> {
    const ctx = await w.as("ann");
    const before = await held(question);
    const fit = value(await judged(before, leg, limited));
    const attribution = { producedBy: BY, actor: ctx.caller };
    const made = value(transact(w.keepingStore, attribution, (tx) => citableStill(w.reading, tx, ctx, before, fit)));
    const one: HeldLeg = {
      ground: null,
      stated: {},
      hunch: false,
      note: null,
      by: { by: "member", member: "ann" },
      at: new Date(clock.now() + 1000).toISOString() as HeldLeg["at"],
      drafted: null,
      applied: [],
      ...made,
      ...more,
    };
    const live = { ...before.live, legs: [...before.live.legs, one] };
    await write(
      question,
      { live },
      { did: "leg_cited", said: { on: { leg: one.leg, target: one.target, stood: one.stood } } },
    );
    return one;
  }
  /** Cites a leg of another question on this one, by an act that can wait for nothing. */
  async function carried(question: string, leg: HeldLeg): Promise<HeldLeg> {
    const ctx = await w.as("ann");
    const before = await held(question);
    const attribution = { producedBy: BY, actor: ctx.caller };
    const carrying = { carried: leg, limited: false };
    const made = value(
      transact(w.keepingStore, attribution, (tx) => citableStill(w.reading, tx, ctx, before, carrying)),
    );
    const one = { ...leg, ...made };
    const live = { ...before.live, legs: [...before.live.legs, one] };
    await write(
      question,
      { live },
      { did: "leg_cited", said: { on: { leg: one.leg, target: one.target, stood: one.stood } } },
    );
    return one;
  }
  /** A member's word that the text of a passage matches the page. */
  async function attested(leg: HeldLeg): Promise<void> {
    const { document, address } = leg.target as Extract<LegTarget, { readonly kind: "content" }>;
    const [piece] = contentNamed(w.contents, await w.as("ann"), [{ document, address }]);
    const { digest } = piece?.text as { readonly digest: string };
    await done("ann", attestText, { document, address, shown: digest, compared: "The page itself." });
  }
  const shown = async (question: string, leg: HeldLeg, who: CallerName = "ann"): Promise<LegShown> =>
    legRead(w.reading, await w.as(who), await held(question, who), null, leg.leg);
  /** Lets another team's findings stand for legs of any letter, where what a leg earns is shown elsewhere. */
  function accepting(): void {
    value(
      registerAcceptedFindings(w.reading, (target) => ({
        inForce: true,
        since: at(0),
        strength: frozen(target.finding.at(-1) as GradeLetter),
        claim: "The lease was void.",
      })),
    );
  }
  let papers = 0;
  /** A leg that is worth a letter on capture and on connection; of one limited, only those in the project may see it. */
  async function worth(
    question: string,
    letter: GradeLetter,
    more: Partial<HeldLeg> = {},
    limited: Id<string> | null = null,
  ): Promise<HeldLeg> {
    papers += 1;
    const imported = await read(`Their case ${papers}.\n`);
    if (limited !== null) await limit(imported, [limited]);
    const target: LegTarget = { kind: "imported_finding", imported, edition: 1, finding: `F-${letter}` };
    const leg = { ...cites(target), role: more.role ?? "supports" } as LegToJudge;
    return await cited(question, leg, more, limited !== null);
  }
  /** Puts legs into sets of reasons, by the places they were cited in. */
  async function group(question: string, sets: Readonly<Record<string, readonly HeldLeg[]>>): Promise<void> {
    const { live } = await held(question);
    const of = (leg: HeldLeg) =>
      Object.keys(sets).find((label) => sets[label]?.some((one) => one.leg === leg.leg)) ?? null;
    const when = at(w.clock.now());
    await write(
      question,
      {
        live: {
          legs: live.legs.map((leg) => ({ ...leg, ground: of(leg) })),
          grounds: Object.keys(sets).map((label) => ({
            label,
            assertedBy: "ann",
            at: when,
            statement: null,
            drafted: null,
          })),
        },
        structure: { by: "ann" as never, at: when },
      },
      { did: "legs_grouped" },
    );
  }
  /** Writes what the live basis holds now as an account of the question. */
  async function account(question: string, name: string, claim: string) {
    const before = await held(question);
    const when = at(w.clock.now());
    const frame = {
      ...before.live,
      name,
      description: "As it stands.",
      claim,
      derivedFrom: null,
      by: { by: "member", member: "ann" },
      at: when,
      regrouped: null,
    } as const;
    const version = {
      ...frame,
      digest: compositionDigest(frame as never),
      state: "considering",
      moved: null,
      hidden: false,
      drafted: null,
      legLeftBehind: false,
      suggested: null,
    } as const satisfies HeldVersion;
    await write(
      question,
      { versions: [...before.versions, version] },
      { did: "version_written", said: { version: name } },
    );
    return version;
  }
  /** Expunges an account of the question, and with it the reasons and earlier words of the question's past acts. */
  async function expunged(question: string, version: string): Promise<void> {
    clock.advance(1000);
    const ctx = await w.as("ann");
    const before = value(heldQuestion(w.held, ctx, question));
    const asked = {
      places: [{ at: "version", version }],
      ground: { ground: "confidential" },
      reason: "It names a child.",
      suggestion: null,
    } as const;
    value(
      await askHold(w.keepingStore, { form: "bundle", bundle: before.id }, (hold) =>
        transact(w.keepingStore, { producedBy: BY, actor: ctx.caller }, (tx) =>
          expungeHeld(w.writing, tx, ctx, before, { ...asked, hold }),
        ),
      ),
    );
  }
  /** Concludes a question on what its live basis holds now. */
  async function conclude(question: string, name: string, claim: string): Promise<HeldQuestion> {
    const version = await account(question, name, claim);
    const conclusion = {
      version: name,
      digest: version.digest,
      claim,
      falsifier: { stated: "A later vote." },
      drafted: null,
      applied: [],
      lens: { project: null, lens: { inForce: false } },
      by: "ann" as never,
      at: version.at,
      adopted: true,
    } as never as NonNullable<HeldQuestion["conclusion"]>;
    await write(question, { state: "concluded", conclusion }, { did: "concluded" });
    return await held(question);
  }
  return {
    ask,
    done,
    settle,
    pass,
    read,
    fetched,
    attested,
    limit,
    passageGone,
    held,
    asked,
    surfaced,
    divided,
    write,
    judged,
    cites,
    cited,
    carried,
    shown,
    accepting,
    worth,
    group,
    account,
    expunged,
    conclude,
  };
}
