// Starting the docket, and the slot by which the published editions answer it.
import type * as Contract from "../contract.ts";
import type { PublicDocket } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

export const startPublicDocket: typeof Contract.startPublicDocket = (start) =>
  new Kernel(start) as unknown as PublicDocket;

export const registerEditions: typeof Contract.registerEditions = (docket, editions) =>
  Kernel.of(docket).answerBy(editions) ? accept(true) : refuse("editions_registered");
