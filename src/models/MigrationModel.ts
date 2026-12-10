import { type RecurrenceType } from "./LoadModel";


export enum MigrationRunStatus {
    RUNNING = "RUNNING",
    FINISHED = "FINISHED",
    FAILED = "FAILED"
}

export interface MigrationPipelineResponse {
    source: string;
    entityType: string;
    defaultBatchSize: number;
    running: boolean;
}

export interface MigrationRunResponse {
    runId: string;
    source: string;
    entityType: string;
    status: MigrationRunStatus;
    startedAt: string;
    finishedAt: string | null;
    currentPage: number;
    recordsRead: number;
    itemsCreated: number;
    itemsUpdated: number;
    itemsResolved: number;
    itemsSkipped: number;
    itemsFailed: number;
    batchesFailed: number;
}

export interface MigrationFailureResponse {
    entityType: string;
    sourceKey: string;
    reason: string;
    processedAt: string;
}

export interface MigrationStartRequest {
    batchSize: number | null;
    performIndex: boolean;
    resume: boolean;
    modifiedAfter: string | null;
    backfillOnlyCreated: boolean;
    isUpdate: boolean;
    fixAfterMigration: boolean;
}

export interface MigrationScheduleRequest {
    batchSize: number | null;
    performIndex: boolean;
    modifiedAfterDays: number;
    backfillOnlyCreated: boolean;
    isUpdate: boolean;
    fixAfterMigration: boolean;
    timestamp: string;
    recurrence: RecurrenceType;
}

export const MIGRATION_ENTITY_TYPES: string[] = [
    "ORGANISATION_UNIT",
    "PERSON",
    "PERSON_EMPLOYMENT",
    "PERSON_PRIZE",
    "PERSON_EDUCATION",
    "THESIS_SUPERVISION",
    "THESIS_EXAMINATION",
    "PROJECT",
    "PROJECT_FUNDING",
    "PROJECT_ORGANISATION",
    "CV_FUNDING",
    "DOCUMENT",
    "JOURNAL_PUBLICATION",
    "PROCEEDINGS_PUBLICATION",
    "CONFERENCE_ABSTRACT",
    "CONFERENCE_POSTER",
    "THESIS",
    "MONOGRAPH",
    "MONOGRAPH_PUBLICATION",
    "PERFORMANCE_RELATED_OUTPUT",
    "CONFERENCE_PRESENTATION",
    "PROJECT_DOCUMENT",
    "CONFERENCE",
    "PROCEEDINGS",
    "PUBLISHER"
];
