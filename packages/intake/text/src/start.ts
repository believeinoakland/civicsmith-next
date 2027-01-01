// Starting: what is registered with other packages, every op provided, and the handle and the hold made; and the slots,
// filled after it.
import { registerDocumentForgetter, registerPlaceJudge } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type LookNature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { besideRun } from "./beside.ts";
import { nameOutside, outsideOf, textKnown } from "./cited.ts";
import { forgetText } from "./clearing.ts";
import * as D from "./declare.ts";
import { linesRun, readRun } from "./reading.ts";
import { LandingHold, State } from "./state.ts";
import { pagesRun, picturesRun, readingsRun, triesRun, unreadRun } from "./unread.ts";
import { accept, refuse } from "./values.ts";

export const startText: typeof C.startText = (start) => {
  const state = new State(start);
  const text = state as object as C.TextKeeping;
  const registered = registerDocumentForgetter(
    start.withholding,
    D.PACKAGE_NAME,
    (tx, document, ground, by, hold, goes) => {
      // A refusal is thrown, so that nothing of the document is removed.
      const forgot = forgetText(text, tx, document, ground, by, hold, goes);
      if (!forgot.ok) throw new Error(`text: a document was not forgotten (${forgot.code})`);
    },
  );
  if (!registered.ok)
    return refuse("registration_refused", { package: "intake/withholding", packageCode: registered.code });
  registerPlaceJudge(start.withholding, (document, place) => {
    const known = textKnown(state, document);
    return known.ok && (outsideOf(state, known.value, place) !== null || nameOutside(text, document, place) !== null);
  });
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string>(
    op: Op<A, T, K, LookNature>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  for (const provided of [
    provide(D.unreadOf, PARSE.unreadOf, unreadRun),
    provide(D.picturesOf, PARSE.picturesOf, picturesRun),
    provide(D.pictureTriesOf, PARSE.pictureTriesOf, triesRun),
    provide(D.pagesOf, PARSE.pagesOf, pagesRun),
    provide(D.readingsOf, PARSE.readingsOf, readingsRun),
    provide(D.readText, PARSE.readText, readRun),
    provide(D.linesOf, PARSE.linesOf, linesRun),
    provide(D.besideText, PARSE.besideText, besideRun),
  ])
    if (!provided.ok) return refuse(provided.code);
  return accept({ text, landing: new LandingHold(state) as object as C.TextLanding });
};

export const registerTextIndex: typeof C.registerTextIndex = (text, index) => {
  const state = State.of(text);
  if (state.index !== null) return refuse("text_index_registered");
  state.index = index;
  return accept(true);
};

export const registerReadingListener: typeof C.registerReadingListener = (text, listener) => {
  const state = State.of(text);
  if (state.listener !== null) return refuse("reading_listener_registered");
  state.listener = listener;
  return accept(true);
};

export const registerKeptTexts: typeof C.registerKeptTexts = (text, kept) => {
  const state = State.of(text);
  if (state.kept !== null) throw new TypeError("text: what tells of texts kept inside the team is registered already");
  state.kept = kept;
};

export const registerRegisterFiles: typeof C.registerRegisterFiles = (text, holds, read) => {
  const state = State.of(text);
  if (state.registers !== null) return refuse("register_files_registered");
  state.registers = holds;
  state.read = read ?? null;
  return accept(true);
};
