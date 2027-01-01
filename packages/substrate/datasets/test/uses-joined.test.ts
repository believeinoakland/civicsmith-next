// Runs in workerd, by itself, the case of a frozen table of uses of which one event was joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uses-joined.cases.ts", import.meta.url));
