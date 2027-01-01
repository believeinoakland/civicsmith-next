import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/whole-run.cases.ts", import.meta.url));
