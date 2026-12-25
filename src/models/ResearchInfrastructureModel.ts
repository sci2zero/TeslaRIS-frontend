import type { ApproveStatus, FlexibleDate, MultilingualContent } from "./Common";
import type { DocumentFileResponse } from "./DocumentFileModel";
import type { FundingPart } from "./FundingModel";
import type { GeoLocation } from "./OrganisationUnitModel";
import type { PersonContribution, PersonName } from "./PersonModel";

export enum ResearchInfrastructureKind {
    EQUIPMENT = "EQUIPMENT",
    FACILITY = "FACILITY",
    SERVICE = "SERVICE"
}

export interface ResearchInfrastructureTypeRequest {
    code: string;
    name: MultilingualContent[];
    description: MultilingualContent[];
    schemeName?: string;
    uri?: string;
    kind: ResearchInfrastructureKind;
    superResearchInfrastructureTypeId?: number;
}

export interface ResearchInfrastructureTypeResponse extends ResearchInfrastructureTypeRequest {
    id: number;
    superResearchInfrastructureTypeName?: MultilingualContent[];
    displayDescription?: string;
}

export interface ResearchInfrastructureTypeNode {
    id: number;
    name: MultilingualContent[];
}

export interface ResearchInfrastructureRequest {
    id?: number;
    internalIdentifiers: string[];
    oldIds: string[];
    mergedIds: string[];
    name: MultilingualContent[];
    nameAbbreviation: MultilingualContent[];
    description: MultilingualContent[];
    keywords: MultilingualContent[];
    researchAreasId: number[];
    uris: string[];
    kind: ResearchInfrastructureKind;
    typeIds: number[];
    locations: GeoLocation[];
    accessInformation: MultilingualContent[];
    manufacturerNames: string[];
    modelName?: string;
    modelDescription: MultilingualContent[];
    measuredVariables: MultilingualContent[];
    dateCommissioned?: FlexibleDate;
    dateDecommissioned?: FlexibleDate;
}

export interface ResearchInfrastructureResponse extends ResearchInfrastructureRequest {
    id: number;
    types: ResearchInfrastructureTypeNode[];
    approveStatus: ApproveStatus;
    files: DocumentFileResponse[];
}

export interface ResearchInfrastructureIndex {
    id: string;
    databaseId: number;
    nameSr: string;
    nameOther: string;
    nameAbbreviationSr?: string;
    nameAbbreviationOther?: string;
    kind: ResearchInfrastructureKind;
    typeIds: number[];
    typeNamesSr: string;
    typeNamesOther: string;
    location?: string;
}

export enum ResearchInfrastructureOperationalStatus {
    OPERATIONAL = "OPERATIONAL",
    UNDER_MAINTENANCE = "UNDER_MAINTENANCE",
    TEMPORARILY_UNAVAILABLE = "TEMPORARILY_UNAVAILABLE",
    OUT_OF_SERVICE = "OUT_OF_SERVICE",
    AVAILABLE = "AVAILABLE",
    DISCONTINUED = "DISCONTINUED"
}

// Same rule as ResearchInfrastructureKind.allowedOperationalStatuses on the backend.
export const allowedOperationalStatuses = (kind: ResearchInfrastructureKind): ResearchInfrastructureOperationalStatus[] =>
    kind === ResearchInfrastructureKind.SERVICE ?
        [
            ResearchInfrastructureOperationalStatus.AVAILABLE,
            ResearchInfrastructureOperationalStatus.TEMPORARILY_UNAVAILABLE,
            ResearchInfrastructureOperationalStatus.DISCONTINUED
        ] :
        [
            ResearchInfrastructureOperationalStatus.OPERATIONAL,
            ResearchInfrastructureOperationalStatus.UNDER_MAINTENANCE,
            ResearchInfrastructureOperationalStatus.TEMPORARILY_UNAVAILABLE,
            ResearchInfrastructureOperationalStatus.OUT_OF_SERVICE,
            ResearchInfrastructureOperationalStatus.DISCONTINUED
        ];

export interface ResearchInfrastructureOperationalPeriod {
    id?: number;
    status: ResearchInfrastructureOperationalStatus;
    dateFrom?: FlexibleDate;
    dateTo?: FlexibleDate;
    description: MultilingualContent[];
}

export enum ResearchInfrastructureRelationType {
    PART_OF = "PART_OF",
    USED_TO_PROVIDE = "USED_TO_PROVIDE",
    PROVIDES_ACCESS_TO = "PROVIDES_ACCESS_TO",
    REPLACES = "REPLACES",
    RELATED_TO = "RELATED_TO"
}

// Same rule as ResearchInfrastructureRelationType.allows on the backend.
export const isRelationAllowed = (
    type: ResearchInfrastructureRelationType, source: ResearchInfrastructureKind, target: ResearchInfrastructureKind
): boolean => {
    switch (type) {
        case ResearchInfrastructureRelationType.USED_TO_PROVIDE:
            return source !== ResearchInfrastructureKind.SERVICE && target === ResearchInfrastructureKind.SERVICE;
        case ResearchInfrastructureRelationType.PROVIDES_ACCESS_TO:
            return source === ResearchInfrastructureKind.SERVICE;
        default:
            return true;
    }
};

export interface ResearchInfrastructureRelationRequest {
    relationType: ResearchInfrastructureRelationType;
    targetResearchInfrastructureId: number;
    dateFrom?: FlexibleDate;
    dateTo?: FlexibleDate;
    relationDescription: MultilingualContent[];
}

export interface ResearchInfrastructureRelationResponse {
    id: number;
    relationType: ResearchInfrastructureRelationType;
    incoming: boolean;
    relatedResearchInfrastructureId: number;
    relatedResearchInfrastructureName: MultilingualContent[];
    relatedResearchInfrastructureKind: ResearchInfrastructureKind;
    dateFrom?: FlexibleDate;
    dateTo?: FlexibleDate;
    relationDescription: MultilingualContent[];
    proofs: DocumentFileResponse[];
}

export enum ResearchInfrastructureDocumentType {
    USED_IN_RESEARCH = "USED_IN_RESEARCH",
    GENERATED = "GENERATED",
    DESCRIBED_IN = "DESCRIBED_IN"
}

export interface ResearchInfrastructureDocumentRequest {
    documentId: number;
    relationType: ResearchInfrastructureDocumentType;
    relationDescription: MultilingualContent[];
}

export interface ResearchInfrastructureDocumentResponse extends ResearchInfrastructureDocumentRequest {
    id: number;
    documentTitleSr?: string;
    documentTitleOther?: string;
    documentType?: string;
    proofs: DocumentFileResponse[];
}

export enum PersonResearchInfrastructureContributionType {
    RESPONSIBLE_PERSON = "RESPONSIBLE_PERSON",
    OPERATOR = "OPERATOR",
    MAINTAINER = "MAINTAINER",
    TECHNICAL_CONTACT = "TECHNICAL_CONTACT",
    TRAINER = "TRAINER",
    USER = "USER"
}

export interface PersonResearchInfrastructureContribution extends PersonContribution {
    contributionType: PersonResearchInfrastructureContributionType;
    favorite?: boolean;
    keywords?: MultilingualContent[];
    uris?: string[];
    isMainContributor?: boolean;
    isInvitedContributor?: boolean;
    proofs?: DocumentFileResponse[];
    researchInfrastructureId?: number;
    researchInfrastructureName?: MultilingualContent[];
    researchInfrastructureKind?: ResearchInfrastructureKind;
}

export enum OrganisationUnitResearchInfrastructureContributionType {
    OWNER = "OWNER",
    OPERATOR = "OPERATOR",
    MAINTAINER = "MAINTAINER",
    HOST = "HOST",
    ACCESS_PROVIDER = "ACCESS_PROVIDER"
}

export interface OrganisationUnitResearchInfrastructureContribution {
    id?: number;
    researchInfrastructureId?: number;
    organisationUnitId?: number;
    organisationUnitName?: MultilingualContent[];
    displayOrganisationUnit: MultilingualContent[];
    contributionDescription: MultilingualContent[];
    contributionType: OrganisationUnitResearchInfrastructureContributionType;
    orderNumber: number;
    dateFrom?: string;
    dateTo?: string;
    uris?: string[];
    isMainContributor?: boolean;
    favorite?: boolean;
    contactPersonId?: number;
    contactPersonName?: PersonName;
    proofs?: DocumentFileResponse[];
}

export enum ProjectResearchInfrastructureType {
    USED = "USED",
    PROVIDED_FOR_USE = "PROVIDED_FOR_USE",
    ACQUIRED_THROUGH_PROJECT = "ACQUIRED_THROUGH_PROJECT",
    DEVELOPED_IN_PROJECT = "DEVELOPED_IN_PROJECT"
}

export interface ProjectResearchInfrastructure {
    id?: number;
    projectId: number;
    projectName?: MultilingualContent[];
    researchInfrastructureId?: number;
    researchInfrastructureName?: MultilingualContent[];
    researchInfrastructureKind?: ResearchInfrastructureKind;
    relationType: ProjectResearchInfrastructureType;
    dateFrom?: FlexibleDate;
    dateTo?: FlexibleDate;
    relationDescription: MultilingualContent[];
    providedById?: number;
    providedByName?: MultilingualContent[];
    fundingPartIds: number[];
    fundingParts?: FundingPart[];
    proofs?: DocumentFileResponse[];
}

export enum ResearchInfrastructureSkillType {
    OPERATION = "OPERATION",
    MAINTENANCE = "MAINTENANCE",
    CALIBRATION = "CALIBRATION",
    TRAINING = "TRAINING",
    SERVICE_DELIVERY = "SERVICE_DELIVERY"
}

export enum ResearchInfrastructureSkillLevel {
    BASIC = "BASIC",
    INTERMEDIATE = "INTERMEDIATE",
    ADVANCED = "ADVANCED",
    EXPERT = "EXPERT"
}

export interface ResearchInfrastructureSkill {
    id?: number;
    personId?: number;
    skillType: ResearchInfrastructureSkillType;
    skillLevel: ResearchInfrastructureSkillLevel;
    researchInfrastructureId?: number;
    researchInfrastructureName?: MultilingualContent[];
    researchInfrastructureKind?: ResearchInfrastructureKind;
    researchInfrastructureTypeId?: number;
    researchInfrastructureTypeName?: MultilingualContent[];
    description: MultilingualContent[];
}

export enum ResearchInfrastructureAssociationPath {
    DIRECT = "DIRECT",
    VIA_PERSONS = "VIA_PERSONS",
    BOTH = "BOTH"
}

export interface ResearchInfrastructureTableItem extends ResearchInfrastructureIndex {
    associationPath?: ResearchInfrastructureAssociationPath;
    directContributions?: OrganisationUnitResearchInfrastructureContribution[];
    personContributions?: PersonResearchInfrastructureContribution[];
}

export interface OrganisationUnitResearchInfrastructure {
    researchInfrastructure: ResearchInfrastructureIndex;
    associationPath: ResearchInfrastructureAssociationPath;
    directContributions: OrganisationUnitResearchInfrastructureContribution[];
    personContributions: PersonResearchInfrastructureContribution[];
}
