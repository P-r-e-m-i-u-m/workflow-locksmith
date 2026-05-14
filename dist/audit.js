import { loadWorkflows } from "./scanner.js";
import { analyzeWorkflow } from "./rules.js";
const points = {
    low: 5,
    medium: 15,
    high: 30,
    critical: 50
};
export async function audit(options) {
    const workflows = await loadWorkflows(options.path);
    const findings = workflows.flatMap(analyzeWorkflow);
    const score = Math.min(100, findings.reduce((sum, finding) => sum + points[finding.level], 0));
    return {
        score,
        level: scoreToLevel(score, findings.some((finding) => finding.level === "critical")),
        workflowCount: workflows.length,
        findings
    };
}
export function scoreToLevel(score, hasCritical = false) {
    if (hasCritical || score >= 75)
        return "critical";
    if (score >= 45)
        return "high";
    if (score >= 15)
        return "medium";
    return "low";
}
//# sourceMappingURL=audit.js.map