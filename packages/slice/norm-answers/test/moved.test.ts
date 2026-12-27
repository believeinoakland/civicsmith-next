import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moved.cases.ts", import.meta.url));
