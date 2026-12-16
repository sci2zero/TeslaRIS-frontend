import { PersonResearchInfrastructureContributionType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const personResearchInfrastructureContributionTypeSr = [
    { title: "Odgovorna osoba", value: PersonResearchInfrastructureContributionType.RESPONSIBLE_PERSON },
    { title: "Operater", value: PersonResearchInfrastructureContributionType.OPERATOR },
    { title: "Održavalac", value: PersonResearchInfrastructureContributionType.MAINTAINER },
    { title: "Tehnički kontakt", value: PersonResearchInfrastructureContributionType.TECHNICAL_CONTACT },
    { title: "Instruktor", value: PersonResearchInfrastructureContributionType.TRAINER },
    { title: "Korisnik", value: PersonResearchInfrastructureContributionType.USER }
];

export const personResearchInfrastructureContributionTypeEn = [
    { title: "Responsible person", value: PersonResearchInfrastructureContributionType.RESPONSIBLE_PERSON },
    { title: "Operator", value: PersonResearchInfrastructureContributionType.OPERATOR },
    { title: "Maintainer", value: PersonResearchInfrastructureContributionType.MAINTAINER },
    { title: "Technical contact", value: PersonResearchInfrastructureContributionType.TECHNICAL_CONTACT },
    { title: "Trainer", value: PersonResearchInfrastructureContributionType.TRAINER },
    { title: "User", value: PersonResearchInfrastructureContributionType.USER }
];

export const getPersonResearchInfrastructureContributionTypesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return personResearchInfrastructureContributionTypeSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(personResearchInfrastructureContributionTypeSr);
        default:
            return personResearchInfrastructureContributionTypeEn;
    }
};

export const getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale = (value: PersonResearchInfrastructureContributionType) =>
    (getPersonResearchInfrastructureContributionTypesForGivenLocale().find(item => item.value === value) || {}).title;
