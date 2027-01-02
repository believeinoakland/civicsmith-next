// Runs the case of a filing listed again that says otherwise whether it contests its edition, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/listed-otherwise.cases.ts", import.meta.url));
