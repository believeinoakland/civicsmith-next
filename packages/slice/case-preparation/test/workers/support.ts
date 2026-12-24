// What the cases share: ops called by a caller named, as another package would; questions asked, with evidence and
// accounts of it, and concluded on; drafts written, and taken as far as a case that is ready; and time let pass, with
// what falls due run on the way.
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
import {
  type DraftPart,
  type DraftSentenceAsked,
  readDraft,
  startDraft,
  writeDraft,
} from "@civicsmith/slice-case-drafts";
import { attestText, markCitable, readContent } from "@civicsmith/slice-content";
import { citeLeg, moveVersion, openQuestion, readQuestion, tieSubjects, writeVersion } from "@civicsmith/slice-inquiry";
import { conclude as conclude_, drawOn, readStance } from "@civicsmith/slice-projects";
import { createEntity } from "@civicsmith/substrate-entities";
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

export const PAGE = { after: null, limit: 200 } as const;
export const ON = { opens: "closed" } as const;

/** Parts of a draft by name, each in the form an op is given it, which its own parser reads. */
type Words = Readonly<Partial<Record<DraftPart, unknown>>>;
type Sentence = DraftSentenceAsked;
/** A sentence as a member gives one. */
export const says = (text: string, given: { readonly cites?: readonly object[]; readonly as?: Sentence["as"] } = {}) =>
  ({ text, cites: [], as: "own_reason", framedBy: null, ...given }) as Sentence;
export const onFinding = (question: string) => ({ to: "finding", question }) as const;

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

  /** Says that a question is about an entity too. */
  const about = (asked: string, entity_: string): Promise<unknown> =>
    done("ann", tieSubjects, {
      question: asked,
      tie: [{ entity: entity_ }],
      untie: [],
      reason: null,
      acknowledged: [],
    });

  // ---- the project ----

  const draw = async (asked: string, who: CallerName = "bo", project: string = TIPS) =>
    (await done(who, drawOn, { project, question: asked })).stance;
  const stance = (asked: string, who: CallerName = "bo", project: string = TIPS) =>
    done(who, readStance, { project, question: asked, ...PAGE });
  const lastAct = async (asked: string, project: string = TIPS): Promise<string> =>
    (await stance(asked, "ann", project)).stance.act;
  /** Concludes for a project on a version, over the last act on its stance. */
  const conclude = async (
    asked: string,
    name: string,
    given: Partial<ArgsOf<typeof conclude_>> = {},
    who: CallerName = "bo",
  ) =>
    (
      await done(who, conclude_, {
        project: TIPS,
        question: asked,
        version: name,
        falsifier: { stated: "Minutes that record a vote." },
        falsifierDrafted: null,
        comment: null,
        was: await lastAct(asked, given.project ?? TIPS),
        ...given,
      })
    ).stance;
  /** Has ann vouch that a document's text is what it says, having read it. */
  async function attest(document: string): Promise<void> {
    const { address } = await done("ann", markCitable, { document, place: null, quote: null } as never);
    const { text } = await done("ann", readContent, { document, address });
    const over = "digest" in text ? text.digest : "";
    await done("ann", attestText, { document, address, shown: over, compared: "I read it beside the original." });
  }
  /** A question with a page of the city's cited to it, an accepted account of it, and a project that draws on it. */
  async function evidenced(
    words: string,
    project: string = TIPS,
    page = `What a clerk wrote of: ${words}`,
  ): Promise<{ readonly asked: Id<"INQ">; readonly document: Id<string> }> {
    const document = await fetched(`https://city.example.org/${sha256(words).slice(0, 12)}`, page);
    // Attested, it is as well established as a document on the city's own site can be.
    await attest(document);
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

  // ---- a draft, and the case it would be ----

  const shown = (draft: string, who: CallerName = "ann", project: string = TIPS) =>
    done(who, readDraft, { project, draft });
  /** Writes parts of a draft, each over the stamp it has now. */
  async function write(draft: string, words: Words, who: CallerName = "ann", project: string = TIPS): Promise<void> {
    const { parts } = await shown(draft, who, project);
    const put = (Object.keys(words) as DraftPart[]).map((part) => ({
      part,
      words: words[part],
      over: parts[part].stamp,
      began: null,
    }));
    await done(who, writeDraft, { project, draft, parts: put as never });
  }
  /** A draft of a case on one finding, its words written and nothing of its evidence made ready. */
  async function drafted(question: string, project: string = TIPS, of: string | null = null): Promise<string> {
    const { draft } = await done("ann", startDraft, { project, case: of, title: "The harbor lease" });
    const fact = (text: string) => says(text, { cites: [onFinding(question)], as: "fact" });
    await write(
      draft,
      {
        addressed: { to: "the Port Board", for: "a public vote" },
        area: "Port and harbor",
        findings: [{ key: null, question, role: "relied_on" }],
        account: [fact("The lease was not paid.")],
        says: [fact("The lease was not paid.")],
        why_this_subject: [says("Nobody else was looking at it.")],
        scope: [says("It covers one lease.")],
        left_out: { sentences: [says("We left out what we could not check.")], exclusions: [] },
        acknowledgment: [says("We went in expecting carelessness.")],
        ...(of === null
          ? {}
          : {
              what_changed: [says("We read it again.")],
              left_out: { sentences: [says("What we could not check is left out again.")], exclusions: [] },
              acknowledgment: [says("We expected less this time.")],
            }),
      },
      "ann",
      project,
    );
    return draft;
  }
  const check = (draft: string, who: CallerName = "ann", project: string = TIPS) =>
    done(who, C.checkCase, { project, draft, ...ON });
  /** What a case still wants, by name. */
  const wants = async (draft: string, project: string = TIPS): Promise<readonly string[]> =>
    [...new Set((await check(draft, "ann", project)).wants.map(({ want }) => want))].sort();
  const faults = async (draft: string, project: string = TIPS): Promise<readonly string[]> =>
    [...new Set((await check(draft, "ann", project)).faults.map((one) => one.check))].sort();

  /** Does what a case still wants of its owner, as a member would who has looked at each. */
  async function ready(draft: string, project: string = TIPS): Promise<void> {
    const on = { project, draft };
    let after: string | null = null;
    do after = (await done("ann", C.readyEvidence, { ...on, after })).next;
    while (after !== null);
    for (const want of (await check(draft, "ann", project)).wants) {
      if (want.want === "credit" && want.for === "publishing")
        await done("ann", C.chooseCredit, {
          on: { ...on, for: "publishing" },
          credit: { level: "name" },
          reason: "I stand by it.",
        });
      if (want.want === "home_details_check") {
        const { shown: over } = await done("ann", C.homeDetails, { ...on, document: want.document });
        await done("ann", C.checkHomeDetails, {
          ...on,
          document: want.document,
          shown: over,
          notPersonal: [],
          marked: [],
        });
      }
      if (want.want === "self_attested_acknowledged")
        await done("ann", C.acknowledgeForCase, {
          ...on,
          shown: want.shown,
          of: { selfAttested: want.document, reason: "The city's own site shows it." },
        });
      if (want.want === "conflict_acknowledged")
        await done("ann", C.acknowledgeForCase, {
          ...on,
          shown: want.shown,
          of: { conflict: want.conflict, finding: want.finding },
        });
      if (want.want === "own_matter_stated")
        await done("ann", C.acknowledgeForCase, { ...on, shown: want.shown, of: { ownMatter: true } });
    }
  }
  /** Prepares a case as it was just checked. */
  async function prepare(draft: string, who: CallerName = "ann", project: string = TIPS) {
    const { over, faults: failing, wants: wanting } = await check(draft, who, project);
    assert.deepEqual({ failing, wanting }, { failing: [], wanting: [] });
    return done(who, C.prepareCase, { project, draft, ...ON, over, noUndeclaredTie: true });
  }
  /** A finding concluded on evidence, a draft of a case on it, and that case checked and held. */
  async function held(words = "Was the harbor lease paid?", project: string = TIPS) {
    const { asked, document } = await evidenced(words, project);
    await conclude(asked, "first", { project }, "ann");
    const draft = await drafted(asked, project);
    await ready(draft, project);
    return { asked, document, draft, prepared: await prepare(draft, "ann", project) };
  }
  /** Where a prepared case stands, as a package above asks. */
  const stands = (preparation: string, project: Id<string> = TIPS) =>
    C.heldStateOf(w.preparing, project, preparation as C.PreparationId);
  /** Why a prepared case is void, `null` for one that is not. */
  const voidedBy = (preparation: string, project: Id<string> = TIPS): readonly string[] | null => {
    const state = stands(preparation, project);
    return state?.is === "void" ? state.why : null;
  };

  /** What this package puts before a member now. */
  async function items(who: CallerName = "bo", limit = 100): Promise<readonly ReadItem[]> {
    const { producers } = value(await readItems(itemReader(w.catalog), await as(who), limit, new Promise(() => {})));
    const found = producers.find((one) => one.producer.owner === C.CASE_PREPARATION_PACKAGE.name);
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
    about,
    version,
    move,
    draw,
    stance,
    lastAct,
    conclude,
    attest,
    evidenced,
    shown,
    write,
    drafted,
    check,
    wants,
    faults,
    ready,
    prepare,
    held,
    stands,
    voidedBy,
    scrutiny,
    items,
    told,
    keeps,
  };
}
