import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/program.cases.ts", import.meta.url));
