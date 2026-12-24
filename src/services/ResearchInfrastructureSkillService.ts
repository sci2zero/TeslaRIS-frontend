import type { AxiosResponse } from "axios";
import { BaseService } from "./BaseService";
import axios from "axios";
import type { ResearchInfrastructureSkill } from "@/models/ResearchInfrastructureModel";

export class ResearchInfrastructureSkillService extends BaseService {

  private static idempotencyKey: string = super.generateIdempotencyKey();

  async readSkills(personId: number): Promise<AxiosResponse<ResearchInfrastructureSkill[]>> {
    return super.sendRequest(axios.get, `person/${personId}/research-infrastructure-skill`);
  }

  async addSkill(personId: number, body: ResearchInfrastructureSkill): Promise<AxiosResponse<ResearchInfrastructureSkill>> {
    return super.sendRequest(axios.post, `person/${personId}/research-infrastructure-skill`, body, ResearchInfrastructureSkillService.idempotencyKey);
  }

  async updateSkill(personId: number, skillId: number, body: ResearchInfrastructureSkill): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.put, `person/${personId}/research-infrastructure-skill/${skillId}`, body);
  }

  async deleteSkill(personId: number, skillId: number): Promise<AxiosResponse<void>> {
    return super.sendRequest(axios.delete, `person/${personId}/research-infrastructure-skill/${skillId}`);
  }
}

export default new ResearchInfrastructureSkillService();
