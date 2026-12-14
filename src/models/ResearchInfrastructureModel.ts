import type { ApproveStatus, FlexibleDate, MultilingualContent } from "./Common";
import type { DocumentFileResponse } from "./DocumentFileModel";
import type { GeoLocation } from "./OrganisationUnitModel";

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
