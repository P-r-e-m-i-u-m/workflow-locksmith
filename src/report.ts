import type { AuditSummary, RiskLevel } from "./types.js";

export function renderText(summary: AuditSummary): string {
  const lines = [
    `Workflow Locksmith: ${summary.level.toUpperCase()} (${summary.score}/100)`,
    `Workflows scanned: ${summary.workflowCount}`,
    `Findings: ${summary.findings.length}`,
    ""
  ];

  if (summary.findings.length === 0) {
    lines.push("No workflow supply-chain findings.");
    return lines.join("\n");
  }

  for (const finding of summary.findings) {
    lines.push(`[${finding.level.toUpperCase()}] ${finding.title}`);
    lines.push(`  File: ${finding.file}`);
    if (finding.job) lines.push(`  Job: ${finding.job}`);
    if (finding.step) lines.push(`  Step: ${finding.step}`);
    lines.push(`  ${finding.detail}`);
    lines.push(`  Fix: ${finding.recommendation}`);
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

export function renderMarkdown(summary: AuditSummary): string {
  const rows = summary.findings.map((finding) => [
    finding.level,
    finding.ruleId,
    escapePipes(finding.title),
    `\`${finding.file}\``,
    escapePipes(finding.recommendation)
  ]);

  return [
    "# Workflow Locksmith Report",
    "",
    `**Risk:** ${summary.level.toUpperCase()} (${summary.score}/100)`,
    "",
    `Scanned ${summary.workflowCount} workflow file(s). Found ${summary.findings.length} issue(s).`,
    "",
    "| Level | Rule | Finding | File | Recommendation |",
    "| --- | --- | --- | --- | --- |",
    ...(rows.length ? rows.map((row) => `| ${row.join(" | ")} |`) : ["| low | none | No findings | - | Review normally |"])
  ].join("\n");
}

export function shouldFail(level: RiskLevel, threshold: RiskLevel | "never"): boolean {
  if (threshold === "never") return false;
  return rank(level) >= rank(threshold);
}

export function parseThreshold(value: string): RiskLevel | "never" {
  const normalized = value.toLowerCase();
  if (normalized === "low" || normalized === "medium" || normalized === "high" || normalized === "critical" || normalized === "never") {
    return normalized;
  }
  throw new Error("fail-on must be low, medium, high, critical, or never");
}

function rank(level: RiskLevel): number {
  return { low: 1, medium: 2, high: 3, critical: 4 }[level];
}

function escapePipes(value: string): string {
  return value.replaceAll("|", "\\|");
}
