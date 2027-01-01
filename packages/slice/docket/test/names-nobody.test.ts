// Runs the case of an edition that names nobody, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/names-nobody.cases.ts", import.meta.url));
