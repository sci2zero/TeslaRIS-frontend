import type { FlexibleDate, MonetaryAmount, MultilingualContent } from "@/models/Common";
import type { PersonContribution } from "@/models/PersonModel";
import type { Funding, FundingPart, PrepopulatedFundingMetadata } from "@/models/FundingModel";

export interface Project {
    id?: number;
    internalIdentifiers: string[];
    oldIds: string[];
    mergedIds: string[];
    doi?: string;
    raid?: string;
    nationalId?: string;
    name: MultilingualContent[];
    description: MultilingualContent[];
    nameAbbreviation: MultilingualContent[];
    keywords: MultilingualContent[];
    researchAreasId: number[];
    uris: string[];
    dateFrom?: FlexibleDate | null;
    dateTo?: FlexibleDate | null;
    status: ProjectStatus;
    collaborationType: ProjectCollaborationType;
    researchType: ProjectResearchType;
    notFunded?: boolean;
    costs?: MonetaryAmount;
    persons: PersonProjectContribution[];
    organisations: OrganisationUnitProjectContribution[];
    relations: ProjectsRelation[];
    // only used for DOI metadata prepopulation
    funding?: Funding;
}

export enum ProjectsRelationType {
    PART_OF = "PART_OF",
    PREDECESSOR = "PREDECESSOR"
}

export interface ProjectsRelation {
    id?: number;
    sourceProjectDescription: MultilingualContent[];
    targetProjectDescription: MultilingualContent[];
    relationType: ProjectsRelationType;
    dateFrom: string;
    dateTo: string;
    sourceProjectId?: number;
    targetProjectId?: number;
}

export interface PrepopulatedPerson {
    personId?: number;
    givenName: string;
    familyName: string;
    orcid: string;
    affiliationName: MultilingualContent[];
    affiliationRor: string;
    contributionType: PersonProjectContributionType;
}

export interface PrepopulatedOrganisation {
    organisationId?: number;
    organisationName: MultilingualContent[];
    country: string;
    netContribution?: MonetaryAmount;
    contributionType: OrganisationUnitProjectContributionType;
}

export interface PrepopulatedProjectMetadata {
    doi: string;
    name: MultilingualContent[];
    nameAbbreviation: MultilingualContent[];
    description: MultilingualContent[];
    keywords: MultilingualContent[];
    uris: string[];
    dateFrom: string;
    dateTo: string;
    costs?: MonetaryAmount;
    status: ProjectStatus;
    persons: PrepopulatedPerson[];
    organisations: PrepopulatedOrganisation[];
    funding?: PrepopulatedFundingMetadata;
}

export interface ProjectIndex {
    id: string;
    databaseId: number;
    nameSr: string;
    nameSrSortable: string;
    nameOther: string;
    nameOtherSortable: string;
    coordinatorNameSr: string;
    coordinatorNameOther: string;
    coordinatorId?: number;
    dateFrom?: string;
    dateFromDisplay?: string;
    dateTo?: string;
    dateToDisplay?: string;
    status?: ProjectStatus;
}

export interface PersonProjectContribution extends PersonContribution {
    contributionType: PersonProjectContributionType;
    investigationRole: PersonProjectInvestigationRole;
    otherRoleDescription: MultilingualContent[];
    fundingParts: FundingPart[];
    displayProject?: MultilingualContent[];
}

export interface OrganisationUnitProjectContribution {
    id?: number;
    organisationUnitId?: number;
    organisationUnitName?: MultilingualContent[];
    displayOrganisationUnit: MultilingualContent[];
    contributionDescription: MultilingualContent[];
    contributionType: OrganisationUnitProjectContributionType;
    orderNumber: number;
    dateFrom?: FlexibleDate | null;
    dateTo?: FlexibleDate | null;
    uris?: string[];
    isMainContributor?: boolean;
    fundingParts?: FundingPart[];
    netContribution?: MonetaryAmount;
}

export interface ProjectDocument {
    id?: number;
    projectId: number;
    documentId?: number;
    documentTitleSr?: string;
    documentTitleOther?: string;
    documentType?: string;
    textualDescription: MultilingualContent[];
    relationType: ProjectDocumentType;
    fundingParts?: FundingPart[];
}

export enum ProjectDocumentType {
    REPORT = "REPORT",
    RESULT = "RESULT",
    USED = "USED",
    INTERNAL = "INTERNAL"
}

export interface ProjectEvent {
    id?: number;
    projectId: number;
    eventId?: number;
    eventNameSr?: string;
    eventNameOther?: string;
    eventType?: string;
    textualDescription: MultilingualContent[];
    relationType: ProjectEventType;
    fundingParts?: FundingPart[];
}

export enum ProjectEventType {
    MEETING = "MEETING",
    PROJECT_RESULTS_PRESENTED_AT = "PROJECT_RESULTS_PRESENTED_AT",
    PUBLIC_EVENT_ORGANIZED_BY_PROJECT = "PUBLIC_EVENT_ORGANIZED_BY_PROJECT"
}

export enum ProjectStatus {
    SUBMITTED = "SUBMITTED",
    UNDER_EVALUATION = "UNDER_EVALUATION",
    ONGOING = "ONGOING",
    CANCELLED = "CANCELLED",
    CONCLUDED = "CONCLUDED",
    CLOSED = "CLOSED",
    INACTIVE = "INACTIVE"
}

export enum ProjectCollaborationType {
    INTERNAL = "INTERNAL",
    INTERNATIONAL_BILATERAL = "INTERNATIONAL_BILATERAL",
    INTERNATIONAL_MULTILATERAL = "INTERNATIONAL_MULTILATERAL",
    NATIONAL = "NATIONAL"
}

export enum ProjectResearchType {
    FUNDAMENTAL = "FUNDAMENTAL",
    INNOVATION = "INNOVATION",
    DEVELOPMENT = "DEVELOPMENT",
    STRATEGIC = "STRATEGIC",
    NETWORKING = "NETWORKING",
    CAPACITY_BUILDING = "CAPACITY_BUILDING",
    MOBILITY = "MOBILITY",
    INFRASTRUCTURE = "INFRASTRUCTURE",
    OTHER = "OTHER"
}

export enum PersonProjectContributionType {
    PRINCIPLE_INVESTIGATOR = "PRINCIPLE_INVESTIGATOR",
    CO_PRINCIPLE_INVESTIGATOR = "CO_PRINCIPLE_INVESTIGATOR",
    TEAM_MEMBER = "TEAM_MEMBER",
    CONTACT = "CONTACT",
    INKIND_CONTRIBUTOR = "INKIND_CONTRIBUTOR",
    CONTRACTOR = "CONTRACTOR",
    PARTICIPATION = "PARTICIPATION"
}

export enum OrganisationUnitProjectContributionType {
    COORDINATOR = "COORDINATOR",
    PARTNER = "PARTNER",
    CONSORTIUM_MEMBER = "CONSORTIUM_MEMBER",
    INKIND_CONTRIBUTOR = "INKIND_CONTRIBUTOR",
    CONTRACTOR = "CONTRACTOR",
    BENEFICIARY = "BENEFICIARY"
}

export enum PersonProjectInvestigationRole {
    RESEARCHER = "RESEARCHER",
    PHD_STUDENT_FELLOW = "PHD_STUDENT_FELLOW",
    TECHNICAL_DEVELOPMENT = "TECHNICAL_DEVELOPMENT",
    MASTER_STUDENT_FELLOW = "MASTER_STUDENT_FELLOW",
    SUPERVISOR = "SUPERVISOR",
    POSTDOC = "POSTDOC",
    POSTDOC_FELLOW = "POSTDOC_FELLOW",
    RESEARCH_FELLOW = "RESEARCH_FELLOW",
    INTEGRATION_INTO_RESEARCH_GRANT_FELLOW = "INTEGRATION_INTO_RESEARCH_GRANT_FELLOW",
    SCIENTIFIC_INITIATION_FELLOW = "SCIENTIFIC_INITIATION_FELLOW",
    RESEARCH_TECHNICIAN_FELLOW = "RESEARCH_TECHNICIAN_FELLOW",
    INVITED_SCIENTIST_FELLOW = "INVITED_SCIENTIST_FELLOW",
    SCIENCE_AND_TECHNOLOGY_MANAGEMENT_FELLOW = "SCIENCE_AND_TECHNOLOGY_MANAGEMENT_FELLOW",
    SCIENTIFIC_EXPEDITION = "SCIENTIFIC_EXPEDITION",
    OTHER = "OTHER",
    CO_SUPERVISOR = "CO_SUPERVISOR",
    SCIENCE_AND_TECHNOLOGY_MOBILITY_FELLOW = "SCIENCE_AND_TECHNOLOGY_MOBILITY_FELLOW",
    INSTITUTION_ENTERPRISE_MOBILITY_FELLOW = "INSTITUTION_ENTERPRISE_MOBILITY_FELLOW",
    INTERNATIONAL_INTERNSHIP_FELLOW = "INTERNATIONAL_INTERNSHIP_FELLOW",
    SABBATICAL_LEAVE_FELLOW = "SABBATICAL_LEAVE_FELLOW",
    RESIDENT_PHD_STUDENT_SUBSIDY = "RESIDENT_PHD_STUDENT_SUBSIDY",
    TECHNOLOGICAL_CONSULTANCY_FELLOW = "TECHNOLOGICAL_CONSULTANCY_FELLOW"
}
