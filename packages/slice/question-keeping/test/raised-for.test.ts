import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/raised-for.cases.ts", import.meta.url));
