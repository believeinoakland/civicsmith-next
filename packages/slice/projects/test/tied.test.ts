import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tied.cases.ts", import.meta.url));
