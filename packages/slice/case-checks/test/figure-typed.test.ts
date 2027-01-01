import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/figure-typed.cases.ts", import.meta.url));
