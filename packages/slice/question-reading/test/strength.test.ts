import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/strength.cases.ts", import.meta.url));
