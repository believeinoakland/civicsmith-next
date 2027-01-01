// Starting renditions: what it registers with the packages below, every op provided, and its handle made.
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
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { RegistrationRefused, Renditions, RenditionsStart } from "../contract.ts";
import { howItTravels } from "./carrying.ts";
import { copiesConsumer } from "./consuming.ts";
import * as D from "./declare.ts";
import { forgetRenditions } from "./forget.ts";
import * as marks from "./marks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { originalShown } from "./sealing.ts";
import { saySoldText, soldTextSaid } from "./sold-text.ts";
import { RenditionsState } from "./state.ts";
import { translateContent } from "./translating.ts";
import { copyHolds } from "./unseen.ts";
import { ownSession, seenNow } from "./viewer.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startRenditions(
  start: RenditionsStart,
): Outcome<Renditions, RegistrationRefused | ProvisionCode, Detail> {
  const state = new RenditionsState(start);
  const handle: object = state;
  const renditions = handle as Renditions;
  const forgetting = registerDocumentForgetter(start.withholding, PACKAGE_NAME, (tx, document, ground, by, hold) => {
    const forgotten = forgetRenditions(renditions, tx, document, ground, by, hold);
    if (!forgotten.ok) throw new TypeError(`renditions: a document was not forgotten (${forgotten.code})`);
  });
  if (!forgetting.ok) return notRegistered("intake-withholding", forgetting.code);
  const consuming = registerConsumer(start.scheduler, copiesConsumer(state));
  if (!consuming.ok) return notRegistered("kernel-scheduler", consuming.code);
  const provided = provide(state, renditions);
  return provided === null ? accept(renditions) : refuse(provided);
}

const notRegistered = (name: string, packageCode: string) =>
  refuse("registration_refused", { package: `@civicsmith/${name}`, packageCode });

/** A guard of an act: whether the call, and the thing acted on, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, on: string) => C | null;
type Ran<T, C extends string> =
  { readonly ok: true; readonly value: T } | ({ readonly ok: false; readonly code: C } & Pick<OffendingItems, "facts">);

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: RenditionsState, renditions: Renditions): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];

  /** What of a refusal goes past an op: the thing acted on; what the act told of it; and of a document, or of the photo a
   *  mark is on, why it is out of use. */
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  const told = (ctx: CallContext, code: string, facts: OffendingItems["facts"], on: string): OffendingItems => {
    const document = marks.photoOf(state, on) ?? on;
    const heldFor = code === "document_not_in_use" ? (seenNow(state, ctx, document)?.heldFrom ?? null) : null;
    return {
      ...(heldFor === null ? {} : { heldFor }),
      ...(on === "" ? {} : { items: [on as Id<string>] }),
      ...(facts === undefined ? {} : { facts }),
    };
  };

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
            return code === null ? [] : [{ code, ...told(ctx, code, undefined, id) }];
          };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const code = refusedBy(ctx, thing);
        if (code !== null) return refuse(code, told(ctx, code, undefined, thing)) as Outcome<T, C, OffendingItems>;
        const answer = await run(ctx, args);
        return answer.ok
          ? answer
          : (refuse(answer.code, told(ctx, answer.code, answer.facts, thing)) as Outcome<T, C, OffendingItems>);
      },
      null,
      standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const session = (ctx: CallContext) => (ownSession(ctx) ? null : ("not_a_session" as const));
  const seen = (ctx: CallContext, document: string) =>
    seenNow(state, ctx, document) === null ? ("document_unknown" as const) : null;
  const onDocument = ({ document }: { readonly document: string }): string => document;

  op(D.translateContent, [session], onDocument, (ctx, args) => translateContent(state, ctx, args));
  op(D.photoMarks, [session], null, (ctx, args) => marks.photoMarks(state, ctx, args));
  op(D.markPhoto, [session, seen], onDocument, (ctx, args) => marks.markPhoto(state, ctx, args));
  op(
    D.withdrawMark,
    [session, (ctx, mark) => marks.whyNotUnmarked(state, ctx, mark)],
    ({ mark }) => mark,
    (ctx, args) => marks.withdrawMark(state, ctx, args),
  );
  op(D.soldTextSaid, [session], null, (ctx, args) => soldTextSaid(state, ctx, args));
  op(D.saySoldText, [session, seen], onDocument, (ctx, args) => saySoldText(state, ctx, args));
  op(D.howItTravels, [session], null, (ctx, args) => howItTravels(state, ctx, args));
  op(D.copyHolds, [session], null, (ctx, args) => copyHolds(state, renditions, ctx, args));
  op(D.originalShown, [session], null, (ctx, args) => originalShown(state, ctx, args));
  return refusals[0] ?? null;
}
