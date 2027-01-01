import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/passage-follows.cases.ts", import.meta.url));
