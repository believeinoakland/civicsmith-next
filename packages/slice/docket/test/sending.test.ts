import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sending.cases.ts", import.meta.url));
