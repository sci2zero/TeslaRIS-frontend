import { ResearchInfrastructureAssociationPath } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureAssociationPathSr = [
    { title: "Direktno", value: ResearchInfrastructureAssociationPath.DIRECT },
    { title: "Preko osoba", value: ResearchInfrastructureAssociationPath.VIA_PERSONS },
    { title: "Oboje", value: ResearchInfrastructureAssociationPath.BOTH }
];

export const researchInfrastructureAssociationPathEn = [
    { title: "Direct", value: ResearchInfrastructureAssociationPath.DIRECT },
    { title: "Through persons", value: ResearchInfrastructureAssociationPath.VIA_PERSONS },
    { title: "Both", value: ResearchInfrastructureAssociationPath.BOTH }
];

export const getResearchInfrastructureAssociationPathTitleFromValueAutoLocale = (value: ResearchInfrastructureAssociationPath) => {
    const locale = i18n.vueI18n.global.locale;

    let associationPathArray = researchInfrastructureAssociationPathEn;
    if (locale == "sr") {
        associationPathArray = researchInfrastructureAssociationPathSr;
    } else if (locale == "sr-cyr") {
        associationPathArray = transliterateContentToCyrillic(researchInfrastructureAssociationPathSr);
    }

    return (associationPathArray.find(item => item.value === value) || {}).title;
};
