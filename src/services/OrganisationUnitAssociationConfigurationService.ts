import type { AxiosResponse } from "axios";
import { BaseService } from "./BaseService";
import axios from "axios";
import type { OrganisationUnitAssociationConfiguration } from "@/models/OrganisationUnitModel";


export class OrganisationUnitAssociationConfigurationService extends BaseService {

  async fetchConfigurationForOrganisationUnit(organisationUnitId: number): Promise<AxiosResponse<OrganisationUnitAssociationConfiguration>> {
    return super.sendRequest(axios.get, `organisation-unit/association-configuration/${organisationUnitId}`);
  }

  async saveConfigurationForOrganisationUnit(organisationUnitId: number, body: OrganisationUnitAssociationConfiguration): Promise<AxiosResponse<OrganisationUnitAssociationConfiguration>> {
    return super.sendRequest(axios.patch, `organisation-unit/association-configuration/${organisationUnitId}`, body);
  }
}

export default new OrganisationUnitAssociationConfigurationService();
