import type { AxiosResponse } from "axios";
import { BaseService } from "./BaseService";
import axios from "axios";
import type { OrganisationUnitResearchInfrastructure, OrganisationUnitResearchInfrastructureContribution, PersonResearchInfrastructureContribution, ProjectResearchInfrastructure, ResearchInfrastructureDocumentRequest, ResearchInfrastructureDocumentResponse, ResearchInfrastructureIndex, ResearchInfrastructureKind, ResearchInfrastructureOperationalPeriod, ResearchInfrastructureRelationRequest, ResearchInfrastructureRelationResponse, ResearchInfrastructureRequest, ResearchInfrastructureResponse } from "@/models/ResearchInfrastructureModel";
import type { Page } from "@/models/Common";
import type { FundingPart } from "@/models/FundingModel";
import { AccessRights, type DocumentFileResponse, ResourceType } from "@/models/DocumentFileModel";
import { getNameFromOrdinal } from "@/utils/EnumUtil";


export class ResearchInfrastructureService extends BaseService {

  private static idempotencyKey: string = super.generateIdempotencyKey();

  async searchResearchInfrastructures(tokens: string, kinds: ResearchInfrastructureKind[] = []): Promise<AxiosResponse<Page<ResearchInfrastructureIndex>>> {
    let url = `research-infrastructure/simple-search?${tokens}`;
    kinds.forEach(kind => {
      url += `&kinds=${kind}`;
    });
    return super.sendRequest(axios.get, url);
  }

  async findResearchInfrastructuresForOrganisationUnit(organisationUnitId: number, includeIndirect: boolean, parameters: string): Promise<AxiosResponse<Page<OrganisationUnitResearchInfrastructure>>> {
    return super.sendRequest(axios.get, `research-infrastructure/for-organisation-unit/${organisationUnitId}?includeIndirect=${includeIndirect}${parameters}`);
  }

  async readResearchInfrastructure(researchInfrastructureId: number): Promise<AxiosResponse<ResearchInfrastructureResponse>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}`);
  }

  async canEdit(researchInfrastructureId: number): Promise<AxiosResponse<boolean>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/can-edit`);
  }

  async createResearchInfrastructure(body: ResearchInfrastructureRequest): Promise<AxiosResponse<ResearchInfrastructureResponse>> {
    return super.sendRequest(axios.post, "research-infrastructure", body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateResearchInfrastructure(researchInfrastructureId: number, body: ResearchInfrastructureRequest): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}`, body);
  }

  async deleteResearchInfrastructure(researchInfrastructureId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}`);
  }

  async addFile(researchInfrastructureId: number, attachment: any): Promise<AxiosResponse<DocumentFileResponse>> {
    attachment.accessRights = getNameFromOrdinal(AccessRights, attachment.accessRights);
    attachment.resourceType = getNameFromOrdinal(ResourceType, attachment.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}`, attachment, ResearchInfrastructureService.idempotencyKey);
  }

  async updateFile(researchInfrastructureId: number, attachment: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof attachment.accessRights === "number") {
      attachment.accessRights = getNameFromOrdinal(AccessRights, attachment.accessRights);
    }
    if (typeof attachment.resourceType === "number") {
      attachment.resourceType = getNameFromOrdinal(ResourceType, attachment.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/update-file`, attachment, ResearchInfrastructureService.idempotencyKey);
  }

  async deleteFile(researchInfrastructureId: number, documentFileId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/${documentFileId}`);
  }

  async readOperationalPeriods(researchInfrastructureId: number): Promise<AxiosResponse<ResearchInfrastructureOperationalPeriod[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/operational-period`);
  }

  async addOperationalPeriod(researchInfrastructureId: number, body: ResearchInfrastructureOperationalPeriod): Promise<AxiosResponse<ResearchInfrastructureOperationalPeriod>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/operational-period`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateOperationalPeriod(researchInfrastructureId: number, periodId: number, body: ResearchInfrastructureOperationalPeriod): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/operational-period/${periodId}`, body);
  }

  async deleteOperationalPeriod(researchInfrastructureId: number, periodId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/operational-period/${periodId}`);
  }

  async readRelations(researchInfrastructureId: number): Promise<AxiosResponse<ResearchInfrastructureRelationResponse[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/relation`);
  }

  async addRelation(researchInfrastructureId: number, body: ResearchInfrastructureRelationRequest): Promise<AxiosResponse<ResearchInfrastructureRelationResponse>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/relation`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateRelation(researchInfrastructureId: number, relationId: number, body: ResearchInfrastructureRelationRequest): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/relation/${relationId}`, body);
  }

  async deleteRelation(researchInfrastructureId: number, relationId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/relation/${relationId}`);
  }

  async addRelationProof(researchInfrastructureId: number, relationId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/relation/${relationId}`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async updateRelationProof(researchInfrastructureId: number, relationId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof proof.accessRights === "number") {
      proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    }
    if (typeof proof.resourceType === "number") {
      proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/relation/${relationId}/update-proof`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async deleteRelationProof(researchInfrastructureId: number, relationId: number, proofId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/relation/${relationId}/${proofId}`);
  }

  async readDocuments(researchInfrastructureId: number): Promise<AxiosResponse<ResearchInfrastructureDocumentResponse[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/document`);
  }

  async addDocument(researchInfrastructureId: number, body: ResearchInfrastructureDocumentRequest): Promise<AxiosResponse<ResearchInfrastructureDocumentResponse>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/document`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateDocument(researchInfrastructureId: number, researchInfrastructureDocumentId: number, body: ResearchInfrastructureDocumentRequest): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/document/${researchInfrastructureDocumentId}`, body);
  }

  async deleteDocument(researchInfrastructureId: number, researchInfrastructureDocumentId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/document/${researchInfrastructureDocumentId}`);
  }

  async addDocumentProof(researchInfrastructureId: number, researchInfrastructureDocumentId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/document/${researchInfrastructureDocumentId}`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async updateDocumentProof(researchInfrastructureId: number, researchInfrastructureDocumentId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof proof.accessRights === "number") {
      proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    }
    if (typeof proof.resourceType === "number") {
      proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/document/${researchInfrastructureDocumentId}/update-proof`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async deleteDocumentProof(researchInfrastructureId: number, researchInfrastructureDocumentId: number, proofId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/document/${researchInfrastructureDocumentId}/${proofId}`);
  }

  async readPersonContributions(researchInfrastructureId: number): Promise<AxiosResponse<PersonResearchInfrastructureContribution[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/person-contribution`);
  }

  async readContributionsForPerson(personId: number): Promise<AxiosResponse<PersonResearchInfrastructureContribution[]>> {
    return super.sendRequest(axios.get, `person/${personId}/research-infrastructure-contribution`);
  }

  async addPersonContribution(researchInfrastructureId: number, body: PersonResearchInfrastructureContribution): Promise<AxiosResponse<PersonResearchInfrastructureContribution>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/person-contribution`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updatePersonContribution(researchInfrastructureId: number, contributionId: number, body: PersonResearchInfrastructureContribution): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/person-contribution/${contributionId}`, body);
  }

  async deletePersonContribution(researchInfrastructureId: number, contributionId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/person-contribution/${contributionId}`);
  }

  async addPersonContributionProof(researchInfrastructureId: number, contributionId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/person-contribution/${contributionId}`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async updatePersonContributionProof(researchInfrastructureId: number, contributionId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof proof.accessRights === "number") {
      proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    }
    if (typeof proof.resourceType === "number") {
      proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/person-contribution/${contributionId}/update-proof`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async deletePersonContributionProof(researchInfrastructureId: number, contributionId: number, proofId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/person-contribution/${contributionId}/${proofId}`);
  }

  async readOrganisationUnitContributions(researchInfrastructureId: number): Promise<AxiosResponse<OrganisationUnitResearchInfrastructureContribution[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution`);
  }

  async addOrganisationUnitContribution(researchInfrastructureId: number, body: OrganisationUnitResearchInfrastructureContribution): Promise<AxiosResponse<OrganisationUnitResearchInfrastructureContribution>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateOrganisationUnitContribution(researchInfrastructureId: number, contributionId: number, body: OrganisationUnitResearchInfrastructureContribution): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution/${contributionId}`, body);
  }

  async deleteOrganisationUnitContribution(researchInfrastructureId: number, contributionId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution/${contributionId}`);
  }

  async addOrganisationUnitContributionProof(researchInfrastructureId: number, contributionId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution/${contributionId}`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async updateOrganisationUnitContributionProof(researchInfrastructureId: number, contributionId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof proof.accessRights === "number") {
      proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    }
    if (typeof proof.resourceType === "number") {
      proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution/${contributionId}/update-proof`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async deleteOrganisationUnitContributionProof(researchInfrastructureId: number, contributionId: number, proofId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/organisation-unit-contribution/${contributionId}/${proofId}`);
  }

  async readProjectLinks(researchInfrastructureId: number): Promise<AxiosResponse<ProjectResearchInfrastructure[]>> {
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/project`);
  }

  async readAvailableFundingParts(researchInfrastructureId: number, projectId: number, linkId?: number): Promise<AxiosResponse<FundingPart[]>> {
    const linkParameter = linkId ? `&linkId=${linkId}` : "";
    return super.sendRequest(axios.get, `research-infrastructure/${researchInfrastructureId}/project/funding-parts?projectId=${projectId}${linkParameter}`);
  }

  async addProjectLink(researchInfrastructureId: number, body: ProjectResearchInfrastructure): Promise<AxiosResponse<ProjectResearchInfrastructure>> {
    return super.sendRequest(axios.post, `research-infrastructure/${researchInfrastructureId}/project`, body, ResearchInfrastructureService.idempotencyKey);
  }

  async updateProjectLink(researchInfrastructureId: number, linkId: number, body: ProjectResearchInfrastructure): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure/${researchInfrastructureId}/project/${linkId}`, body);
  }

  async deleteProjectLink(researchInfrastructureId: number, linkId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/project/${linkId}`);
  }

  async addProjectLinkProof(researchInfrastructureId: number, linkId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/project/${linkId}`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async updateProjectLinkProof(researchInfrastructureId: number, linkId: number, proof: any): Promise<AxiosResponse<DocumentFileResponse>> {
    if (typeof proof.accessRights === "number") {
      proof.accessRights = getNameFromOrdinal(AccessRights, proof.accessRights);
    }
    if (typeof proof.resourceType === "number") {
      proof.resourceType = getNameFromOrdinal(ResourceType, proof.resourceType);
    }
    return super.sendMultipartFormDataRequest(axios.patch, `research-infrastructure/${researchInfrastructureId}/project/${linkId}/update-proof`, proof, ResearchInfrastructureService.idempotencyKey);
  }

  async deleteProjectLinkProof(researchInfrastructureId: number, linkId: number, proofId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure/${researchInfrastructureId}/project/${linkId}/${proofId}`);
  }
}

export default new ResearchInfrastructureService();
