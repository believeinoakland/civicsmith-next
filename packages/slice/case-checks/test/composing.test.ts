import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/composing.cases.ts", import.meta.url));
