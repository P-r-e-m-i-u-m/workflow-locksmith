export type RiskLevel = "low" | "medium" | "high" | "critical";
export interface Finding {
    ruleId: string;
    level: RiskLevel;
    title: string;
    detail: string;
    file: string;
    job?: string;
    step?: string;
    recommendation: string;
}
export interface AuditSummary {
    score: number;
    level: RiskLevel;
    workflowCount: number;
    findings: Finding[];
}
export interface AuditOptions {
    path: string;
}
export interface WorkflowFile {
    path: string;
    content: string;
    data: unknown;
}
