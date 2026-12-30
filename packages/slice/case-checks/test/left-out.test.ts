import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/left-out.cases.ts", import.meta.url));
