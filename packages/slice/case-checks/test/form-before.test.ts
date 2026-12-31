import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/form-before.cases.ts", import.meta.url));
