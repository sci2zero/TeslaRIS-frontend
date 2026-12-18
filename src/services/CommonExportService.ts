import type { AxiosResponse } from "axios";
import { BaseService } from "./BaseService";
import axios from "axios";
import type { Page } from "@/models/Common";
import type { CommonExportFailureResponse, CommonExportStateResponse } from "@/models/CommonExportModel";


export class CommonExportService extends BaseService {

    async getStates(): Promise<AxiosResponse<CommonExportStateResponse[]>> {
        return super.sendRequest(axios.get, "common-export/states");
    }

    async getFailures(entityType: string, page: number, size: number): Promise<AxiosResponse<Page<CommonExportFailureResponse>>> {
        return super.sendRequest(axios.get, `common-export/states/${entityType}/failures?page=${page}&size=${size}`);
    }
}

export default new CommonExportService();
