import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/imports.cases.ts", import.meta.url));
