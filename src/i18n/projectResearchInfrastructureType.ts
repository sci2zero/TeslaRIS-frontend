import { ProjectResearchInfrastructureType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const projectResearchInfrastructureTypeSr = [
    { title: "Korišćena u projektu", value: ProjectResearchInfrastructureType.USED },
    { title: "Ustupljena projektu na korišćenje", value: ProjectResearchInfrastructureType.PROVIDED_FOR_USE },
    { title: "Nabavljena kroz projekat", value: ProjectResearchInfrastructureType.ACQUIRED_THROUGH_PROJECT },
    { title: "Razvijena u projektu", value: ProjectResearchInfrastructureType.DEVELOPED_IN_PROJECT }
];

export const projectResearchInfrastructureTypeEn = [
    { title: "Used in project", value: ProjectResearchInfrastructureType.USED },
    { title: "Provided for use", value: ProjectResearchInfrastructureType.PROVIDED_FOR_USE },
    { title: "Acquired through project", value: ProjectResearchInfrastructureType.ACQUIRED_THROUGH_PROJECT },
    { title: "Developed in project", value: ProjectResearchInfrastructureType.DEVELOPED_IN_PROJECT }
];

export const getProjectResearchInfrastructureTypesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return projectResearchInfrastructureTypeSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(projectResearchInfrastructureTypeSr);
        default:
            return projectResearchInfrastructureTypeEn;
    }
};

export const getProjectResearchInfrastructureTypeTitleFromValueAutoLocale = (value: ProjectResearchInfrastructureType) =>
    (getProjectResearchInfrastructureTypesForGivenLocale().find(item => item.value === value) || {}).title;
