import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/owed-filings.cases.ts", import.meta.url));
