export enum CommonExportStatus {
    NEVER_RUN = "NEVER_RUN",
    RUNNING = "RUNNING",
    SUCCESSFUL = "SUCCESSFUL",
    SUCCESSFUL_WITH_FAILURES = "SUCCESSFUL_WITH_FAILURES",
    FAILED = "FAILED"
}

export interface CommonExportStateResponse {
    entityType: string;
    status: CommonExportStatus;
    startedAt: string | null;
    finishedAt: string | null;
    lastSuccessfulRun: string | null;
    fullExport: boolean;
    exportedCount: number;
    failedCount: number;
    runError: string | null;
}

export interface CommonExportFailureResponse {
    databaseId: number;
    nameSr: string | null;
    nameOther: string | null;
    reason: string;
    failingSince: string | null;
}
