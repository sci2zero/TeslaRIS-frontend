import type { MultilingualContent } from "./Common";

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
