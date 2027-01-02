import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-later.cases.ts", import.meta.url));
