import { ref, watchEffect } from 'vue'
import type { Ref } from 'vue'
import type { OUChartDisplaySettings } from '@/models/ChartDisplayConfigurationModel'
import ChartDisplayConfigurationService from '@/services/visualization/ChartDisplayConfigurationService'


export function useOUChartDisplay(organisationUnitId: Ref<number> | number) {
    const displaySettings = ref<OUChartDisplaySettings>();
    const loading = ref(false);
    const error = ref<string | null>(null);

    const loadDisplaySettings = async (id: number) => {
        loading.value = true;
        error.value = null;
        
        try {
            const response = await ChartDisplayConfigurationService.getChartDisplaySettingsForOrganisationUnit(id);
            displaySettings.value = response.data;
        } finally {
            loading.value = false;
        }
    };

    watchEffect(() => {
        const id = typeof organisationUnitId === 'number' ? organisationUnitId : organisationUnitId.value;
        if (id) {
            loadDisplaySettings(id);
        }
    });

    const shouldDisplayPublicationTab = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.publicationCountTotal.display ||
            settings.publicationCountByYear.display ||
            settings.publicationTypeByYear.display ||
            settings.publicationCategoryByYear.display;
    };

    const shouldDisplayTypeTab = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.publicationTypeRatio.display ||
            settings.publicationCategoryRatio.display;
    };

    const shouldDisplayStatisticsTab = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.viewCountTotal.display ||
            settings.viewCountByMonth.display ||
            settings.viewCountByCountry.display;
    };

    const shouldDisplayPublicationLeaderboards = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.publicationCountPersonLeaderboard.display ||
            settings.publicationCountSubUnitLeaderboard.display;
    };

    const shouldDisplayCitationLeaderboards = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.citationCountPersonLeaderboard.display ||
            settings.citationCountSubUnitLeaderboard.display;
    };

    const shouldDisplayAssessmentPointsLeaderboards = () => {
        if (!displaySettings.value) return false;
        
        const settings = displaySettings.value
        return settings.assessmentPointPersonLeaderboard.display ||
            settings.assessmentPointSubUnitLeaderboard.display;
    };

    const shouldDisplayProjectLeaderboards = () => {
        if (!displaySettings.value) return false;

        const settings = displaySettings.value
        return Boolean(settings.projectCountPersonLeaderboard?.display ||
            settings.projectCountSubUnitLeaderboard?.display);
    };

    const shouldDisplayFundingLeaderboards = () => {
        if (!displaySettings.value) return false;

        const settings = displaySettings.value
        return Boolean(settings.fundingPersonLeaderboard?.display ||
            settings.fundingSubUnitLeaderboard?.display);
    };

    const shouldDisplayLeaderboards = () => {
        if (!displaySettings.value) return false;
        
        return shouldDisplayPublicationLeaderboards() ||
            shouldDisplayCitationLeaderboards() ||
            shouldDisplayProjectLeaderboards() ||
            shouldDisplayFundingLeaderboards() ||
            shouldDisplayAssessmentPointsLeaderboards() ||
            Boolean(displaySettings.value.citationCountDocumentLeaderboard?.display ||
                displaySettings.value.viewCountPersonLeaderboard?.display ||
                displaySettings.value.viewCountDocumentLeaderboard?.display ||
                displaySettings.value.downloadCountDocumentLeaderboard?.display);
    };

    const shouldDisplayProjectsTab = () => {
        if (!displaySettings.value) return false;

        const settings = displaySettings.value
        return Boolean(settings.projectCountTotal?.display ||
            settings.projectCountByYear?.display);
    };

    const shouldDisplayFundingTab = () => {
        if (!displaySettings.value) return false;

        const settings = displaySettings.value
        return Boolean(settings.fundingTotal?.display ||
            settings.fundingByYear?.display);
    };

    const shouldDisplayVisualisations = () => {
        if (!displaySettings.value) return false;
        
        return shouldDisplayPublicationTab() ||
            shouldDisplayTypeTab() ||
            shouldDisplayStatisticsTab() ||
            shouldDisplayProjectsTab() ||
            shouldDisplayFundingTab();
    };

    return {
        displaySettings, loading, error,
        loadDisplaySettings, shouldDisplayStatisticsTab,
        shouldDisplayPublicationTab, shouldDisplayTypeTab,
        shouldDisplayPublicationLeaderboards,
        shouldDisplayCitationLeaderboards,
        shouldDisplayAssessmentPointsLeaderboards,
        shouldDisplayLeaderboards, shouldDisplayVisualisations,
        shouldDisplayProjectsTab, shouldDisplayFundingTab,
        shouldDisplayProjectLeaderboards, shouldDisplayFundingLeaderboards
    };
}
