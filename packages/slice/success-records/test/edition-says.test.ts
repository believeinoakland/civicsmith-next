import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/edition-says.cases.ts", import.meta.url));
