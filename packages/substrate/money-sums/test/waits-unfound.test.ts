// Runs, in workerd and by itself, the case of what is told of the amounts that a contract's side waits between.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/waits-unfound.cases.ts", import.meta.url));
