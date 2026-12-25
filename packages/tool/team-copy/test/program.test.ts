// Runs the program against a Civicsmith whose export and restore are the real ones, which run in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taking.cases.ts", import.meta.url));
workersSuite(new URL("./workers/putting-back.cases.ts", import.meta.url));
workersSuite(new URL("./workers/complete.cases.ts", import.meta.url));
