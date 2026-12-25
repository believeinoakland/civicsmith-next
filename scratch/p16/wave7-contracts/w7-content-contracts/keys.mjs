import { readFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
const groups = "razm7v,thpndn,9z1tka,t8dwf6,k8jkfx,p454x5,v61dms,wzpvt6,zk136v,jg5gxb,edp59j,660qhs,r1czn0,x6yftd,r1a66b".split(",");
const under = {};
for (const g of groups) { const t = execFileSync("node", ["tools/canon/cli/canon.mjs", "show", g, "--under"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8 }).split("These hold for them")[0]; under[g] = new Set([...t.matchAll(/^\s*([a-z0-9]{6})  +\w[\w-]* +/gm)].map((m) => m[1])); }
const cites = {}; for (const p of ["content", "renditions"]) cites[p] = new Set([...readFileSync(`${process.env.S}/slice-${p}.ts`, "utf8").matchAll(/^\s*\/\/ canon:(\w{6})/gm)].map((m) => m[1]));
for (const g of groups) console.log(g, under[g].size, "| content:", [...cites.content].filter((k) => under[g].has(k)).join(" "), "| renditions:", [...cites.renditions].filter((k) => under[g].has(k)).join(" "));
const all = new Set(groups.flatMap((g) => [...under[g]]));
for (const p of ["content", "renditions"]) console.log(p, "cites outside:", [...cites[p]].filter((k) => !all.has(k)).join(" "));
