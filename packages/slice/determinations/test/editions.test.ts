import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/editions.cases.ts", import.meta.url));
