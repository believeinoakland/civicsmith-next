import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/choosing.cases.ts", import.meta.url));
