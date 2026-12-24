import { ResearchInfrastructureSkillType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureSkillTypeSr = [
    { title: "Rukovanje", value: ResearchInfrastructureSkillType.OPERATION },
    { title: "Održavanje", value: ResearchInfrastructureSkillType.MAINTENANCE },
    { title: "Kalibracija", value: ResearchInfrastructureSkillType.CALIBRATION },
    { title: "Obuka", value: ResearchInfrastructureSkillType.TRAINING },
    { title: "Pružanje usluge", value: ResearchInfrastructureSkillType.SERVICE_DELIVERY }
];

export const researchInfrastructureSkillTypeEn = [
    { title: "Operation", value: ResearchInfrastructureSkillType.OPERATION },
    { title: "Maintenance", value: ResearchInfrastructureSkillType.MAINTENANCE },
    { title: "Calibration", value: ResearchInfrastructureSkillType.CALIBRATION },
    { title: "Training", value: ResearchInfrastructureSkillType.TRAINING },
    { title: "Service delivery", value: ResearchInfrastructureSkillType.SERVICE_DELIVERY }
];

export const getResearchInfrastructureSkillTypesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return researchInfrastructureSkillTypeSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(researchInfrastructureSkillTypeSr);
        default:
            return researchInfrastructureSkillTypeEn;
    }
};

export const getResearchInfrastructureSkillTypeTitleFromValueAutoLocale = (value: ResearchInfrastructureSkillType) =>
    (getResearchInfrastructureSkillTypesForGivenLocale().find(item => item.value === value) || {}).title;
