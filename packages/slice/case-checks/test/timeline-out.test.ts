import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/timeline-out.cases.ts", import.meta.url));
