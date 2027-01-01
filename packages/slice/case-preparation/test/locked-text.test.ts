import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked-text.cases.ts", import.meta.url));
