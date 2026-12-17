import { OrganisationUnitResearchInfrastructureContributionType } from "@/models/ResearchInfrastructureModel";
import i18n from ".";
import { transliterateContentToCyrillic } from "@/utils/StringUtil";

export const organisationUnitResearchInfrastructureContributionTypeSr = [
    { title: "Vlasnik", value: OrganisationUnitResearchInfrastructureContributionType.OWNER },
    { title: "Operater", value: OrganisationUnitResearchInfrastructureContributionType.OPERATOR },
    { title: "Održavalac", value: OrganisationUnitResearchInfrastructureContributionType.MAINTAINER },
    { title: "Domaćin", value: OrganisationUnitResearchInfrastructureContributionType.HOST },
    { title: "Pružalac pristupa", value: OrganisationUnitResearchInfrastructureContributionType.ACCESS_PROVIDER }
];

export const organisationUnitResearchInfrastructureContributionTypeEn = [
    { title: "Owner", value: OrganisationUnitResearchInfrastructureContributionType.OWNER },
    { title: "Operator", value: OrganisationUnitResearchInfrastructureContributionType.OPERATOR },
    { title: "Maintainer", value: OrganisationUnitResearchInfrastructureContributionType.MAINTAINER },
    { title: "Host", value: OrganisationUnitResearchInfrastructureContributionType.HOST },
    { title: "Access provider", value: OrganisationUnitResearchInfrastructureContributionType.ACCESS_PROVIDER }
];

export const getOrganisationUnitResearchInfrastructureContributionTypesForGivenLocale = () => {
    switch(i18n.vueI18n.global.locale) {
        case "sr":
            return organisationUnitResearchInfrastructureContributionTypeSr;
        case "sr-cyr":
            return transliterateContentToCyrillic(organisationUnitResearchInfrastructureContributionTypeSr);
        default:
            return organisationUnitResearchInfrastructureContributionTypeEn;
    }
};

export const getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale = (value: OrganisationUnitResearchInfrastructureContributionType) =>
    (getOrganisationUnitResearchInfrastructureContributionTypesForGivenLocale().find(item => item.value === value) || {}).title;
