import { ResearchInfrastructureSkillLevel } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureSkillLevelSr = [
    { title: "Osnovni", value: ResearchInfrastructureSkillLevel.BASIC },
    { title: "Srednji", value: ResearchInfrastructureSkillLevel.INTERMEDIATE },
    { title: "Napredni", value: ResearchInfrastructureSkillLevel.ADVANCED },
    { title: "Ekspertski", value: ResearchInfrastructureSkillLevel.EXPERT }
];

export const researchInfrastructureSkillLevelEn = [
    { title: "Basic", value: ResearchInfrastructureSkillLevel.BASIC },
    { title: "Intermediate", value: ResearchInfrastructureSkillLevel.INTERMEDIATE },
    { title: "Advanced", value: ResearchInfrastructureSkillLevel.ADVANCED },
    { title: "Expert", value: ResearchInfrastructureSkillLevel.EXPERT }
];

export const getResearchInfrastructureSkillLevelsForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return researchInfrastructureSkillLevelSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(researchInfrastructureSkillLevelSr);
        default:
            return researchInfrastructureSkillLevelEn;
    }
};

export const getResearchInfrastructureSkillLevelTitleFromValueAutoLocale = (value: ResearchInfrastructureSkillLevel) =>
    (getResearchInfrastructureSkillLevelsForGivenLocale().find(item => item.value === value) || {}).title;
