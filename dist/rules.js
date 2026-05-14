const shaPattern = /^[a-f0-9]{40}$/i;
const broadPermissions = new Set(["write-all"]);
const sensitiveEvents = new Set(["pull_request_target"]);
export function analyzeWorkflow(workflow) {
    const findings = [];
    const root = asRecord(workflow.data);
    if (!root)
        return findings;
    checkWorkflowPermissions(workflow, root, findings);
    checkTriggers(workflow, root, findings);
    const jobs = asRecord(root.jobs);
    if (!jobs)
        return findings;
    for (const [jobName, jobValue] of Object.entries(jobs)) {
        const job = asRecord(jobValue);
        if (!job)
            continue;
        checkJobPermissions(workflow, jobName, job, findings);
        const steps = Array.isArray(job.steps) ? job.steps : [];
        steps.forEach((stepValue, index) => {
            const step = asRecord(stepValue);
            if (!step)
                return;
            const stepName = String(step.name ?? `step ${index + 1}`);
            checkActionPinning(workflow, jobName, stepName, step, findings);
            checkRunCommands(workflow, jobName, stepName, step, findings);
            checkCheckoutCredentials(workflow, jobName, stepName, step, findings);
        });
    }
    return findings;
}
function checkWorkflowPermissions(workflow, root, findings) {
    if (root.permissions === undefined) {
        findings.push({
            ruleId: "missing-top-level-permissions",
            level: "medium",
            title: "Missing top-level permissions",
            detail: "The workflow does not define a top-level permissions block, so it inherits repository defaults.",
            file: workflow.path,
            recommendation: "Set explicit least-privilege permissions, for example `permissions: contents: read`."
        });
        return;
    }
    if (typeof root.permissions === "string" && broadPermissions.has(root.permissions)) {
        findings.push({
            ruleId: "broad-workflow-permissions",
            level: "high",
            title: "Workflow uses broad permissions",
            detail: "`permissions: write-all` gives every job broad token access.",
            file: workflow.path,
            recommendation: "Replace `write-all` with the smallest permissions each workflow needs."
        });
    }
}
function checkJobPermissions(workflow, jobName, job, findings) {
    if (typeof job.permissions === "string" && broadPermissions.has(job.permissions)) {
        findings.push({
            ruleId: "broad-job-permissions",
            level: "high",
            title: "Job uses broad permissions",
            detail: "`permissions: write-all` gives this job broad token access.",
            file: workflow.path,
            job: jobName,
            recommendation: "Use explicit scoped permissions for this job."
        });
    }
}
function checkTriggers(workflow, root, findings) {
    const triggers = root.on ?? root["true"];
    if (typeof triggers === "string" && sensitiveEvents.has(triggers)) {
        addPullRequestTargetFinding(workflow, findings);
    }
    if (Array.isArray(triggers) && triggers.some((item) => sensitiveEvents.has(String(item)))) {
        addPullRequestTargetFinding(workflow, findings);
    }
    const triggerMap = asRecord(triggers);
    if (triggerMap && Object.keys(triggerMap).some((key) => sensitiveEvents.has(key))) {
        addPullRequestTargetFinding(workflow, findings);
    }
}
function checkActionPinning(workflow, jobName, stepName, step, findings) {
    if (typeof step.uses !== "string")
        return;
    if (step.uses.startsWith("./") || step.uses.startsWith("docker://"))
        return;
    const [, ref] = step.uses.split("@");
    if (!ref) {
        findings.push({
            ruleId: "unpinned-action",
            level: "high",
            title: "Action has no version pin",
            detail: `\`${step.uses}\` does not include an @ref.`,
            file: workflow.path,
            job: jobName,
            step: stepName,
            recommendation: "Pin third-party actions to a full commit SHA."
        });
        return;
    }
    if (!shaPattern.test(ref)) {
        findings.push({
            ruleId: "mutable-action-ref",
            level: ref === "main" || ref === "master" ? "high" : "medium",
            title: "Action uses a mutable ref",
            detail: `\`${step.uses}\` is not pinned to a full commit SHA.`,
            file: workflow.path,
            job: jobName,
            step: stepName,
            recommendation: "Pin the action to a reviewed 40-character commit SHA."
        });
    }
}
function checkRunCommands(workflow, jobName, stepName, step, findings) {
    if (typeof step.run !== "string")
        return;
    if (/(curl|wget)\b[\s\S]{0,120}\|\s*(bash|sh|zsh)\b/i.test(step.run)) {
        findings.push({
            ruleId: "curl-bash",
            level: "critical",
            title: "Remote script piped into shell",
            detail: "The workflow downloads and executes a remote script in one step.",
            file: workflow.path,
            job: jobName,
            step: stepName,
            recommendation: "Download, verify checksum/signature, then execute only trusted scripts."
        });
    }
    if (/npm\s+install\s+-g\b|pip\s+install\b(?!.*--require-hashes)/i.test(step.run)) {
        findings.push({
            ruleId: "unlocked-tool-install",
            level: "medium",
            title: "Tool install may be non-deterministic",
            detail: "The workflow installs tools without clear version or hash pinning.",
            file: workflow.path,
            job: jobName,
            step: stepName,
            recommendation: "Pin tool versions and prefer lockfiles, checksums, or setup actions."
        });
    }
}
function checkCheckoutCredentials(workflow, jobName, stepName, step, findings) {
    if (step.uses !== "actions/checkout@v4")
        return;
    const withBlock = asRecord(step.with);
    if (withBlock?.["persist-credentials"] === false)
        return;
    findings.push({
        ruleId: "checkout-persists-credentials",
        level: "low",
        title: "Checkout persists credentials",
        detail: "actions/checkout stores the token in local Git config by default.",
        file: workflow.path,
        job: jobName,
        step: stepName,
        recommendation: "Set `persist-credentials: false` when later steps do not need to push."
    });
}
function addPullRequestTargetFinding(workflow, findings) {
    findings.push({
        ruleId: "pull-request-target",
        level: "critical",
        title: "Workflow uses pull_request_target",
        detail: "`pull_request_target` runs with base-repository privileges and is dangerous with untrusted code checkout.",
        file: workflow.path,
        recommendation: "Use `pull_request` unless you fully understand and isolate the privileged workflow."
    });
}
function asRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : undefined;
}
//# sourceMappingURL=rules.js.map