import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/question-gone.cases.ts", import.meta.url));
