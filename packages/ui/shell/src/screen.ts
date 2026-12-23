// A screen as the shell holds it.

import type { AnyScreen, Screen } from "../contract.ts";

/** What a screen reads, by name, and what it remembers, once their types no longer matter. */
export type HeldScreen = Screen<Record<string, unknown>, object>;

export const defineScreen = <R, M>(screen: Screen<R, M>): AnyScreen => screen as unknown as AnyScreen;
export const heldScreen = (screen: AnyScreen): HeldScreen => screen as unknown as HeldScreen;
