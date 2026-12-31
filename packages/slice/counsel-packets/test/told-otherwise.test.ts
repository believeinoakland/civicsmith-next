import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-otherwise.cases.ts", import.meta.url));
