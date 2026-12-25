// Starting: what is registered with other packages, every op provided, and the handle and the hold made; and the slots,
// filled after it.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type * as C from "../contract.ts";
import { forgetText } from "./clearing.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { LandingHold, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startText: typeof C.startText = (start) => {
  const state = new State(start);
  const text = state as object as C.TextKeeping;
  const registered = registerDocumentForgetter(start.withholding, PACKAGE_NAME, (tx, document, ground, by, hold) => {
    // A refusal is thrown, so that nothing of the document is removed.
    const forgot = forgetText(text, tx, document, ground, by, hold);
    if (!forgot.ok) throw new Error(`text: a document was not forgotten (${forgot.code})`);
  });
  if (!registered.ok)
    return refuse("registration_refused", { package: "intake/withholding", packageCode: registered.code });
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

export const registerRegisterFiles: typeof C.registerRegisterFiles = (text, holds) => {
  const state = State.of(text);
  if (state.registers !== null) return refuse("register_files_registered");
  state.registers = holds;
  return accept(true);
};
