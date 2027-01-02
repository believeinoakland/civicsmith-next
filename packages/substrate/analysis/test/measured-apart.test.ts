// Runs in workerd, by themselves, the cases of a duty's evidence whose event was joined to one withdrawn for somebody.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/measured-apart.cases.ts", import.meta.url));
