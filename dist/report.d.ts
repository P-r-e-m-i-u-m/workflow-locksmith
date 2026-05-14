import type { AuditSummary, RiskLevel } from "./types.js";
export declare function renderText(summary: AuditSummary): string;
export declare function renderMarkdown(summary: AuditSummary): string;
export declare function shouldFail(level: RiskLevel, threshold: RiskLevel | "never"): boolean;
export declare function parseThreshold(value: string): RiskLevel | "never";
