// What the cases share: ops called by a caller named, as another package would; questions asked, with evidence and
// accounts of it; a flow declared and documents placed in it; and time let pass, with what falls due run on the way.
import assert from "node:assert/strict";
import {
  beginUpload,
  CAPTURE_PACKAGE,
  captureAddress,
  expungeDocument as expungeDocumentOp,
  finishUpload,
  putUploadPart,
} from "@civicsmith/intake-capture";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import { type Answer, type CallContext, call, type Nature, type Op, serve } from "@civicsmith/kernel-ops";
import { restrictBundles } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { attestText, markCitable, readContent } from "@civicsmith/slice-content";
import { citeLeg, moveVersion, openQuestion, readQuestion, writeVersion } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareProgression, placeInStage } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { really } from "./time.ts";
import { type CallerName, id, type Options, SECOND, TIPS, value, world as wire } from "./world.ts";

export * from "./time.ts";
export { actor, type CallerName, DUES, id, MINE, TIPS, value } from "./world.ts";
export type { CasesEnv };

export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Refusal = { readonly ok: false; readonly code: string; readonly items?: readonly string[] };
type Who = CallerName | CallContext;

/** A member's own words, which no machine drafted. */
export const own = (words: string): C.Wording => ({ words, drafted: null });
export const PAGE = { after: null, limit: 200 } as const;
export const NO_SCOPE = { about: [], from: null, to: null } as const;
export const DRAFTED = { draft: `draft-${"0".repeat(32)}`, edited: false } as unknown as NonNullable<
  C.Wording["drafted"]
>;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await wire(state, env, options);
  const { clock, ops, above, as } = w;

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    const ctx = typeof who === "string" ? await as(who) : who;
    const answer = (await call(above, ctx, op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<T> {
    // Each act has an instant and a storage operation of its own, as acts in production do.
    clock.advance(SECOND);
    await really(0);
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** The code an op refuses with, or "accepted". */
  async function refused<A, T extends JsonValue, K extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<string> {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  }
  /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
  async function atDoor(who: CallerName, op: string, args: unknown): Promise<string> {
    const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
    return answer.ok ? "accepted" : answer.code;
  }

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 80): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      const alarm = w.alarm();
      // What another package did arms nothing here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      const report = await fire(w.scheduler);
      if (report.threw.length > 0) assert.fail(`a consumer threw: ${JSON.stringify(report.threw)}`);
    }
  }

  // ---- what the record holds ----

  /** A text a member brought in, scanned and read. */
  async function read(text: string, who: CallerName = "ann"): Promise<Id<string>> {
    const body = new TextEncoder().encode(`${text}\n`);
    const { upload } = await done(who, beginUpload, {
      sha256: sha256(body),
      bytes: body.length,
      name: "letter.txt",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    } as never);
    await done(who, putUploadPart, { upload, index: 0, bytes: body });
    const { document } = await done(who, finishUpload, { upload });
    await settle();
    return document;
  }
  /** Has a member capture an address, which answers so, and answers the document. */
  async function fetched(address: string, text: string, who: CallerName = "ann"): Promise<Id<string>> {
    w.pages.set(address, { type: "text/plain", body: new TextEncoder().encode(text) });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      archiveSave: "declined",
      signIn: null,
    } as never);
    if (outcome.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    await settle();
    return id(outcome.document);
  }
  /** Limits a document to projects by the record alone, as one given in confidence is. */
  async function limit(document: string, restrictedTo: readonly Id<string>[]): Promise<void> {
    const ctx = await as("ann");
    const asked = { bundles: [id(document)], restrictedTo, projects: [...ctx.sight.projects] as Id<string>[] };
    const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
    const { store, record } = w.capture;
    value(
      transact(store, by, (tx) => restrictBundles(record, tx, ctx, { ...asked, reason: "it was given in confidence" })),
    );
  }
  const expungeDocument = (document: string, ground: string = "unlawful_to_hold"): Promise<unknown> =>
    done("ann", expungeDocumentOp, { document, ground: { ground }, reason: "Nobody may hold it." } as never);
  const entity = async (kind: string, label: string): Promise<string> =>
    (await done("ann", createEntity, { kind, label, aliases: [] })).entity;

  // ---- questions ----

  /** Asks a question of the team, or in a hidden project, where nobody outside it sees it. */
  const question = async (words: string, given: Partial<ArgsOf<typeof openQuestion>> = {}): Promise<Id<"INQ">> =>
    (
      await done("ann", openQuestion, {
        question: words,
        project: null,
        about: [],
        requirement: null,
        acknowledged: [],
        drafted: null,
        ...given,
      })
    ).question;
  const cite = async (asked: string, document: string, role: "supports" | "cuts_against" = "supports") =>
    (
      await done("ann", citeLeg, {
        question: asked,
        rests: { document, place: null },
        role,
        stated: { capture: null, connection: null },
        hunch: false,
        note: null,
        drafted: null,
        limited: false,
      })
    ).leg.leg;
  /** Writes an account of a question's live legs, and has it accepted unless told otherwise. */
  async function version(
    asked: string,
    name: string,
    given: { claim?: string | null; accept?: boolean; who?: CallerName } = {},
  ) {
    const { claim = "It was not paid.", accept = true, who = "ann" } = given;
    const { basis, seen } = await done(who, readQuestion, { question: asked });
    await done(who, writeVersion, {
      question: asked,
      seen,
      derivedFrom: null,
      name,
      description: "the account as it stands",
      claim,
      legs: basis.legs.map((one) => one.leg),
      grounds: [],
      regroupedWhy: null,
      drafted: null,
    });
    if (accept) await move(asked, name, "accepted");
  }
  const move = (asked: string, name: string, to: "accepted" | "rejected"): Promise<unknown> =>
    done("ann", moveVersion, { question: asked, version: name, to, reason: "It is how it stands." });

  // ---- a declared flow ----

  /** Declares a flow of two stages that an entity goes through. */
  const flow = (key: string, stages: readonly string[] = ["ordered", "paid"]): Promise<unknown> =>
    done("ann", declareProgression, {
      key,
      name: key,
      follows: ["contract", "body"],
      stages: stages.map((stage) => ({
        key: stage,
        name: stage,
        after: [],
        holds: "any",
        timing: null,
        required: "always",
      })),
      basis: null,
      revises: null,
    } as never);
  const place = (progression: string, of: string, stage: string, item: string): Promise<unknown> =>
    done("ann", placeInStage, { progression, entity: of, stage, item });

  // ---- the project ----

  const page = (who: CallerName = "bo", project: string = TIPS) => done(who, C.readProject, { project });
  /** States what a project sets out to establish, and answers it. */
  const objective = async (
    words = "Whether the port paid.",
    given: Partial<ArgsOf<typeof C.stateObjective>> = {},
    who: CallerName = "bo",
  ) =>
    (
      await done(who, C.stateObjective, {
        project: TIPS,
        statement: own(words),
        scope: NO_SCOPE,
        reason: null,
        acknowledged: [],
        was: null,
        ...given,
      })
    ).objective;
  /** Has a project ask for needs, over whatever condition it has. */
  const condition = async (
    needs: readonly C.Need[],
    given: Partial<ArgsOf<typeof C.setCondition>> = {},
    who: CallerName = "bo",
  ) => {
    const project = given.project ?? TIPS;
    const { last } = await page(who, project);
    return done(who, C.setCondition, {
      project,
      needs: needs as never,
      reason: "It would settle it.",
      acknowledged: [],
      was: last.condition,
      ...given,
    });
  };
  const draw = async (asked: string, who: CallerName = "bo", project: string = TIPS) =>
    (await done(who, C.drawOn, { project, question: asked })).stance;
  const stance = (asked: string, who: CallerName = "bo", project: string = TIPS) =>
    done(who, C.readStance, { project, question: asked, ...PAGE });
  const lastAct = async (asked: string, project: string = TIPS): Promise<string> =>
    (await stance(asked, "ann", project)).stance.act;
  /** Concludes for a project on a version, over the last act on its stance. */
  const conclude = async (
    asked: string,
    name: string,
    given: Partial<ArgsOf<typeof C.conclude>> = {},
    who: CallerName = "bo",
  ) =>
    (
      await done(who, C.conclude, {
        project: TIPS,
        question: asked,
        version: name,
        falsifier: { none: true },
        falsifierDrafted: null,
        comment: null,
        was: await lastAct(asked, given.project ?? TIPS),
        ...given,
      })
    ).stance;
  /** A question with a document cited to it, an accepted account of it, and a project that draws on it. */
  async function evidenced(
    words: string,
    project: string = TIPS,
  ): Promise<{ readonly asked: Id<"INQ">; readonly document: Id<string> }> {
    const document = await fetched(
      `https://city.example.org/${sha256(words).slice(0, 12)}`,
      `What a clerk wrote of: ${words}`,
    );
    // Attested, it is as well established as a document on the city's own site can be.
    const { address } = await done("ann", markCitable, { document, place: null, quote: null } as never);
    const { text } = await done("ann", readContent, { document, address });
    const shown = "digest" in text ? text.digest : "";
    await done("ann", attestText, { document, address, shown, compared: "I read it beside the original." });
    const asked = await question(words, { about: [{ document }] });
    await cite(asked, document);
    await version(asked, "first");
    await draw(asked, "ann", project);
    return { asked, document };
  }

  /** A statement that has what somebody says read with scrutiny, in force in a project's lens. */
  async function scrutiny(project: string): Promise<{ readonly set: string; readonly statement: string }> {
    const statement = {
      id: null,
      kind: "scrutiny",
      effect: null,
      subject: await entity("body", "Harbor Board"),
      text: "Read this body's words beside the record.",
      justification: "They were revised twice.",
      citations: [],
      overrides: null,
      locked: false,
      measure: null,
      drafted: { text: null, justification: null },
    };
    const content = {
      title: "How we read",
      opening: null,
      statements: [statement],
      doesNotEnforce: "It checks no headline.",
      source: null,
      drafted: { title: null, opening: null, doesNotEnforce: null },
    };
    const { set } = await done("ann", createBiasSet, { project, content, standsAt: "proposed" } as never);
    await done("ann", moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." } as never);
    await done("ann", adoptBiasSet, { set, revision: 1, project, reason: "It is how we work." } as never);
    return { set, statement: "s0001" };
  }

  /** What projects puts before a member now. */
  async function items(who: CallerName = "bo", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const found = producers.find((one) => one.producer.owner === C.PROJECTS_PACKAGE.name);
    if (found?.answered !== true) assert.fail(`not answered: ${JSON.stringify(found)}`);
    return found.items;
  }
  /** The names of what is put before a member, each kind with what it says. */
  const told = async (who: CallerName = "bo"): Promise<readonly string[]> =>
    (await items(who)).map((one) => `${one.kind.name}: ${one.summary.code}`).sort();

  /** The tables of this package that hold a text. */
  const keeps = (text: string): readonly string[] => {
    const { sql } = state.storage;
    return sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .flatMap(({ name }) => {
        if (/^(sqlite|_cf)_/.test(String(name))) return [];
        const rows = sql.exec(`SELECT * FROM "${name}"`).toArray();
        return rows.some((row) => JSON.stringify(row).includes(text)) ? [String(name)] : [];
      });
  };

  return {
    ...w,
    ask,
    done,
    refused,
    atDoor,
    settle,
    read,
    fetched,
    limit,
    expungeDocument,
    entity,
    question,
    cite,
    version,
    move,
    flow,
    place,
    page,
    objective,
    condition,
    draw,
    stance,
    lastAct,
    conclude,
    evidenced,
    scrutiny,
    items,
    told,
    keeps,
  };
}
