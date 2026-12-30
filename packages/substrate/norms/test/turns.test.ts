// Runs in workerd, by themselves, the cases of the days on which it may turn whether a norm was in force.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/turns.cases.ts", import.meta.url));
