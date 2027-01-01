import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-joined.cases.ts", import.meta.url));
