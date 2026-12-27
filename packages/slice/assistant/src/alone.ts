// What goes on with nobody there, and what is asked of an AI outside any run.

import { exploringConsumer } from "./exploring.ts";
import { finds, listsFinds, setFindAside, setsAside } from "./finds.ts";
import { testConnection, tests } from "./once.ts";
import { parseAccount, parseFinds, parseSetAside } from "./parsing.ts";
import { provides } from "./provides.ts";
import { standingConsumer } from "./standing.ts";
import { runsConsumer, wakesConsumer } from "./tending.ts";

export const ALONE = {
  ops: [
    provides(finds, parseFinds, listsFinds),
    provides(setFindAside, parseSetAside, setsAside),
    provides(testConnection, parseAccount, tests),
  ],
  consumers: [runsConsumer, wakesConsumer, standingConsumer, exploringConsumer],
} as const;
