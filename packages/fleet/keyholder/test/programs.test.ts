import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/programs.cases.ts", import.meta.url));
