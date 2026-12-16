import { ResearchInfrastructureRelationType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const researchInfrastructureRelationTypeSr = [
    { title: "Deo je", value: ResearchInfrastructureRelationType.PART_OF },
    { title: "Koristi se za pružanje", value: ResearchInfrastructureRelationType.USED_TO_PROVIDE },
    { title: "Pruža pristup", value: ResearchInfrastructureRelationType.PROVIDES_ACCESS_TO },
    { title: "Zamenjuje", value: ResearchInfrastructureRelationType.REPLACES },
    { title: "Povezano sa", value: ResearchInfrastructureRelationType.RELATED_TO }
];

export const researchInfrastructureRelationTypeEn = [
    { title: "Part of", value: ResearchInfrastructureRelationType.PART_OF },
    { title: "Used to provide", value: ResearchInfrastructureRelationType.USED_TO_PROVIDE },
    { title: "Provides access to", value: ResearchInfrastructureRelationType.PROVIDES_ACCESS_TO },
    { title: "Replaces", value: ResearchInfrastructureRelationType.REPLACES },
    { title: "Related to", value: ResearchInfrastructureRelationType.RELATED_TO }
];

// The same relations, read from the side of the target.
export const researchInfrastructureIncomingRelationTypeSr = [
    { title: "Sadrži", value: ResearchInfrastructureRelationType.PART_OF },
    { title: "Pruža se pomoću", value: ResearchInfrastructureRelationType.USED_TO_PROVIDE },
    { title: "Pristup pruža", value: ResearchInfrastructureRelationType.PROVIDES_ACCESS_TO },
    { title: "Zamenjeno sa", value: ResearchInfrastructureRelationType.REPLACES },
    { title: "Povezano sa", value: ResearchInfrastructureRelationType.RELATED_TO }
];

export const researchInfrastructureIncomingRelationTypeEn = [
    { title: "Has part", value: ResearchInfrastructureRelationType.PART_OF },
    { title: "Provided using", value: ResearchInfrastructureRelationType.USED_TO_PROVIDE },
    { title: "Access provided by", value: ResearchInfrastructureRelationType.PROVIDES_ACCESS_TO },
    { title: "Replaced by", value: ResearchInfrastructureRelationType.REPLACES },
    { title: "Related to", value: ResearchInfrastructureRelationType.RELATED_TO }
];

export const getResearchInfrastructureRelationTypesForGivenLocale = (incoming = false) => {
    const typesSr = incoming ? researchInfrastructureIncomingRelationTypeSr : researchInfrastructureRelationTypeSr;

    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return typesSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(typesSr);
        default:
            return incoming ? researchInfrastructureIncomingRelationTypeEn : researchInfrastructureRelationTypeEn;
    }
};

export const getResearchInfrastructureRelationTypeTitleFromValueAutoLocale = (value: ResearchInfrastructureRelationType, incoming = false) =>
    (getResearchInfrastructureRelationTypesForGivenLocale(incoming).find(item => item.value === value) || {}).title;
