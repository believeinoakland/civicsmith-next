import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/office-alike.cases.ts", import.meta.url));
