// Runs the cases of the team's own web domain inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/domain.cases.ts", import.meta.url));
