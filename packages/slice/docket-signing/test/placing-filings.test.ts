import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/placing-filings.cases.ts", import.meta.url));
