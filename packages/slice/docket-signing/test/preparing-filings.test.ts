import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/preparing-filings.cases.ts", import.meta.url));
