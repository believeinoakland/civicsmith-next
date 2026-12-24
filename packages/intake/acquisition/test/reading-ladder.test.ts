import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reading-ladder.cases.ts", import.meta.url));
