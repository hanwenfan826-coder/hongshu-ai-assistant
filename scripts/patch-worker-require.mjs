import { readFile, writeFile } from "node:fs/promises";

const handlerPath = ".open-next/server-functions/default/handler.mjs";
const marker = "/* OpenNext Workers ESM require bridge */";
const bridge = `${marker}
function require(specifier) {
  const getBuiltinModule = globalThis.process?.getBuiltinModule;
  if (typeof getBuiltinModule === "function") {
    const builtin = getBuiltinModule(specifier);
    if (builtin) return builtin;

    const normalized = specifier.startsWith("node:") ? specifier : \`node:\${specifier}\`;
    const normalizedBuiltin = getBuiltinModule(normalized);
    if (normalizedBuiltin) return normalizedBuiltin;
  }

  throw new Error(\`Unsupported dynamic require in Cloudflare Worker: \${specifier}\`);
}
`;

const source = await readFile(handlerPath, "utf8");

if (!source.includes(marker)) {
  await writeFile(handlerPath, `${bridge}${source}`, "utf8");
}
