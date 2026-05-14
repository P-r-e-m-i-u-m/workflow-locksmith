import * as core from "@actions/core";
import { audit } from "./audit.js";
import { parseThreshold, renderMarkdown, renderText, shouldFail } from "./report.js";
try {
    const path = core.getInput("path") || ".";
    const threshold = parseThreshold(core.getInput("fail-on") || "high");
    const summary = await audit({ path });
    const markdown = renderMarkdown(summary);
    core.info(renderText(summary));
    core.setOutput("risk-score", String(summary.score));
    core.setOutput("risk-level", summary.level);
    core.setOutput("findings", String(summary.findings.length));
    await core.summary.addRaw(markdown).write();
    if (shouldFail(summary.level, threshold)) {
        core.setFailed(`Workflow Locksmith blocked this run: ${summary.level} risk is at or above ${threshold}.`);
    }
}
catch (error) {
    core.setFailed(error instanceof Error ? error.message : String(error));
}
//# sourceMappingURL=index.js.map