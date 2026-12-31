import type { Job, Message, State } from "../contract.ts";

const unbuilt = (): never => {
  throw new Error("not built yet");
};
export const begin = (_: Job): State => unbuilt();
export const next = (_: Job, __: State): Message | null => unbuilt();
export const take = (_: Job, __: State, ___: string, ____: string): State => unbuilt();
