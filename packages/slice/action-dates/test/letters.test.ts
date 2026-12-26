import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/letters.cases.ts", import.meta.url));
