import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moved-law.cases.ts", import.meta.url));
