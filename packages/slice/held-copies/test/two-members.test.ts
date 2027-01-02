import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/two-members.cases.ts", import.meta.url));
