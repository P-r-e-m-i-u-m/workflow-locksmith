import { Command } from "commander";
import pc from "picocolors";
import { audit } from "./audit.js";
import { parseThreshold, renderMarkdown, renderText, shouldFail } from "./report.js";

const program = new Command()
  .name("workflow-locksmith")
  .description("Audit GitHub Actions workflows for supply-chain risks.")
  .option("--path <path>", "Repository path to scan", ".")
  .option("--format <format>", "Output format: text, markdown, or json", "text")
  .option("--fail-on <level>", "Exit non-zero at or above: low, medium, high, critical, never", "high")
  .parse(process.argv);

const options = program.opts<{ path: string; format: "text" | "markdown" | "json"; failOn: string }>();

try {
  const summary = await audit({ path: options.path });
  const output =
    options.format === "json" ? JSON.stringify(summary, null, 2) :
    options.format === "markdown" ? renderMarkdown(summary) :
    renderText(summary);

  const color = summary.level === "critical" ? pc.red : summary.level === "high" ? pc.magenta : summary.level === "medium" ? pc.yellow : pc.green;
  console.log(options.format === "text" ? color(output) : output);

  const threshold = parseThreshold(options.failOn);
  if (shouldFail(summary.level, threshold)) {
    process.exitCode = 1;
  }
} catch (error) {
  console.error(pc.red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 2;
}
