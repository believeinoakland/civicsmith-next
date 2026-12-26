// The one table: how far this package has come with tying what came back to the step it was asked for. Everything in it is
// worked out from the actions, so it leaves with no copy and starts anew in one put back.
import { declareTable, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

/** A reply to be tied to a step, or that was (`TYING` of `state.ts` says how it moves); `tried`, when it was last tried.
 *  The row of no entry holds in `position` how far the feed of what happened to actions was read. `product` is what was
 *  given to `slice/steps`, so that the same is withdrawn. */
export const TYING: TableDeclaration = must(
  declareTable({
    name: "tying",
    mode: "mutable",
    key: ["entry"],
    purge: "clear",
    exportClass: "never",
    bundleColumn: "action",
    migrations: [
      {
        step: 1,
        statements: (t) => [
          sql`CREATE TABLE ${t} (entry TEXT PRIMARY KEY, action TEXT, step TEXT, product TEXT, state TEXT, tried TEXT, position INTEGER)`,
          sql`CREATE INDEX ${t}_by_state ON ${t} (state, tried)`,
        ],
      },
    ],
  }),
  "the table of what is tied to steps",
);
export const TABLES: readonly TableDeclaration[] = Object.freeze([TYING]);
