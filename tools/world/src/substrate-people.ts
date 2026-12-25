import type { People } from "@civicsmith/substrate-people";
import { organisationsOf } from "./substrate-organisations.ts";
import type { World } from "./world.ts";

/** The handle of `substrate/people`: organisations' own, while people only passes that package's items on. */
export const peopleOf: (w: World) => People = organisationsOf;
