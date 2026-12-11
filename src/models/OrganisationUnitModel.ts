import type { MultilingualContent } from "./Common";
import type { DocumentFileResponse } from "./DocumentFileModel";
import { type PostalAddress } from "./PersonModel";
import { ThesisType } from "./PublicationModel";

export interface OrganisationUnitIndex {
    id: string;
    nameSr: string;
    nameSrSortable: string;
    nameOther: string;
    nameOtherSortable: string;
    keywordsSr: string;
    keywordsOther: string;
    researchAreasSr: string;
    researchAreasSrSortable: string;
    researchAreasOther: string;
    researchAreasOtherSortable: string;
    databaseId: number;
    superOUId: number;
    superOUNameSr: string;
    superOUNameSrSortable: string;
    superOUNameOther: string;
    superOUNameOtherSortable: string;
    allowedThesisTypes: ThesisType[];
    employeeCount: number;
}

export interface OrganisationUnitRequest {
    name: MultilingualContent[];
    nameAbbreviation?: MultilingualContent[];
    keyword: MultilingualContent[];
    description?: MultilingualContent[];
    researchAreasId: number[];
    location?: GeoLocation;
    contact?: Contact;
    scopusAfid?: string;
    openAlexId?: string;
    ror?: string;
    ringgold?: string;
    fundref?: string;
    isni?: string;
    fctId?: string;
    taxNumber?: string;
    grid?: string;
    wikidata?: string;
    nationalId?: string;
    uris: string[];
    allowedThesisTypes: ThesisType[];
    clientInstitutionCris: boolean;
    institutionEmailDomainCris: string;
    validatingEmailDomainCris: boolean;
    allowingSubdomainsCris: boolean;
    clientInstitutionDl: boolean;
    institutionEmailDomainDl: string;
    validatingEmailDomainDl: boolean;
    allowingSubdomainsDl: boolean;
    legalEntity: boolean;
    sector?: OrganisationUnitSector;
    startup?: boolean;
    dateEstablished?: string;
    dateDissolved?: string;
    active?: boolean;
    numberOfEmployees?: string;
    postalAddress?: PostalAddress;
}

export enum OrganisationUnitSector {
    ACADEMIC = "ACADEMIC",
    COMPANY = "COMPANY",
    HEALTH = "HEALTH",
    INSTITUTION = "INSTITUTION",
    GOVERNMENT = "GOVERNMENT",
    OTHER = "OTHER",
    RESEARCH_INSTITUTE = "RESEARCH_INSTITUTE",
    SME = "SME",
    PRIVATE_NON_PROFIT = "PRIVATE_NON_PROFIT"
}

export interface OrganisationUnitResponse {
    id: number;
    name: MultilingualContent[];
    nameAbbreviation?: MultilingualContent[];
    description?: MultilingualContent[];
    keyword: MultilingualContent[];
    researchAreas: ResearchArea[];
    location?: GeoLocation;
    contact?: Contact;
    scopusAfid?: string;
    openAlexId?: string;
    ror? : string;
    ringgold?: string;
    fundref?: string;
    isni?: string;
    fctId?: string;
    grid?: string;
    wikidata?: string;
    nationalId?: string;
    taxNumber?: string;
    uris: string[];
    logoServerFilename?: string;
    logoBackgroundHex: string;
    allowedThesisTypes: ThesisType[];
    clientInstitutionCris: boolean;
    institutionEmailDomainCris: string;
    validatingEmailDomainCris: boolean;
    allowingSubdomainsCris: boolean;
    clientInstitutionDl: boolean;
    institutionEmailDomainDl: string;
    validatingEmailDomainDl: boolean;
    allowingSubdomainsDl: boolean;
    legalEntity: boolean;
    superInstitutionId: number;
    superInstitutionName: MultilingualContent[];
    sector?: OrganisationUnitSector;
    startup?: boolean;
    dateEstablished?: string;
    dateDissolved?: string;
    active?: boolean;
    numberOfEmployees?: string;
    postalAddress?: PostalAddress;
}

export enum OrganisationUnitsRelationType {
    BELONGS_TO = "BELONGS_TO",
    MEMBER_OF = "MEMBER_OF",
}

export interface OrganisationUnitRelationResponse {
    id: number;
    sourceAffiliationStatement: MultilingualContent[];
    targetAffiliationStatement: MultilingualContent[];
    relationType: OrganisationUnitsRelationType;
    dateFrom: string;
    dateTo: string;
    proofs: DocumentFileResponse[];
    sourceOrganisationUnitName: MultilingualContent[];
    sourceOrganisationUnitId: number;
    targetOrganisationUnitName: MultilingualContent[];
    targetOrganisationUnitId: number;
}

export interface OrganisationUnitRelationRequest {
    id: number,
    sourceAffiliationStatement: MultilingualContent[];
    targetAffiliationStatement: MultilingualContent[];
    relationType: OrganisationUnitsRelationType;
    dateFrom: string;
    dateTo: string;
    sourceOrganisationUnitId: number;
    targetOrganisationUnitId: number;
}

export interface ResearchArea {
    id? : number;
    name: MultilingualContent[];
    description: MultilingualContent[];
    superResearchArea?: ResearchArea;
}

export interface ResearchAreaNode {
    id : number;
    name: MultilingualContent[];
}

interface Contact {
    contactEmail: string;
    phoneNumber: string;
}

export interface GeoLocation {
    longitude: number;
    latitude: number;
    address?: string;
}

export interface InstitutionLogoRequest {
    file: File
    top: number;
    left: number;
    height: number;
    width: number;
    backgroundHex: string;
}

export interface OrganisationUnitTrustConfiguration {
    trustNewPublications: boolean;
    trustNewDocumentFiles: boolean;
}

export interface OrganisationUnitAssociationConfiguration {
    showOutputs: boolean;
    showProjects: boolean;
    showResearchInfrastructure: boolean;
    includeBySpecifiedAffiliation: boolean;
    includeByEmploymentDuringContribution: boolean;
    includeByCurrentEmployment: boolean;
}

export interface OrganisationUnitImportSource {
    importScopus: boolean;
    importOpenAlex: boolean;
    importWebOfScience: boolean;
    scopusConfigured?: boolean;
    webOfScienceConfigured?: boolean;
}

export interface InstitutionDefaultSubmissionContent {
    placeOfKeep: MultilingualContent[];
    typeOfTitle: MultilingualContent[];
}
