import type { AuditOptions, AuditSummary, RiskLevel } from "./types.js";
export declare function audit(options: AuditOptions): Promise<AuditSummary>;
export declare function scoreToLevel(score: number, hasCritical?: boolean): RiskLevel;
