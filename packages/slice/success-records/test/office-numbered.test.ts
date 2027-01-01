import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/office-numbered.cases.ts", import.meta.url));
