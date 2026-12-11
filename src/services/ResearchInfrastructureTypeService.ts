import type { AxiosResponse } from "axios";
import { BaseService } from "./BaseService";
import axios from "axios";
import type { Page } from "@/models/Common";
import type { ResearchInfrastructureKind, ResearchInfrastructureTypeNode, ResearchInfrastructureTypeRequest, ResearchInfrastructureTypeResponse } from "@/models/ResearchInfrastructureModel";
import i18n from "@/i18n";


export class ResearchInfrastructureTypeService extends BaseService {

  private static idempotencyKey: string = super.generateIdempotencyKey();

  async searchTypes(tokens: string, kind?: ResearchInfrastructureKind): Promise<AxiosResponse<Page<ResearchInfrastructureTypeResponse>>> {
    const kindParam = kind ? `&kind=${kind}` : "";
    return super.sendRequest(axios.get, `research-infrastructure-type/search?${tokens}&lang=${i18n.vueI18n.global.locale}${kindParam}`);
  }

  async readType(typeId: number): Promise<AxiosResponse<ResearchInfrastructureTypeResponse>> {
    return super.sendRequest(axios.get, `research-infrastructure-type/${typeId}`);
  }

  async fetchChildTypes(parentId: number, kind?: ResearchInfrastructureKind): Promise<AxiosResponse<ResearchInfrastructureTypeNode[]>> {
    const kindParam = kind ? `?kind=${kind}` : "";
    return super.sendRequest(axios.get, `research-infrastructure-type/children/${parentId}${kindParam}`);
  }

  async createType(body: ResearchInfrastructureTypeRequest): Promise<AxiosResponse<ResearchInfrastructureTypeResponse>> {
    return super.sendRequest(axios.post, "research-infrastructure-type", body, ResearchInfrastructureTypeService.idempotencyKey);
  }

  async updateType(typeId: number, body: ResearchInfrastructureTypeRequest): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `research-infrastructure-type/${typeId}`, body);
  }

  async deleteType(typeId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `research-infrastructure-type/${typeId}`);
  }
}

export default new ResearchInfrastructureTypeService();
