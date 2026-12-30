import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taken-back.cases.ts", import.meta.url));
