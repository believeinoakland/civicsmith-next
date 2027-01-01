import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/named-by-papers.cases.ts", import.meta.url));
