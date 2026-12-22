// Stands for `sigtool --info`: a signature file here says of itself what sigtool would, as `signed|<version>|<build time>`.

import { readFileSync } from "node:fs";

const [word, version, built] = readFileSync(process.argv[3] as string, "utf8")
  .trim()
  .split("|");
console.log(`Build time: ${built}\nVersion: ${version}\nSignatures: 10`);
if (word === "signed") console.log("Verification OK");
process.exit(word === "signed" ? 0 : 1);
