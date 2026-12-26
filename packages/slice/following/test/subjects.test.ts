import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/subjects.cases.ts", import.meta.url));
