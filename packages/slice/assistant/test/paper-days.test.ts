import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/paper-days.cases.ts", import.meta.url));
