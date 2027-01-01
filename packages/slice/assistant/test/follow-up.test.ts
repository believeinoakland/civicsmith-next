import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/follow-up.cases.ts", import.meta.url));
