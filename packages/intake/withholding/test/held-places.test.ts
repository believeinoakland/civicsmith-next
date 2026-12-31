import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/held-places.cases.ts", import.meta.url));
