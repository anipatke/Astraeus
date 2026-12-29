// The copy-paste gate (O-121), part of `npm run lint`: jscpd over the same files as the Code Health duplication reading, failing above LIMIT percent of lines.
// Run alone: `npm run check:copy-paste`. It names the biggest repeats, so the fix is a shared helper, not a longer skip list.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** The most that may be repeated, in percent of lines: the health config's Good line for duplication (owner, 2026-12-29). */
const LIMIT = 3;
const project = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const at = process.argv.indexOf("--root");
const root = at === -1 ? project : resolve(process.argv[at + 1]);

/** The skip list is the health config's, so the gate and the board read the same files. */
function skipped() {
  const config = JSON.parse(readFileSync(join(project, ".savepoint/health/config.json"), "utf8"));
  const { args } = config.capabilities.find(({ capability }) => capability === "duplication");
  return args[args.indexOf("--ignore") + 1];
}

const out = mkdtempSync(join(tmpdir(), "copy-paste-"));
try {
  const jscpd = join(project, "node_modules/jscpd/run-jscpd.js");
  const args = [jscpd, "--reporters", "json", "--output", out, "--workers", "1", "--ignore", skipped(), "."];
  const run = spawnSync("node", args, { cwd: root, encoding: "utf8" });
  if (run.status !== 0) throw new Error(`jscpd exited with ${run.status}: ${run.stderr || run.stdout}`);
  const { statistics, duplicates } = JSON.parse(readFileSync(join(out, "jscpd-report.json"), "utf8"));
  const { percentage, duplicatedLines, lines } = statistics.total;
  if (!(lines > 0)) throw new Error(`no files read under ${root}`);
  console.log(`copy-paste: ${percentage.toFixed(2)}% (${duplicatedLines} of ${lines} lines), limit ${LIMIT}%`);
  if (percentage > LIMIT) {
    const place = ({ name, start }) => `${relative(root, resolve(root, name.replace(/:\w+$/, "")))}:${start}`;
    const biggest = duplicates.sort((a, b) => b.lines - a.lines).slice(0, 10);
    for (const { firstFile, secondFile, lines: count } of biggest)
      console.error(`  ${count} lines: ${place(firstFile)} and ${place(secondFile)}`);
    throw new Error("too much repeated code; share it instead (tests: packages/astraeus/tests/helpers)");
  }
} catch (error) {
  console.error(`copy-paste: ${error.message}`);
  process.exitCode = 1;
} finally {
  rmSync(out, { recursive: true });
}
