import { ResearchInfrastructureDocumentType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureDocumentTypeSr = [
    { title: "Korišćeno u istraživanju", value: ResearchInfrastructureDocumentType.USED_IN_RESEARCH },
    { title: "Generisano", value: ResearchInfrastructureDocumentType.GENERATED },
    { title: "Opisano u", value: ResearchInfrastructureDocumentType.DESCRIBED_IN }
];

export const researchInfrastructureDocumentTypeEn = [
    { title: "Used in research", value: ResearchInfrastructureDocumentType.USED_IN_RESEARCH },
    { title: "Generated", value: ResearchInfrastructureDocumentType.GENERATED },
    { title: "Described in", value: ResearchInfrastructureDocumentType.DESCRIBED_IN }
];

export const getResearchInfrastructureDocumentTypesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return researchInfrastructureDocumentTypeSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(researchInfrastructureDocumentTypeSr);
        default:
            return researchInfrastructureDocumentTypeEn;
    }
};

export const getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale = (value: ResearchInfrastructureDocumentType) =>
    (getResearchInfrastructureDocumentTypesForGivenLocale().find(item => item.value === value) || {}).title;
