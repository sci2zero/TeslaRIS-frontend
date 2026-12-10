import type { MultilingualContent, Pair } from "./Common";


export enum IssueSeverity {
    INFO = "INFO",
    WARNING = "WARNING",
    ERROR = "ERROR"
}

// Vuetify colour per severity, shared by every chip that renders one.
export const SEVERITY_COLORS: Record<IssueSeverity, string> = {
    [IssueSeverity.ERROR]: "error",
    [IssueSeverity.WARNING]: "warning",
    [IssueSeverity.INFO]: "info"
};

export interface QualityReportResponse {
    profileName: string;
    qualityScore: number;
    issueCount: number;
    assessmentDate: string;
    publicationCandidate: boolean;
    report: Pair<IssueSeverity, MultilingualContent[]>[];
}

export interface DataQualityAssessmentSimple {
    profileName: string;
    profileVersion: string;
    dataQualityScore: number;
    publicationCandidate: boolean;
    assessmentDate: string;
}

export enum DegradationOutcome {
    DROPPED = "DROPPED",
    DEGRADED = "DEGRADED"
}

export interface DegradedReference {
    messageKey: string;
    fieldPath: string;
    parameters: string[];
    outcome: DegradationOutcome;
}

export interface Revision {
    timestamp: string;
    majorVersion: number;
    minorVersion: number;
    versionNote?: string;
    createdBy?: string;
    assessments: DataQualityAssessmentSimple[];
    restorationWarnings: DegradedReference[];
}

export enum QualityDimension {
    ACCURACY = "ACCURACY",
    CONSISTENCY = "CONSISTENCY",
    LINEAGE = "LINEAGE",
    STRUCTURAL_CONSISTENCY = "STRUCTURAL_CONSISTENCY",
    QUALITATIVE = "QUALITATIVE",
    SEMANTIC = "SEMANTIC",
    CURRENCY = "CURRENCY"
}

export interface DimensionScore {
    achievedPoints: number;
    totalPoints: number;
    percentage: number;
}

export interface DataQualityRuleResult {
    key: string;
    target: string;
    dimension: QualityDimension;
    metric: string;
    severity: IssueSeverity;
    blocking: boolean;
    points: number;
    passed: boolean;
    title: MultilingualContent[];
    message: MultilingualContent[];
    actualValue?: string;
}

export interface DataQualityAssessment {
    assessmentId: number;
    profileName: string;
    profileVersion: string;
    engineVersion: string;
    startedAt: string;
    finishedAt: string;
    valid: boolean;
    qualityScore: number;
    qualityScoreFair: number;
    totalPoints: number;
    totalPointsFair: number;
    achievedPoints: number;
    achievedFairPoints: number;
    passedRules: number;
    warningFailedRules: number;
    errorFailedRules: number;
    dimensionScores: Record<QualityDimension, DimensionScore>;
    passedRulesList: DataQualityRuleResult[];
    failedRulesList: DataQualityRuleResult[];
}

export enum RelatedEntityType {
    PERSONS = "PERSONS",
    ORGANISATION_UNITS = "ORGANISATION_UNITS",
    OUTPUTS = "OUTPUTS",
    ACTIVITIES = "ACTIVITIES",
    PROJECTS = "PROJECTS",
    FUNDINGS = "FUNDINGS"
}

// The rule-target family each related entity type's issues belong to.
export const RELATED_ENTITY_TARGETS: Record<RelatedEntityType, string> = {
    [RelatedEntityType.PERSONS]: "Person",
    [RelatedEntityType.ORGANISATION_UNITS]: "OrganisationUnit",
    [RelatedEntityType.OUTPUTS]: "Document",
    [RelatedEntityType.ACTIVITIES]: "Activity",
    [RelatedEntityType.PROJECTS]: "Project",
    [RelatedEntityType.FUNDINGS]: "Funding"
};

// Every rule-target family the issues list can be narrowed to.
export const ISSUE_TARGETS = [
    "Person", "OrganisationUnit", "Document", "Activity", "Project", "Funding"
] as const;

export interface IssueFilters {
    target?: string;
    dimension?: QualityDimension;
    severity?: IssueSeverity;
    constraintKey?: string;
    metric?: string;
}

export interface ProfileRelatedQuality {
    profileName: string;
    profileVersion: string;
    assessmentDate?: string;
    relatedQuality: RelatedQuality[];
}

export interface RelatedQuality {
    entityType: RelatedEntityType;
    linkedRecords: number;
    affectedRecords: number;
    openIssues: number;
    averageScore: number | null;
    supported: boolean;
}

export interface DataQualityIssue {
    assessmentId: number;
    entityType: string;
    entityId: number;
    target: string;
    recordMajorVersion: number;
    recordMinorVersion: number;
    assessmentDate: string;
    ruleKey: string;
    dimension: QualityDimension;
    metric: string;
    severity: IssueSeverity;
    blocking: boolean;
    title: MultilingualContent[];
    message: MultilingualContent[];
    entityNameSr: string;
    entityNameOther: string;
}

export interface DataQualityRemark {
    title: MultilingualContent[];
    message: MultilingualContent[];
    target: string;
    targetWeight: number;
    severity: IssueSeverity;
    dimension: QualityDimension;
    metric: string;
    blocking: boolean;
    points: number;
    usedForFairCompliance: boolean;
}

export interface ConstraintSummary {
    key: string;
    title: MultilingualContent[];
    target: string | null;
    dimension: QualityDimension | null;
    metric: string | null;
}

export interface DataQualityProfileSummary {
    profileName: string;
    version: string;
    name: MultilingualContent[];
}

export interface DataQualityProfile {
    profileName: string;
    version: string;
    name: MultilingualContent[];
    dataQualityRemarks: Record<string, DataQualityRemark>;
}

export interface DataQualityIssueOccurrence {
    actualValue: string[];
    message: MultilingualContent[];
}

export interface MetricSummary {
    key: string;
    title: MultilingualContent[];
    description: MultilingualContent[];
    dimensions: QualityDimension[];
}

export interface PolicyConstraint {
    key: string;
    title: MultilingualContent[];
    target: string;
    targetWeight: number;
    dimension: QualityDimension;
    metric: string;
    severity: IssueSeverity;
    blocking: boolean;
    points: number;
    usedForFairCompliance: boolean;
    constraints: Record<string, unknown>;
    affectedRecords: number;
}

export interface PolicyExplorer {
    profileName: string;
    version: string;
    constraints: PolicyConstraint[];
    dimensionDefinitions: Record<QualityDimension, MultilingualContent[]>;
    metrics: MetricSummary[];
}

export interface DataQualityIssuePage {
    content: DataQualityIssue[];
    totalIssues: number;
    nextCursor: string | null;
}

export interface DataQualityIssueDetails {
    assessmentId: number;
    ruleKey: string;
    entityType: string;
    entityId: number;
    entityNameSr: string | null;
    entityNameOther: string | null;
    recordMajorVersion: number;
    recordMinorVersion: number;
    assessmentDate: string;
    score: number;
    maximumScore: number;
    occurrences: DataQualityIssueOccurrence[];
    title: MultilingualContent[];
    severity: IssueSeverity;
    targetEntityType: string;
    targetObject: string;
    constraintWeight: number;
    fairRelated: boolean;
    blocking: boolean;
    policy: string;
    policyVersion: string;
    policyName: MultilingualContent[];
    dimension: QualityDimension;
    dimensionDefinition: MultilingualContent[];
    metric: string;
    metricTitle: MultilingualContent[];
    metricDefinition: MultilingualContent[];
}

export enum QualityAssessmentTarget {
    PERSON = "PERSON",
    ORGANISATION_UNIT = "ORGANISATION_UNIT",
    EVENT = "EVENT",
    DOCUMENT = "DOCUMENT",
    JOURNAL = "JOURNAL",
    BOOK_SERIES = "BOOK_SERIES",
    PUBLISHER = "PUBLISHER",
    PROJECT = "PROJECT",
    FUNDING = "FUNDING"
}

export enum RepositoryEntityType {
    PERSONS = "PERSONS",
    ORGANISATION_UNITS = "ORGANISATION_UNITS",
    OUTPUTS = "OUTPUTS",
    ACTIVITIES = "ACTIVITIES",
    PROJECTS = "PROJECTS",
    FUNDINGS = "FUNDINGS"
}

export const REPOSITORY_ENTITY_TARGETS: Record<RepositoryEntityType, string> = {
    [RepositoryEntityType.PERSONS]: "Person",
    [RepositoryEntityType.ORGANISATION_UNITS]: "OrganisationUnit",
    [RepositoryEntityType.OUTPUTS]: "Document",
    [RepositoryEntityType.ACTIVITIES]: "Activity",
    [RepositoryEntityType.PROJECTS]: "Project",
    [RepositoryEntityType.FUNDINGS]: "Funding"
};

export interface EntityTypeQuality {
    entityType: RepositoryEntityType;
    records: number;
    affectedRecords: number;
    openIssues: number;
    averageScore: number | null;
    publicationCandidatePercentage: number | null;
    supported: boolean;
}

export interface DimensionQuality {
    dimension: QualityDimension;
    averageScore: number | null;
    openIssues: number;
    affectedRecords: number;
}

export interface PrevalentIssue {
    entityType: RepositoryEntityType;
    ruleKey: string | null;
    title: MultilingualContent[];
    occurrences: number;
}

export interface RepositoryOverview {
    averageScore: number | null;
    publicationCandidatePercentage: number | null;
    openIssues: number;
    recordsAssessed: number;
    qualityByEntityType: EntityTypeQuality[];
    issuesRequiringAttention: PrevalentIssue[];
}

export interface PublicationCandidateAnalysis {
    publicationCandidates: number;
    notPublicationCandidates: number;
    candidateRate: number | null;
    blockingConstraints: number;
    blockingIssues: number;
    candidateRateByEntityType: EntityTypeQuality[];
    mostCommonBlockingConstraints: PrevalentIssue[];
}

export interface SeverityBreakdown {
    entityType: RepositoryEntityType;
    errorIssues: number;
    warningIssues: number;
    infoIssues: number;
    supported: boolean;
}

/**
 * A rule counted across the whole repository rather than for one entity type, so unlike
 * PrevalentIssue it carries no entity type to render or drill down by.
 */
export interface RecurringConstraint {
    ruleKey: string | null;
    title: MultilingualContent[];
    occurrences: number;
}

export interface IssueStatistics {
    openIssues: number;
    errorIssues: number;
    warningIssues: number;
    infoIssues: number;
    issuesBySeverityAndEntityType: SeverityBreakdown[];
    topRecurringConstraints: RecurringConstraint[];
}

export enum TrendMetric {
    OVERALL_SCORE = "OVERALL_SCORE",
    FAIR_COMPLIANCE = "FAIR_COMPLIANCE",
    PUBLICATION_CANDIDATE_RATE = "PUBLICATION_CANDIDATE_RATE",
    ACCURACY = "ACCURACY",
    CONSISTENCY = "CONSISTENCY",
    LINEAGE = "LINEAGE",
    STRUCTURAL_CONSISTENCY = "STRUCTURAL_CONSISTENCY",
    QUALITATIVE = "QUALITATIVE",
    SEMANTIC = "SEMANTIC",
    CURRENCY = "CURRENCY"
}

export enum TrendGranularity {
    DAILY = "DAILY",
    WEEKLY = "WEEKLY",
    MONTHLY = "MONTHLY"
}

export interface TrendPoint {
    label: string;
    periodEnd: string;
    value: number | null;
    recordsAssessed: number;
}

export interface TrendIndicators {
    current: number | null;
    previous: number | null;
    change: number | null;
    best: number | null;
    lowest: number | null;
}

export interface EntityTypeTrend {
    entityType: RepositoryEntityType;
    current: number | null;
    previous: number | null;
    change: number | null;
    supported: boolean;
}

export interface QualityTrend {
    metric: TrendMetric;
    granularity: TrendGranularity;
    series: TrendPoint[];
    indicators: TrendIndicators;
    trendByEntityType: EntityTypeTrend[];
}

export interface FixatorSummary {
    key: string;
    name: string;
}

export interface FixatorPipeline {
    pipelineName: string;
    profileName: string;
    version: number | null;
    matchedRemarkKeys: string[];
    explicitlySkippedRemarkKeys: string[];
    appliedFixators: string[];
    createVersionOnEveryStep: boolean;
    isMandatoryAfterMigration: boolean;
    migrationOrder: number | null;
    migratedTypeFilter: string[];
}

export enum PolicyUploadMode {
    NEW_VERSION = "NEW_VERSION",
    OVERWRITE_CURRENT = "OVERWRITE_CURRENT"
}

export interface PolicyFileSummary {
    profileName: string;
    name: MultilingualContent[];
    versions: string[];
    latestVersion: string;
}

export interface PolicyUploadResult {
    profileName: string;
    version: string;
    mode: PolicyUploadMode;
    versionCreated: boolean;
    warnings: string[];
}
