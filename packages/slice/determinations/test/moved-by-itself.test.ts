import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moved-by-itself.cases.ts", import.meta.url));
