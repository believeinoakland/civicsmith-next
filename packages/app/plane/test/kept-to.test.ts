import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept-to.cases.ts", import.meta.url));
