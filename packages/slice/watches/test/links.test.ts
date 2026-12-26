import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/links.cases.ts", import.meta.url));
