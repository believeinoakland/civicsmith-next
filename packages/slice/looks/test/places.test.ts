import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/places.cases.ts", import.meta.url));
