import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/several-papers.cases.ts", import.meta.url));
