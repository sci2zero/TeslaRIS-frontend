import { ResearchInfrastructureKind } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureKindSr = [
    { title: "Oprema", value: ResearchInfrastructureKind.EQUIPMENT },
    { title: "Objekat", value: ResearchInfrastructureKind.FACILITY },
    { title: "Usluga", value: ResearchInfrastructureKind.SERVICE }
];

export const researchInfrastructureKindEn = [
    { title: "Equipment", value: ResearchInfrastructureKind.EQUIPMENT },
    { title: "Facility", value: ResearchInfrastructureKind.FACILITY },
    { title: "Service", value: ResearchInfrastructureKind.SERVICE }
];

export const getResearchInfrastructureKindTitleFromValueAutoLocale = (value: ResearchInfrastructureKind) => {
    const locale = i18n.vueI18n.global.locale;

    let researchInfrastructureKindArray = researchInfrastructureKindEn;
    if (locale == "sr") {
        researchInfrastructureKindArray = researchInfrastructureKindSr;
    } else if (locale == "sr-cyr") {
        researchInfrastructureKindArray = transliterateContentToCyrillic(researchInfrastructureKindSr);
    }

    return (researchInfrastructureKindArray.find(item => item.value === value) || {}).title;
};

export const getResearchInfrastructureKindsForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return researchInfrastructureKindSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(researchInfrastructureKindSr);
        case "en":
            return researchInfrastructureKindEn;
    }
};
