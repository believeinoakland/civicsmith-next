// The image's entry. It writes nothing out, whatever happens: what the engine and its pages say may hold addresses.

import { PORT } from "../src/wire.ts";
import { machines } from "./given.mts";
import { internet } from "./reach.mts";
import { serve } from "./serve.mts";

const { server, stop } = serve({
  // The user is made in the Dockerfile, and is not the one this program runs as.
  engine: { program: "/opt/chromium/chrome", user: { uid: 10_001, gid: 10_001 }, more: [] },
  network: internet,
  given: machines,
});
server.listen(PORT);

process.on("uncaughtException", () => process.exit(1));
process.on("unhandledRejection", () => process.exit(1));
// The platform gives a machine some minutes between this signal and its end.
process.once("SIGTERM", () => void stop().finally(() => process.exit(0)));
