// Runs in workerd, by itself, the case of who sees what rests on an event joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rest-joined.cases.ts", import.meta.url));
