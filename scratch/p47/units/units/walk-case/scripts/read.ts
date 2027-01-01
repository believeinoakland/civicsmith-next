import { readFileSync } from "node:fs";
import { copyAt } from "/home/user/walk-case/packages/e2e/journeys/here/places.ts";
import { member } from "./person.ts";
const copy = process.argv[2] ?? "";
const kept = JSON.parse(readFileSync(`${copyAt(copy)}/documents.json`, "utf8"));
const { norm } = await (await member(copy, "ann")).does<any>("read_norm_answers", { ...kept.act, portion: null });
console.log(copy, norm.reads);
