import { License } from "@/models/DocumentFileModel";
import { RecurrenceType } from "./LoadModel";
import { type GeoLocation, type OrganisationUnitIndex } from "./OrganisationUnitModel";
import { type PersonIndex, type PostalAddress } from "./PersonModel";
import type { DocumentPublicationIndex, PersonDocumentContribution, PublicationType } from "./PublicationModel";

export interface Page<Type> {
    content: Type[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

export interface MultilingualContent {
    languageTagId: number;
    languageTag: string;
    content: string;
    priority: number;
}

export interface LanguageResponse {
    id: number;
    languageCode: string;
    name: MultilingualContent[];
}

export interface LanguageTagResponse {
    id: number;
    languageCode: string;
    display: string;
}

export interface LanguageTag {
    languageCode: string;
    display: string;
}

export interface ExternalValidation {
    passed: boolean;
    message: string;
}

export interface Country {
    id?: number;
    code: string;
    name: MultilingualContent[];
}

export enum ApproveStatus {
    REQUESTED,
    APPROVED,
    DECLINED,
}

export interface ErrorResponse {
    errors: Record<string, any>; // Dynamic keys and values
    message: string;
    path: string;
    statusCode: number;
    statusReason: string;
    timestamp: string;
}

export enum NotificationAction {
    APPROVE = "APPROVE",
    REMOVE_FROM_PUBLICATION = "REMOVE_FROM_PUBLICATION",
    PERFORM_DEDUPLICATION = "PERFORM_DEDUPLICATION",
    BROWSE_CLAIMABLE_DOCUMENTS = "BROWSE_CLAIMABLE_DOCUMENTS",
    PERFORM_EVENT_CLASSIFICATION = "PERFORM_EVENT_CLASSIFICATION",
    PERFORM_DOCUMENT_ASSESSMENT = "PERFORM_DOCUMENT_ASSESSMENT",
    GO_TO_PROMOTIONS_PAGE = "GO_TO_PROMOTIONS_PAGE",
    GO_TO_HARVESTER_PAGE = "GO_TO_HARVESTER_PAGE",
    NAVIGATE_TO_URL = "NAVIGATE_TO_URL",
    GO_TO_VALIDATION_PAGE = "GO_TO_VALIDATION_PAGE",
    GO_TO_UNBINDED_PUBLICATIONS_PAGE = "GO_TO_UNBINDED_PUBLICATIONS_PAGE",
    REMOVE_EMPLOYEES_FROM_PUBLICATION = "REMOVE_EMPLOYEES_FROM_PUBLICATION",
    RETURN_TO_PUBLICATION = "RETURN_TO_PUBLICATION"
}

export interface Notification {
    id: number;
    notificationText: string;
    displayValue: string;
    possibleActions: NotificationAction[];
    creationTimestamp: string;
    readAt: string | null;
    details: string | null;
    sentiment: NotificationSentiment;
}

export type NotificationSentiment = 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';

export type NotificationReadStatus = 'UNREAD' | 'READ' | 'ALL';

export interface ResearchAreaResponse {
    id? : number;
    name: MultilingualContent[];
    description: MultilingualContent[];
    superResearchAreaId?: number;
    superResearchAreaName?: MultilingualContent[];
    displayDescription?: string;
}

export interface ResearchAreaRequest {
    name: MultilingualContent[];
    description: MultilingualContent[];
    superResearchAreaId?: number;
}

export enum AccessLevel {
    OPEN = "OPEN",
    CLOSED = "CLOSED",
    ADMIN_ONLY = "ADMIN_ONLY"
}

export enum ApplicableEntityType {
    MONOGRAPH = "MONOGRAPH",
    MONOGRAPH_PUBLICATION = "MONOGRAPH_PUBLICATION",
    JOURNAL_PUBLICATION = "JOURNAL_PUBLICATION",
    PROCEEDINGS_PUBLICATION = "PROCEEDINGS_PUBLICATION",
    INTELLECTUAL_PROPERTY = "INTELLECTUAL_PROPERTY",
    MATERIAL_PRODUCT = "MATERIAL_PRODUCT",
    GENETIC_MATERIAL = "GENETIC_MATERIAL",
    PERFORMANCE_RELATED_OUTPUT = "PERFORMANCE_RELATED_OUTPUT",
    PROJECT = "PROJECT",
    FUNDING = "FUNDING",
    PRIZE = "PRIZE",
    THESIS = "THESIS",
    INTANGIBLE_PRODUCT = "INTANGIBLE_PRODUCT",
    EVENT = "EVENT",
    CONFERENCE = "CONFERENCE",
    EXHIBITION = "EXHIBITION",
    COURSE = "COURSE",
    OTHER_EVENT = "OTHER_EVENT",
    DOCUMENT = "DOCUMENT",
    PROCEEDINGS = "PROCEEDINGS",
    PERSON = "PERSON",
    ORGANISATION_UNIT = "ORGANISATION_UNIT",
    PUBLICATION_SERIES = "PUBLICATION_SERIES",
    JOURNAL = "JOURNAL",
    BOOK_SERIES = "BOOK_SERIES",
    ALL = "ALL"
}

export interface ScheduledTaskResponse {
    taskId: string;
    executionTime: string;
    recurrenceType: RecurrenceType;
}

export enum ScheduledTaskType {
    REINDEXING = "REINDEXING",
    INDICATOR_LOAD = "INDICATOR_LOAD",
    IF5_JCI_COMPUTATION = "IF5_JCI_COMPUTATION",
    CLASSIFICATION_COMPUTATION = "CLASSIFICATION_COMPUTATION",
    CLASSIFICATION_LOAD = "CLASSIFICATION_LOAD",
    JOURNAL_PUBLICATIONS_ASSESSMENT = "JOURNAL_PUBLICATIONS_ASSESSMENT",
    PROCEEDINGS_PUBLICATIONS_ASSESSMENT = "PROCEEDINGS_PUBLICATIONS_ASSESSMENT",
    REPORT_GENERATION = "REPORT_GENERATION",
    UNMANAGED_DOCUMENTS_DELETION = "UNMANAGED_DOCUMENTS_DELETION",
    PUBLIC_REVIEW_END_DATE_CHECK = "PUBLIC_REVIEW_END_DATE_CHECK",
    MAINTENANCE = "MAINTENANCE",
    THESES_ASSESSMENT = "THESES_ASSESSMENT",
    MONOGRAPH_PUBLICATIONS_ASSESSMENT = "MONOGRAPH_PUBLICATIONS_ASSESSMENT",
    METADATA_ENRICHMENT = "METADATA_ENRICHMENT",
    QUALITY_ASSESSMENT_BACKFILL = "QUALITY_ASSESSMENT_BACKFILL"
}

export interface BrandingInformation {
    title: MultilingualContent[];
    description: MultilingualContent[];
    location?: GeoLocation;
    postalAddress?: PostalAddress;
    phoneNumber?: string;
    chromeTheme?: "light" | "dark" | null;
    heroTheme?: "light" | "dark" | null;
}

export enum ApiKeyType {
    M_SERVICE = "M_SERVICE"
}

export interface ApiKeyRequest {
    name: MultilingualContent[],
    type: ApiKeyType,
    clientEmail: string,
    validUntil: string,
    clientPreferredLanguageId: number,
    dailyRequests: number
}

export interface ApiKeyResponse {
    id: number,
    name: MultilingualContent[],
    type: ApiKeyType,
    validUntil: string,
    clientEmail: string,
    dailyRequests: number
}

export interface SearchFieldsResponse {
    a: string;
    b: MultilingualContent[];
    c: string;
}

export enum ExportFileFormat {
    CSV = "CSV",
    XLSX = "XLSX",
    BIB = "BIB",
    RIS = "RIS",
    ENW = "ENW"
}

export const getExtensionForExportFileFormat = (format: ExportFileFormat): string => {
    switch (format) {
        case ExportFileFormat.CSV:
            return ".csv";
        case ExportFileFormat.XLSX:
            return ".xlsx";
        case ExportFileFormat.BIB:
            return ".bib";
        case ExportFileFormat.RIS:
            return ".ris";
        case ExportFileFormat.ENW:
            return ".enw";
    }
}

export enum ExportEntity {
    PERSON = "PERSON",
    ORGANISATION_UNIT = "ORGANISATION_UNIT",
    DOCUMENT = "DOCUMENT",
    THESIS = "THESIS"
}

export enum ExportableEndpointType {
    PERSON_SEARCH = "PERSON_SEARCH",
    PERSON_SEARCH_ADVANCED = "PERSON_SEARCH_ADVANCED",
    DOCUMENT_SEARCH = "DOCUMENT_SEARCH",
    DOCUMENT_ADVANCED_SEARCH = "DOCUMENT_ADVANCED_SEARCH",
    ORGANISATION_UNIT_SEARCH = "ORGANISATION_UNIT_SEARCH",
    ORGANISATION_UNIT_SEARCH_ADVANCED = "ORGANISATION_UNIT_SEARCH_ADVANCED",
    PERSON_OUTPUTS = "PERSON_OUTPUTS",
    ORGANISATION_UNIT_OUTPUTS = "ORGANISATION_UNIT_OUTPUTS",
    ORGANISATION_UNIT_EMPLOYEES = "ORGANISATION_UNIT_EMPLOYEES",
    THESIS_SIMPLE_SEARCH = "THESIS_SIMPLE_SEARCH",
    THESIS_ADVANCED_SEARCH = "THESIS_ADVANCED_SEARCH",
    AUTHOR_REPRINT_DOCUMENTS_SEARCH = "AUTHOR_REPRINT_DOCUMENTS_SEARCH",
    COLLABORATION_PUBLICATIONS = "COLLABORATION_PUBLICATIONS",
    VISUALIZATION_PUBLICATIONS = "VISUALIZATION_PUBLICATIONS",
    PROCEEDINGS_PUBLICATIONS = "PROCEEDINGS_PUBLICATIONS",
    EVENT_PUBLICATIONS = "EVENT_PUBLICATIONS"
}

export interface TableExportRequest {
    columns: string[];
    exportEntityIds: number[];
    exportMaxPossibleAmount: boolean;
    bulkExportOffset: number;
    exportLanguage: string;
    exportFileType: ExportFileFormat;
    endpointType?: ExportableEndpointType;
    endpointTokenParameters?: string[];
    showPublic?: boolean;
    showHidden?: boolean;
}

export interface VisibilityFilter {
    showPublic: boolean;
    showHidden: boolean;
}


export interface DocumentTableExportRequest extends TableExportRequest {
    apa: boolean;
    mla: boolean;
    harvard: boolean;
    chicago: boolean;
    vancouver: boolean;
    allowedTypes: PublicationType[];
    institutionId: number;
    commissionId: number;
    onlyUnmanaged: boolean;
}

export interface PersonTableExportRequest extends TableExportRequest {
    institutionId?: number | null;
    withoutInvolvements?: boolean;
    withoutContributions?: boolean;
}

export interface EntityNavigationDetails {
    entityType: string;
    databaseId: number;
}

export interface DocumentFileNavigationDetails {
    serverFilename: string;
    filename: string;
}

export interface PrepopulatedMetadata {
    title: MultilingualContent[];
    contributions: PersonDocumentContribution[];
    publishedInName: string;
    publishEntityId: number;
    documentPublicationType: PublicationType;
    volume: string;
    issue: string;
    year: number;
    startPage: string;
    endPage: string;
    url: string;
    doi: string;
    keywords: MultilingualContent[];
}

export interface ContactFormData {
    name: string;
    senderEmail: string;
    subject: string;
    message: string;
    captchaToken: string;
}

export interface NotificationActionResult {
    value: string;
}

export interface YearlyCounts {
    year: number;
    countsByCategory: Record<string, number>;
}

export interface ProjectActivity {
    total: number;
    yearlyCounts: { year: number, count: number }[];
    minYear: number | null;
    maxYear: number | null;
}

export interface FundingAttribution {
    totalByCurrency: Record<string, number>;
    yearly: { year: number, amountByCurrency: Record<string, number> }[];
    minYear: number | null;
    maxYear: number | null;
}

export interface FundingDrillDownRow {
    fundingPartId: number;
    fundingId: number;
    fundingName: MultilingualContent[];
    projectId: number;
    projectName: MultilingualContent[];
    partDescription: MultilingualContent[];
    amount: number;
    currencyCode: string;
}

export interface StatisticsByCountry {
    countryCode: string;
    countryName: string;
    value: number;
}

export interface MCategoryCounts {
    commissionName: MultilingualContent[];
    countsByCategory: Record<string, number>
}

export interface CommissionYearlyCounts {
    commissionName: MultilingualContent[];
    yearlyCounts: YearlyCounts[];
}

export enum MCategory {
    M10 = "M10",
    M20 = "M20",
    M30 = "M30",
    M40 = "M40",
    M50 = "M50",
    M60 = "M60",
    M70 = "M70",
    M80 = "M80",
    M90 = "M90",
    NONE = "NONE"
}

export interface DownloadState {
    progress: number
    fileName: string
    isDownloading: boolean
    message?: string;
}

export interface LeaderboardEntry {
    a: PersonIndex | OrganisationUnitIndex | DocumentPublicationIndex;
    b: number;
}

export interface CurrencyLeaderboard {
    currencyCode: string;
    leaderboardData: LeaderboardEntry[];
}

export interface CommissionAssessmentPointsPersonLeaderboard {
    commissionId: number;
    commissionDescription: MultilingualContent[];
    leaderboardData: LeaderboardEntry[];
}

export interface PersonNode {
    id: string;
    name: string;
    symbolSize: number;
    value: number;
    category: number;
}

export interface CollaborationLink {
    source: string;
    target: string;
    value: number;
    width: number;
}

export interface CollaborationNetwork {
    nodes: PersonNode[];
    links: CollaborationLink[];
}

export interface OrganisationUnitNode {
    id: string;
    nameSr: string;
    nameOther: string;
    symbolSize: number;
    value: number;
    category: number;
}

export interface OrganisationUnitCollaborationNetwork {
    nodes: OrganisationUnitNode[];
    links: CollaborationLink[];
}

export enum CollaborationType {
    COAUTHORSHIP = "COAUTHORSHIP",
    MENTORSHIP = "MENTORSHIP",
    CO_MENTORSHIP = "CO_MENTORSHIP",
    CO_EDITORSHIP = "CO_EDITORSHIP",
    CO_MEMBERSHIP_COMMISSION = "CO_MEMBERSHIP_COMMISSION",
    PROJECT_COLLABORATION = "PROJECT_COLLABORATION"
}

export interface PersonFeaturedInformation {
    publicationCount: number;
    currentCitationCount: number;
    currentCitationTrend: number;
    hIndex: number;
    journalPublicationsCount: number;
    proceedingsPublicationsCount: number;
    monographsCount: number;
    publicationsGain: number;
}

export interface YearRange {
    a: number;
    b: number;
}

export interface MaintenanceInformation {
    startTime: string;
    approximateEndMoment: string;
}

export interface Pair<A, B> {
    a: A;
    b: B;
}

export interface FlexibleDate {
    year: number;
    month?: number;
    day?: number;
    text?: string;
}

export interface IdentifierConfiguration {
    hideWhenNotSet: boolean;
    featured: boolean;
    canBeUpdated: boolean;
}

export type IdentifierConfigurationMatrix =
    Partial<Record<ApplicableEntityType, Record<string, IdentifierConfiguration>>>;

export interface CrisContextInformation {
    toggleAssessmentModule: boolean;
    toggleDigitalLibrary: boolean;
    toggleDigitalRepository: boolean;
    toggleRegistration: boolean;
    personNationalIdRegularExpression: string;
    projectNationalIdRegularExpression: string;
    organisationUnitNationalIdRegularExpression: string;
    documentNationalIdRegularExpression: string;
    metadataLicense: License;
    identifierConfiguration: IdentifierConfigurationMatrix;
    personNationalIdentifierName: MultilingualContent[];
    organisationUnitNationalIdentifierName: MultilingualContent[];
    projectNationalIdentifierName: MultilingualContent[];
    documentNationalIdentifierName: MultilingualContent[];
    personNationalIdUrl: string;
    organisationUnitNationalIdUrl: string;
    projectNationalIdUrl: string;
    documentNationalIdUrl: string;
    thesisLibraryInstitutionIds: number[];
    orcidLoginToggle: boolean;
}

export interface Currency {
    currencyId?: number;
    currencyName: MultilingualContent[];
    code: string;
    symbol: string;
}

export interface MonetaryAmount {
    currencyId: number;
    amount: number;
    currencyCode?: string;
    currencySymbol?: string;
}
