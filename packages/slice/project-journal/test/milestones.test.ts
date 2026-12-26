import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/milestones.cases.ts", import.meta.url));
