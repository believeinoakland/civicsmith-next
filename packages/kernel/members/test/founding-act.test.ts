import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/founding-act.cases.ts", import.meta.url));
