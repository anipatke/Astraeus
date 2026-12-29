// The Code Health complexity reading (O-120): ESLint's `complexity`, the measure `npm run lint` enforces, for every function, in the 11-column CSV that Savepoint's
// `lizard-csv` provider reads (it accepts no other complexity format). The numbers are ESLint's, not lizard's: columns ESLint does not measure stay empty, and
// `.savepoint/health/config.json` names the instance `eslint`. Lizard misread TypeScript and TSX (199 for a function of a few lines) and missed about 100 functions over 10.
// Run: node --require ./tools/lint/use-typescript6.cjs tools/health/complexity-csv.mjs --out <file> [--root <folder>]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import tseslint from "typescript-eslint";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const flag = (name) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? undefined : process.argv[at + 1];
};

/** The scan's one skip list is the health config's; built folders are skipped at any depth. */
function skipped() {
  const config = JSON.parse(readFileSync(join(project, ".savepoint/health/config.json"), "utf8"));
  const { exclusions } = config.capabilities.find(({ capability }) => capability === "complexity");
  return ["**/node_modules/**", "**/dist/**", ...exclusions];
}

/** Every function under `root` as `{ file, line, name, score }`. A file ESLint cannot parse stops the run: a missing file would read as simple code. */
async function functionsOf(root) {
  const eslint = new ESLint({
    cwd: root,
    allowInlineConfig: false, // a disable comment must not hide a function
    overrideConfigFile: true,
    overrideConfig: [
      { ignores: skipped() },
      {
        files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
        languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
        rules: { complexity: ["error", 0] }, // 0: report every function, whatever its score
      },
    ],
  });
  const results = await eslint.lintFiles(["."]);
  return results.flatMap(({ filePath, messages }) =>
    messages.map(({ ruleId, line, message }) => {
      const file = relative(root, filePath);
      const read = ruleId === "complexity" ? /^(.*) has a complexity of (\d+)\./.exec(message) : null;
      if (read === null) throw new Error(`${file}:${line}: ${message}`);
      return { file, line, name: read[1], score: Number(read[2]) };
    }),
  );
}

const cell = (value) => `"${String(value).replaceAll('"', '""')}"`;
/** Columns: NLOC, CCN, tokens, parameters, length, location, file, function, long name, start, end. */
const row = ({ file, line, name, score }) =>
  ["", score, "", "", "", cell(`${name}@${line}@${file}`), cell(file), cell(name), cell(name), line, ""].join(",");

const root = resolve(flag("--root") ?? project);
const out = flag("--out");
try {
  if (out === undefined) throw new Error("--out <file> is needed");
  const functions = await functionsOf(root);
  if (functions.length === 0) throw new Error(`no functions found under ${root}`);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, `${functions.map(row).join("\n")}\n`);
  const highest = Math.max(...functions.map(({ score }) => score));
  console.log(`complexity (ESLint): ${functions.length} functions, highest ${highest}`);
} catch (error) {
  console.error(`complexity: ${error.message}`);
  process.exit(1);
}
