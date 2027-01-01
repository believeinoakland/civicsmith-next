// Runs the cases of how a thing went while a hold stood inside workerd, where the store runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/went-while-held.cases.ts", import.meta.url));
