// Starting content: what it registers with the packages below, every op provided, and its handle made.
import { registerReadingListener } from "@civicsmith/intake-text";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerFileReferences, registerFocusReader, registerReleaseJudge } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type {
  CitedReader,
  CitedReaderRegistered,
  ContentStart,
  Contents,
  CopiesGivenInPart,
  PlaceFinding,
  RegistrationRefused,
} from "../contract.ts";
import * as attesting from "./attesting.ts";
import { howItTravels } from "./carrying.ts";
import { copiesConsumer } from "./consuming.ts";
import * as D from "./declare.ts";
import { forgetContent } from "./forget.ts";
import { OBSERVATION_TYPE } from "./ids.ts";
import { readingChanged } from "./listening.ts";
import { markCitable, proposeCitable } from "./making.ts";
import * as marks from "./marks.ts";
import { PACKAGE_NAME } from "./names.ts";
import * as observing from "./observing.ts";
import { accept, refuse } from "./outcome.ts";
import * as reads from "./reads.ts";
import { originalShown } from "./sealing.ts";
import { ContentState, fill } from "./state.ts";
import { newerCopiesOf } from "./surviving.ts";
import { translateContent } from "./translating.ts";
import * as typing from "./typing.ts";
import { ownSession, Viewer } from "./viewer.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startContent(
  start: ContentStart,
): Outcome<Contents, CopiesGivenInPart | RegistrationRefused | ProvisionCode, Detail> {
  const forCopies = [start.derived, start.capturing, start.scheduler].filter((given) => given !== undefined);
  if (forCopies.length === 1 || forCopies.length === 2) return refuse("copies_given_in_part");
  const state = new ContentState(start);
  const handle: object = state;
  const contents = handle as Contents;
  const registered = register(state, contents);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(contents) : refuse(provided);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: ContentState, contents: Contents): Detail | null {
  const { record, text, withholding } = state.given;
  const each: (readonly [string, () => Registered])[] = [
    ["kernel-record", () => registerReleaseJudge(record, OBSERVATION_TYPE, observing.releaseJudge(state))],
    // An account names nothing that a reader of it may not see: whom it relays is asked of the member as the team may
    // know them.
    ["kernel-record", () => registerFileReferences(record, OBSERVATION_TYPE, () => [])],
    ["kernel-record", () => registerFocusReader(record, OBSERVATION_TYPE, (_, keptTo) => accept(keptTo ?? []))],
    ["intake-text", () => registerReadingListener(text, (tx, changed) => readingChanged(state, tx, changed))],
    [
      "intake-withholding",
      () =>
        registerDocumentForgetter(withholding, PACKAGE_NAME, (tx, document, ground, by, hold) => {
          const forgotten = forgetContent(contents, tx, document, ground, by, hold);
          if (!forgotten.ok) throw new TypeError(`content: a document was not forgotten (${forgotten.code})`);
        }),
    ],
  ];
  if (state.isCopying)
    each.push(["kernel-scheduler", () => registerConsumer(state.copies().scheduler, copiesConsumer(state))]);
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

export const registerCited = (contents: Contents, reader: CitedReader): Outcome<true, CitedReaderRegistered> =>
  fill(contents, "cited", reader, "cited_reader_registered");

/** What of a refusal goes past an op: the thing acted on; what is wrong with a place; and why a document is out of use,
 *  `null` where it is not. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function told({ outside, facts }: PlaceFinding, on: string, heldFrom: string | null): OffendingItems {
  return {
    ...(heldFrom === null ? {} : { heldFor: heldFrom }),
    ...(on === "" ? {} : { items: [on as Id<string>] }),
    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
  };
}

/** What an op's run answers: a refusal may say what of it goes past the op. */
type Ran<T, C extends string> =
  { readonly ok: true; readonly value: T } | ({ readonly ok: false; readonly code: C } & PlaceFinding & OffendingItems);

/** A guard of an act: whether the call, and the thing acted on, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, on: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: ContentState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  const toldOf = (ctx: CallContext, code: string, refusal: PlaceFinding, on: string): OffendingItems =>
    told(refusal, on, code === "document_not_in_use" ? (new Viewer(state, ctx).document(on)?.heldFrom ?? null) : null);

  /** Provides an op whose guards are asked before it runs; one that acts on a thing is asked them of that thing by
   *  whoever wants to know what the act needs. */
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: readonly Guard<NoInfer<C>>[],
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Ran<T, NoInfer<C>>> | Ran<T, NoInfer<C>>,
  ): void => {
    const refusedBy = (ctx: CallContext, thing: string): C | null => {
      for (const guard of guards) {
        const code = guard(ctx, thing);
        if (code !== null) return code;
      }
      return null;
    };
    const standing: StandingCheck<C> | null =
      given.description.target === null
        ? null
        : async (ctx, id) => {
            const code = refusedBy(ctx, id);
            return code === null ? [] : [{ code, ...toldOf(ctx, code, {}, id) }];
          };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const code = refusedBy(ctx, thing);
        if (code !== null) return refuse(code, toldOf(ctx, code, {}, thing)) as Outcome<T, C, OffendingItems>;
        const answer = await run(ctx, args);
        return answer.ok
          ? answer
          : (refuse(answer.code, toldOf(ctx, answer.code, answer, thing)) as Outcome<T, C, OffendingItems>);
      },
      null,
      standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  // An op of a copy asks for what makes copies before any other guard, which could answer as if the act could be done.
  const copying = () => {
    state.copies();
    return null;
  };
  const session = (ctx: CallContext) => (ownSession(ctx) ? null : ("not_a_session" as const));
  const contributes = (ctx: CallContext) => (state.given.contribute(ctx) ? null : ("capability_missing" as const));
  const seen = (ctx: CallContext, document: string) =>
    new Viewer(state, ctx).document(document) === null ? ("document_unknown" as const) : null;
  const onDocument = ({ document }: { readonly document: string }): string => document;
  const onObservation = ({ observation }: { readonly observation: string }): string => observation;

  // ---- passages ----

  op(D.readContent, [], null, (ctx, args) => reads.readContent(state, ctx, args));
  op(D.contentOfDocument, [], null, (ctx, args) => reads.contentOfDocument(state, ctx, args));
  op(D.markCitable, [session, contributes, seen], onDocument, (ctx, args) => markCitable(state, ctx, args));
  op(D.proposeCitable, [], onDocument, (ctx, args) => proposeCitable(state, ctx, args));

  // ---- typing and attesting ----

  op(D.typePart, [session, contributes, seen], onDocument, (ctx, args) => typing.typePart(state, ctx, args));
  op(D.typingsOf, [], null, (ctx, args) => typing.typingsOf(state, ctx, args));
  op(D.attestText, [session, contributes], onDocument, (ctx, args) => attesting.attestText(state, ctx, args));
  op(
    D.withdrawAttestation,
    [
      session,
      (ctx, attestation) => (attesting.ownAttestation(state, ctx, attestation) === null ? "attestation_unknown" : null),
    ],
    ({ attestation }) => attestation,
    (ctx, args) => attesting.withdrawAttestation(state, ctx, args),
  );

  // ---- a passage in another language, and in a newer copy ----

  op(D.translateContent, [session], onDocument, (ctx, args) => translateContent(state, ctx, args));
  op(D.newerCopiesOf, [session], onDocument, (ctx, args) => newerCopiesOf(state, ctx, args));

  // ---- a member's own account ----

  op(D.recordObservation, [session, contributes], null, (ctx, args) => observing.recordObservation(state, ctx, args));
  op(D.readObservation, [], null, (ctx, args) => observing.readObservation(state, ctx, args));
  op(D.myObservations, [session], null, (ctx, args) => observing.myObservations(state, ctx, args));
  op(
    D.openObservation,
    [session, (ctx, observation) => observing.whyNotOpened(state, ctx, observation)],
    onObservation,
    (ctx, args) => observing.openObservation(state, ctx, args),
  );
  op(
    D.withdrawObservation,
    [session, (ctx, observation) => observing.whyNotWithdrawn(state, ctx, observation)],
    onObservation,
    (ctx, args) => observing.withdrawObservation(state, ctx, args),
  );
  op(
    D.expungeObservation,
    [
      session,
      contributes,
      (ctx, observation) => (new Viewer(state, ctx).observation(observation) === null ? "observation_unknown" : null),
    ],
    onObservation,
    (ctx, args) => observing.expungeObservation(state, ctx, args),
  );

  // ---- photos, and how a document travels ----

  op(D.photoMarks, [copying, session], null, (ctx, args) => marks.photoMarks(state, ctx, args));
  op(D.markPhoto, [copying, session, seen], onDocument, (ctx, args) => marks.markPhoto(state, ctx, args));
  op(
    D.withdrawMark,
    [copying, session, (ctx, one) => marks.whyNotUnmarked(state, ctx, one)],
    ({ mark: one }) => one,
    (ctx, args) => marks.withdrawMark(state, ctx, args),
  );
  op(D.originalShown, [session], null, (ctx, args) => originalShown(state, ctx, args));
  op(D.howItTravels, [copying, session], null, (ctx, args) => howItTravels(state, ctx, args));
  return refusals[0] ?? null;
}
