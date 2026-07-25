import { readFile, writeFile } from "node:fs/promises";

const handlerPath = ".open-next/server-functions/default/handler.mjs";
const marker = "/* OpenNext node:crypto require patched for Workers ESM */";
const target = 'require("node:crypto")';
const replacement = 'process.getBuiltinModule("node:crypto")';

const source = await readFile(handlerPath, "utf8");

if (!source.includes(marker)) {
  if (!source.includes(target)) {
    throw new Error(`Expected ${target} in ${handlerPath}`);
  }

  const patched = source.replaceAll(target, replacement);
  await writeFile(handlerPath, `${marker}\n${patched}`, "utf8");
}
