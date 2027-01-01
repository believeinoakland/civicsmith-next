// Runs in workerd, by themselves, the cases of a duty's evidence whose event was joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/measured-joined.cases.ts", import.meta.url));
