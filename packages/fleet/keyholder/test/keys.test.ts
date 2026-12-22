import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/keys.cases.ts", import.meta.url));
