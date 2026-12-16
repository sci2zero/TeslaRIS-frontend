import { ResearchInfrastructureOperationalStatus } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureOperationalStatusSr = [
    { title: "U funkciji", value: ResearchInfrastructureOperationalStatus.OPERATIONAL },
    { title: "Na održavanju", value: ResearchInfrastructureOperationalStatus.UNDER_MAINTENANCE },
    { title: "Privremeno nedostupno", value: ResearchInfrastructureOperationalStatus.TEMPORARILY_UNAVAILABLE },
    { title: "Van upotrebe", value: ResearchInfrastructureOperationalStatus.OUT_OF_SERVICE },
    { title: "Dostupno", value: ResearchInfrastructureOperationalStatus.AVAILABLE },
    { title: "Ukinuto", value: ResearchInfrastructureOperationalStatus.DISCONTINUED }
];

export const researchInfrastructureOperationalStatusEn = [
    { title: "Operational", value: ResearchInfrastructureOperationalStatus.OPERATIONAL },
    { title: "Under maintenance", value: ResearchInfrastructureOperationalStatus.UNDER_MAINTENANCE },
    { title: "Temporarily unavailable", value: ResearchInfrastructureOperationalStatus.TEMPORARILY_UNAVAILABLE },
    { title: "Out of service", value: ResearchInfrastructureOperationalStatus.OUT_OF_SERVICE },
    { title: "Available", value: ResearchInfrastructureOperationalStatus.AVAILABLE },
    { title: "Discontinued", value: ResearchInfrastructureOperationalStatus.DISCONTINUED }
];

export const getResearchInfrastructureOperationalStatusesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return researchInfrastructureOperationalStatusSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(researchInfrastructureOperationalStatusSr);
        default:
            return researchInfrastructureOperationalStatusEn;
    }
};

export const getResearchInfrastructureOperationalStatusTitleFromValueAutoLocale = (value: ResearchInfrastructureOperationalStatus) =>
    (getResearchInfrastructureOperationalStatusesForGivenLocale().find(item => item.value === value) || {}).title;
