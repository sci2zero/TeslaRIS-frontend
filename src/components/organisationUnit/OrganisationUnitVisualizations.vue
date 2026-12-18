<template>
    <v-row
        v-if="initialDatesSet && currentTab !== 'statistics'"
        no-gutters
        class="align-center mt-2!"
        style="max-width: 250px;">
        <v-col cols="5">
            <v-text-field
                v-model="fromYear"
                type="number"
                density="compact"
                variant="outlined"
                hide-details
                :label="$t('fromLabel')"
                class="mr-2"
                :min="minYear"
                :max="min([maxYear, toYear])"
                @update:model-value="handleYearInput"
            />
        </v-col>
        <v-col cols="5">
            <v-text-field
                v-model="toYear"
                type="number"
                density="compact"
                variant="outlined"
                hide-details
                :label="$t('toLabel')"
                :min="max([minYear, fromYear])"
                :max="maxYear"
                @update:model-value="handleYearInput"
            />
        </v-col>
    </v-row>
    <v-row
        v-else-if="initialDatesSet && currentTab === 'statistics'"
        class="align-center mt-1!"
        style="max-width: 300px;">
        <v-col cols="6">
            <date-picker
                v-model="startDate"
                :label="$t('startDateLabel') + '*'"
                color="primary"
                required
                :allow-deletion="false"
            />
        </v-col>
        <v-col cols="6">
            <date-picker
                v-model="endDate"
                :label="$t('endDateLabel') + '*'"
                color="primary"
                required
                :allow-deletion="false"
            />
        </v-col>
    </v-row>

    <v-tabs
        v-if="organisationUnitId"
        v-model="currentTab"
        color="deep-purple-accent-4"
        align-tabs="start"
    >
        <v-tab v-show="displayPublicationsTab" value="publicationCount">
            {{ $t("publicationsLabel") }}
        </v-tab>
        <v-tab value="citationCount">
            {{ $t("citationCountLabel") }}
        </v-tab>
        <v-tab v-show="displayProjectsTab" value="projects">
            {{ $t("projectsLabel") }}
        </v-tab>
        <v-tab v-show="displayFundingTab" value="funding">
            {{ $t("fundingLabel") }}
        </v-tab>
        <v-tab value="collaborationNetwork">
            {{ $t("collaborationNetworkLabel") }}
        </v-tab>
        <v-tab v-show="displayStatisticsTab" value="statistics">
            {{ $t("viewsLabel") }}
        </v-tab>
    </v-tabs>

    <v-tabs-window
        v-if="organisationUnitId"
        v-model="currentTab"
    >
        <v-tabs-window-item value="publicationCount">
            <div v-if="canSeeDigitalLibraryAnalytics" class="mt-7">
                <v-checkbox
                    v-model="displayThesesLibraryAnalytics"
                    class="table-checkbox"
                    :label="$t('digitalLibraryAnalyticsLabel')"
                />
            </div>

            <v-row class="mt-10">
                <v-col
                    v-if="displaySettings?.publicationCountTotal.display"
                    cols="12" :md="displaySettings?.publicationCountTotal.spanWholeRow ? 12 : 6"
                    class="d-flex justify-center items-center">
                    <display-card
                        :display-value="totalPublicationCount"
                        :label="$t('totalPublicationsLabel')"
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.publicationCountByYear.display"
                    cols="12" :md="displaySettings?.publicationCountByYear.spanWholeRow ? 12 : 6">
                    <simple-bar-chart
                        :data="publicationsYearData"
                        :title="$t('numberOfPublicationsYearlyLabel')"
                        :y-label="$t('countLabel')"
                        @drill-down="showPublicationListModalBar"
                    />
                </v-col>
            </v-row>
            <v-row>
                <v-col
                    v-if="displaySettings?.publicationTypeRatio.display"
                    cols="12" :md="displaySettings?.publicationTypeRatio.spanWholeRow ? 12 : 6">
                    <pie-chart
                        :data="publicationTypeRatioData"
                        :title="$t('publicationTypeRatioLabel')"
                        :donut="true"
                        :show-percentage="true"
                        @drill-down="showPublicationListModalPie"
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.publicationTypeByYear.display"
                    cols="12" :md="displaySettings?.publicationTypeByYear.spanWholeRow ? 12 : 6">
                    <stacked-bar-chart
                        :data="publicationsYearTypeData"
                        :title="$t('numberOfPublicationsByTypeAndYearLabel')"
                        :y-label="$t('countLabel')"
                        @drill-down="showPublicationListModalBar"
                    />
                </v-col>
            </v-row>
            <v-row v-for="mCategoryCounts in commissionsYearMCategoryData" :key="mCategoryCounts.commissionName">
                <v-col
                    v-if="isAssessmentModuleEnabled && displaySettings?.publicationCategoryByYear.display"
                    cols="12" :md="displaySettings?.publicationCategoryByYear.spanWholeRow ? 12 : 6">
                    <stacked-bar-chart
                        :data="{categories: mCategoryCounts.categories, series: mCategoryCounts.series}"
                        :title="$t('numberOfPublicationsByMCategoryAndYearLabel')"
                        :subtitle="$t('commissionLabel') + ': ' + mCategoryCounts.commissionName"
                        :y-label="$t('countLabel')"
                    />
                </v-col>
            </v-row>
            <v-row
                v-for="mCategoryRatio in commissionMCategoryRatios"
                :key="mCategoryRatio.commissionName"
                class="mt-10 d-flex justify-center">
                <v-col
                    v-if="isAssessmentModuleEnabled && displaySettings?.publicationCategoryRatio.display"
                    cols="12" :md="displaySettings?.publicationCategoryRatio.spanWholeRow ? 8 : 6">
                    <pie-chart
                        :data="mCategoryRatio.data"
                        :title="$t('publicationMCategoryRatioLabel')"
                        :subtitle="$t('commissionLabel') + ': ' + mCategoryRatio.commissionName"
                        :donut="true"
                        :show-percentage="true"
                    />
                </v-col>
            </v-row>

            <div
                v-if="canSeeDigitalLibraryAnalytics && displayThesesLibraryAnalytics"
                ref="thesisLibraryAnalyticsRef">
                <div class="flex flex-col justify-center items-center text-center mt-14">
                    <h2 class="text-3xl font-semibold">
                        {{ $t("digitalLibraryAnalyticsLabel") }}
                    </h2>
                    <v-select
                        v-model="selectedThesisTypes"
                        class="no-empty-outline publication-type-select mt-3"
                        :items="thesisTypes"
                        :label="$t('thesisTypeLabel')"
                        return-object
                        multiple
                    />
                </div>

                <v-row class="mt-14!">
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisCountTotal.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisCountTotal.spanWholeRow ? 12 : 6"
                        class="d-flex justify-center items-center">
                        <display-card
                            :display-value="totalThesisCount"
                            :label="$t('totalThesesLabel')"
                        />
                    </v-col>
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisCountByYear.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisCountByYear.spanWholeRow ? 12 : 6">
                        <simple-bar-chart
                            :data="thesesYearData"
                            :title="$t('numberOfThesesYearlyLabel')"
                            :y-label="$t('countLabel')"
                            theses-data
                            @drill-down="showPublicationListModalBar"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisTypeRatio.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisTypeRatio.spanWholeRow ? 12 : 6">
                        <pie-chart
                            :data="thesisTypeRatioData"
                            :title="$t('thesisTypeRatioLabel')"
                            :donut="true"
                            :show-percentage="true"
                            @drill-down="showPublicationListModalPie"
                        />
                    </v-col>
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisTypeByYear.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisTypeByYear.spanWholeRow ? 12 : 6">
                        <stacked-bar-chart
                            :data="thesesYearTypeData"
                            :title="$t('numberOfThesesByTypeAndYearLabel')"
                            :y-label="$t('countLabel')"
                            @drill-down="showPublicationListModalBar"
                        />
                    </v-col>
                </v-row>
            </div>
        </v-tabs-window-item>
        <v-tabs-window-item value="citationCount">
            <v-row class="mt-10">
                <v-col
                    v-if="displaySettings?.citationCountTotal.display"
                    cols="12" :md="displaySettings?.citationCountTotal.spanWholeRow ? 12 : 6"
                    class="d-flex justify-center items-center">
                    <display-card
                        :display-value="totalCitationCount"
                        :label="$t('totalCitationsLabel')"
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.citationCountByYear.display"
                    cols="12" :md="displaySettings?.citationCountByYear.spanWholeRow ? 12 : 6">
                    <simple-bar-chart
                        :data="citationsYearData"
                        :title="$t('numberOfCitationsYearlyLabel')"
                        :y-label="$t('countLabel')"
                        show-trend-line
                    />
                </v-col>
            </v-row>
        </v-tabs-window-item>
        <v-tabs-window-item value="projects">
            <v-row class="mt-10">
                <v-col
                    v-if="displaySettings?.projectCountTotal?.display"
                    cols="12" :md="displaySettings?.projectCountTotal.spanWholeRow ? 12 : 6"
                    class="d-flex justify-center items-center">
                    <display-card
                        :display-value="totalProjectCount"
                        :label="$t('totalActiveProjectsLabel')"
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.projectCountByYear?.display"
                    cols="12" :md="displaySettings?.projectCountByYear.spanWholeRow ? 12 : 6">
                    <simple-bar-chart
                        :data="projectsYearData"
                        :title="$t('numberOfActiveProjectsYearlyLabel')"
                        :y-label="$t('countLabel')"
                        @drill-down="showProjectListModal"
                    />
                </v-col>
            </v-row>
        </v-tabs-window-item>
        <v-tabs-window-item value="funding">
            <v-row class="mt-10">
                <v-col
                    v-if="displaySettings?.fundingTotal?.display"
                    cols="12" :md="displaySettings?.fundingTotal.spanWholeRow ? 12 : 6"
                    class="d-flex flex-column justify-center items-center ga-4">
                    <display-card
                        v-for="total in fundingTotals"
                        :key="total.currency"
                        :display-value="total.amount"
                        :label="total.currency ? `${$t('totalAttributedFundingLabel')} (${total.currency})` : $t('totalAttributedFundingLabel')"
                        format-value
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.fundingByYear?.display"
                    cols="12" :md="displaySettings?.fundingByYear.spanWholeRow ? 12 : 6">
                    <simple-bar-chart
                        :data="fundingYearData"
                        :title="$t('attributedFundingYearlyLabel')"
                        :y-label="$t('amountLabel')"
                        :value-step="10000"
                        @drill-down="showFundingListModal"
                    />
                </v-col>
            </v-row>
            <p class="text-caption mt-4">
                {{ $t("attributedFundingNote") }}
            </p>
        </v-tabs-window-item>
        <v-tabs-window-item value="collaborationNetwork">
            <organisation-unit-collaboration-network
                v-if="initialDatesSet && collaborationNetworkReady"
                ref="collaborationNetworkRef"
                :organisation-unit-id="organisationUnitId"
                :year-from="Number(fromYear)"
                :year-to="Number(toYear)"
            />
        </v-tabs-window-item>
        <v-tabs-window-item value="statistics">
            <div v-if="canSeeDigitalLibraryAnalytics" class="mt-7">
                <v-checkbox
                    v-model="displayThesesLibraryAnalytics"
                    class="table-checkbox"
                    :label="$t('digitalLibraryAnalyticsLabel')"
                />
            </div>

            <v-row class="d-flex flex-row text-center mt-10">
                <v-col
                    v-if="displaySettings?.viewCountTotal.display"
                    cols="12" :md="displaySettings?.viewCountTotal.spanWholeRow ? 12 : 6"
                    class="d-flex justify-center items-center">
                    <display-card
                        :display-value="viewsByCountry.reduce((sum, entry) => sum += entry.value, 0)"
                        :label="$t('totalViewsLabel')"
                    />
                </v-col>
                <v-col
                    v-if="displaySettings?.viewCountByMonth.display"
                    cols="12" :md="displaySettings?.viewCountByMonth.spanWholeRow ? 8 : 6">
                    <simple-bar-chart
                        :data="viewsMonthly"
                        :title="$t('numberOfViewsMonthlyLabel')"
                        :y-label="$t('countLabel')"
                        show-trend-line
                    />
                </v-col>
            </v-row>
            <v-row class="mt-10 d-flex justify-center">
                <v-col
                    v-if="displaySettings?.viewCountByCountry.display"
                    cols="12" :md="displaySettings?.viewCountByCountry.spanWholeRow ? 8 : 6">
                    <WorldMapChart
                        :data="viewsByCountry"
                        :title="$t('viewsByCountryLabel')"
                        :subtitle="$t('globalTrafficOverviewLabel')"
                        :series-name="$t('totalViewsLabel')"
                        height="600px"
                        :no-country-entries-label="$t('noCountryViews')"
                    />
                </v-col>
            </v-row>

            <div
                v-if="canSeeDigitalLibraryAnalytics && displayThesesLibraryAnalytics"
                ref="thesisLibraryAnalyticsRef">
                <div class="flex flex-col justify-center items-center text-center mt-14">
                    <h2 class="text-3xl font-semibold">
                        {{ $t("digitalLibraryAnalyticsLabel") }}
                    </h2>
                    <v-select
                        v-model="selectedThesisTypes"
                        class="no-empty-outline publication-type-select mt-3"
                        :items="thesisTypes"
                        :label="$t('thesisTypeLabel')"
                        return-object
                        multiple
                    />
                </div>
            
                <v-row class="d-flex flex-row text-center mt-10">
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisViewCountTotal.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisViewCountTotal.spanWholeRow ? 12 : 6"
                        class="d-flex justify-center items-center">
                        <display-card
                            :display-value="viewsByCountryDl.reduce((sum, entry) => sum += entry.value, 0)"
                            :label="$t('totalViewsLabel')"
                        />
                    </v-col>
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisViewCountByMonth.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisViewCountByMonth.spanWholeRow ? 8 : 6">
                        <simple-bar-chart
                            :data="viewsMonthlyDL"
                            :title="$t('numberOfViewsMonthlyLabel')"
                            :y-label="$t('countLabel')"
                            show-trend-line
                        />
                    </v-col>
                </v-row>
                <v-row class="mt-10 d-flex justify-center">
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisViewCountByCountry.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisViewCountByCountry.spanWholeRow ? 8 : 6">
                        <WorldMapChart
                            :data="viewsByCountryDl"
                            :title="$t('viewsByCountryLabel')"
                            :subtitle="$t('globalTrafficOverviewLabel')"
                            :series-name="$t('totalViewsLabel')"
                            height="600px"
                            :no-country-entries-label="$t('noCountryViews')"
                        />
                    </v-col>
                </v-row>
                <v-row class="d-flex flex-row text-center mt-10">
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisDownloadCountTotal.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisDownloadCountTotal.spanWholeRow ? 12 : 6"
                        class="d-flex justify-center items-center">
                        <display-card
                            :display-value="downloadsByCountryDl.reduce((sum, entry) => sum += entry.value, 0)"
                            :label="$t('totalDownloadsLabel')"
                        />
                    </v-col>
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisDownloadCountByMonth.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisDownloadCountByMonth.spanWholeRow ? 8 : 6">
                        <simple-bar-chart
                            :data="downloadsMonthlyDL"
                            :title="$t('numberOfDownloadsMonthlyLabel')"
                            :y-label="$t('countLabel')"
                            show-trend-line
                        />
                    </v-col>
                </v-row>
                <v-row class="mt-10 d-flex justify-center">
                    <v-col
                        v-if="digitalLibraryDisplaySettings?.thesisDownloadCountByCountry.display"
                        cols="12" :md="digitalLibraryDisplaySettings?.thesisDownloadCountByCountry.spanWholeRow ? 8 : 6">
                        <WorldMapChart
                            :data="downloadsByCountryDl"
                            :title="$t('downloadsByCountryLabel')"
                            :subtitle="$t('globalTrafficOverviewLabel')"
                            :series-name="$t('totalDownloadsLabel')"
                            height="600px"
                            :no-country-entries-label="$t('noCountryDownloads')"
                        />
                    </v-col>
                </v-row>
            </div>
        </v-tabs-window-item>
    </v-tabs-window>

    <person-visualization-publications
        ref="publicationsViewRef"
        :institution-id="organisationUnitId"
        :publication-type="publicationType"
        :year-from="fromYearList"
        :year-to="toYearList"
        :publication-sub-type="publicationSubType"
    />

    <visualization-projects-dialog
        ref="projectsViewRef"
        :institution-id="organisationUnitId"
        :year="selectedProjectYear"
    />

    <visualization-funding-dialog
        ref="fundingViewRef"
        :institution-id="organisationUnitId"
        :year="selectedFundingYear"
    />
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, type PropType, ref, watch } from 'vue';
import StackedBarChart, { type StackedBarSeries } from '../charts/StackedBarChart.vue';
import OrganisationUnitVisualizationService from '@/services/visualization/OrganisationUnitVisualizationService';
import { MCategory, type YearlyCounts } from '@/models/Common';
import { PublicationType, ThesisType } from '@/models/PublicationModel';
import { getPublicationTypeTitleFromValueAutoLocale } from '@/i18n/publicationType';
import PieChart, { type PieDataItem } from '../charts/PieChart.vue';
import SimpleBarChart, { type BarSeries } from '../charts/SimpleBarChart.vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import WorldMapChart from '../charts/WorldMapChart.vue';
import type { CountryStatisticsData } from '../charts/WorldMapChart.vue';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import DisplayCard from '../charts/DisplayCard.vue';
import { max, min } from 'lodash';
import DatePicker from '../core/DatePicker.vue';
import { getFallbackYearRange, localiseDate } from '@/utils/DateUtil';
import type { DigitalLibraryChartDisplaySettings, OUChartDisplaySettings } from '@/models/ChartDisplayConfigurationModel';
import lodash from "lodash";
import PersonVisualizationPublications from '../person/PersonVisualizationPublications.vue';
import VisualizationProjectsDialog from '@/components/project/VisualizationProjectsDialog.vue';
import VisualizationFundingDialog from '@/components/project/VisualizationFundingDialog.vue';
import OrganisationUnitCollaborationNetwork from './OrganisationUnitCollaborationNetwork.vue';
import DigitalLibraryVisualizationService from '@/services/visualization/DigitalLibraryVisualizationService';
import { getThesisTitleFromValueAutoLocale, getThesisTypesForGivenLocale } from '@/i18n/thesisType';
import { useUserRole } from '@/composables/useUserRole';
import { StatisticsType } from '@/models/AssessmentModel';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation.js';


const props = defineProps({
    organisationUnitId: {
        type: Number,
        required: true
    },
    displaySettings: {
        type: Object as PropType<OUChartDisplaySettings | undefined>,
        required: true
    },
    digitalLibraryDisplaySettings: {
        type: Object as PropType<DigitalLibraryChartDisplaySettings | undefined>,
        required: true
    },
    displayPublicationsTab: {
        type: Boolean,
        required: true
    },
    displayTypeRatiosTab: {
        type: Boolean,
        required: true
    },
    displayStatisticsTab: {
        type: Boolean,
        required: true
    },
    displayProjectsTab: {
        type: Boolean,
        default: false
    },
    displayFundingTab: {
        type: Boolean,
        default: false
    },
    isDigitalLibraryClient: {
        type: Boolean,
        default: false
    }
});

const { 
    loaded,
    fetchCrisContextInformation,
    isAssessmentModuleEnabled,
    isDigitalLibraryEnabled
 } = useCrisContextInformation();

const publicationsYearTypeData = ref<{ categories: string[]; series: StackedBarSeries[]; }>();
const publicationsYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const publicationTypeRatioData = ref<PieDataItem[]>([]);
const citationsYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const totalPublicationCount = ref<number>(-1);
const totalCitationCount = ref<number>(-1);

const projectsYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const totalProjectCount = ref<number>(-1);
const projectActivityLoaded = ref(false);
const selectedProjectYear = ref<number>(0);
const projectsViewRef = ref<typeof VisualizationProjectsDialog>();

const fundingYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const fundingTotals = ref<{ currency: string, amount: number }[]>([{ currency: "", amount: -1 }]);
const fundingLoaded = ref(false);
const selectedFundingYear = ref<number>(0);
const fundingViewRef = ref<typeof VisualizationFundingDialog>();

const currentRoute = useRoute();
const collaborationNetworkRef = ref<typeof OrganisationUnitCollaborationNetwork>();
const collaborationNetworkReady = ref(false);

const viewsMonthly = ref<{ categories: string[]; series: BarSeries[]; }>();
const viewsByCountry = ref<CountryStatisticsData[]>([]);

const viewsMonthlyDL = ref<{ categories: string[]; series: BarSeries[]; }>();
const downloadsMonthlyDL = ref<{ categories: string[]; series: BarSeries[]; }>();
const viewsByCountryDl = ref<CountryStatisticsData[]>([]);
const downloadsByCountryDl = ref<CountryStatisticsData[]>([]);

const commissionMCategoryRatios = ref<{commissionName: string, data: PieDataItem[]}[]>([]);
const commissionsYearMCategoryData = ref<{commissionName: string, categories: string[]; series: StackedBarSeries[]; }[]>([]);

const i18n = useI18n();
const currentTab = ref("publicationCount");

const initialDatesSet = ref(false);
const fromYear = ref<number>(0);
const toYear = ref<number>(0);
const minYear = ref(0);
const maxYear = ref(0);
const isFallbackYearRange = ref(false);
const yearsChosenByUser = ref(false);

const startDate = ref<string>("");
const endDate = ref<string>("");

const publicationType = ref();
const fromYearList = ref<number>(0);
const toYearList = ref<number>(0);
const publicationSubType = ref<ThesisType | null>(null);
const publicationsViewRef = ref<typeof PersonVisualizationPublications>();

const handleYearChange = lodash.debounce(() => {
    if (initialDatesSet.value) {
        if (fromYear.value < minYear.value) {
            fromYear.value = minYear.value;
        } else if (fromYear.value > maxYear.value) {
            fromYear.value = maxYear.value;
        }

        if (toYear.value < minYear.value) {
            toYear.value = minYear.value;
        } else if (toYear.value > maxYear.value) {
            toYear.value = maxYear.value;
        }
        
        if (fromYear.value > toYear.value) {
            fromYear.value = toYear.value;
        }

        if (toYear.value < fromYear.value) {
            toYear.value = fromYear.value;
        }

        getOrganisationUnitPublicationCounts(props.organisationUnitId, fromYear.value, toYear.value);

        projectActivityLoaded.value = false;
        if (currentTab.value === "projects") {
            getOrganisationUnitProjectActivity(props.organisationUnitId);
        }

        fundingLoaded.value = false;
        if (currentTab.value === "funding") {
            getOrganisationUnitFunding(props.organisationUnitId);
        }

        nextTick(() => collaborationNetworkRef.value?.fetchCollaborationNetwork());
    }
}, 1500);

const handleYearInput = () => {
    yearsChosenByUser.value = true;
    isFallbackYearRange.value = false;
    handleYearChange();
};

watch([startDate, endDate], () => {
    if (!startDate.value || !endDate.value) {
        return;
    }

    const start = new Date(startDate.value);
    const end = new Date(endDate.value);

    if (end < start) {
        const newStart = end.toISOString();
        const newEnd = start.toISOString();

        startDate.value = newStart;
        endDate.value = newEnd;

        return;
    }

    getOrganisationUnitStatistics(
        props.organisationUnitId,
        start.toISOString().split("T")[0],
        end.toISOString().split("T")[0]
    );
});

// The module toggles arrive from the server, so the first fetch waits for them.
onMounted(async () => {
    if (!loaded.value) {
        await fetchCrisContextInformation();
    }

    const publicationCountsRequest = getOrganisationUnitPublicationCounts(props.organisationUnitId);

    endDate.value = (new Date()).toISOString().split("T")[0];

    const currentDate = new Date();
    currentDate.setFullYear((new Date()).getFullYear() - 1);
    startDate.value = currentDate.toISOString().split("T")[0];

    if (currentRoute.query.displayCollaborationNetwork === "true") {
        publicationCountsRequest.finally(() => currentTab.value = "collaborationNetwork");
    } else {
        deduceStartTab();
    }
});

watch(currentTab, () => {
    fetchVisualizationsData();
});

const fetchVisualizationsData = () => {
    if(!props.organisationUnitId) {
        return;
    }

    if (currentTab.value === "collaborationNetwork") {
        prepareCollaborationNetwork();
    } else if (currentTab.value === "projects") {
        if (!projectActivityLoaded.value) {
            getOrganisationUnitProjectActivity(props.organisationUnitId);
        }
    } else if (currentTab.value === "funding") {
        if (!fundingLoaded.value) {
            getOrganisationUnitFunding(props.organisationUnitId);
        }
    } else if (currentTab.value !== "statistics" && totalPublicationCount.value === 0) {
        getOrganisationUnitPublicationCounts(props.organisationUnitId);
    } else if (currentTab.value === "statistics" && viewsByCountry.value.length === 0) {
        getOrganisationUnitStatistics(
            props.organisationUnitId,
            startDate.value.split("T")[0],
            endDate.value.split("T")[0]);
    }
};

const getOUCitationCounts = (institutionId: number, from: number, to: number) => {
    OrganisationUnitVisualizationService.getOrganisationUnitCitationCountsByYear(institutionId, from, to)
    .then(async response => {
        const yearlyCounts: Record<number, number> = response.data;

        const citationData = Object.entries(yearlyCounts)
            .map(([year, count]) => ({
                year: parseInt(year),
                count: count
            }))
            .sort((a, b) => a.year - b.year);

        const categories = citationData.map(item => String(item.year));
        const citationSeries = [{
            name: i18n.t("citationCountLabel"),
            data: citationData.map(item => item.count)
        }];

        if(citationData.length > 0 && !initialDatesSet.value) {
            minYear.value = citationData[0].year;
            maxYear.value = citationData[citationData.length - 1].year;
            initialDatesSet.value = true;
            fromYear.value = minYear.value;
            toYear.value = maxYear.value;
        }

        totalCitationCount.value = citationData.reduce((sum, item) => sum + item.count, 0);

        citationsYearData.value = { categories, series: citationSeries };
    });
};

const {
    isInstitutionalLibrarian,
    isHeadOfLibrary
} = useUserRole();

const thesisTypes = computed(() => getThesisTypesForGivenLocale());
const selectedThesisTypes = ref<{ title: string, value: ThesisType }[]>([]);

const displayThesesLibraryAnalytics = ref();

const canSeeDigitalLibraryAnalytics = computed(
    () => isDigitalLibraryEnabled.value && props.isDigitalLibraryClient);

watch(canSeeDigitalLibraryAnalytics, (canSee) => {
    displayThesesLibraryAnalytics.value =
        canSee && (isInstitutionalLibrarian.value || isHeadOfLibrary.value);
}, { immediate: true });

const thesesYearTypeData = ref<{ categories: string[]; series: StackedBarSeries[]; }>();
const thesesYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const thesisTypeRatioData = ref<PieDataItem[]>([]);
const totalThesisCount = ref<number>(0);

watch([
        displayThesesLibraryAnalytics,
        selectedThesisTypes
    ], () => {
        fetchDigitalLibraryData();
    }
);

const fetchDigitalLibraryData = () => {
    if (!canSeeDigitalLibraryAnalytics.value) {
        return;
    }

    if (fromYear.value == 0 || toYear.value == 0) {
        return;
    }

    DigitalLibraryVisualizationService.getOrganisationUnitThesisCountsByYear(
        props.organisationUnitId,
        selectedThesisTypes.value.map(t => t.value),
        fromYear.value, toYear.value
    ).then(async response => {
        const yearlyCounts: YearlyCounts[] = response.data;

        const categories = yearlyCounts.map(yc => String(yc.year));

        const typeSeries: any[] = Object.values(ThesisType).map(pubType => ({
            name: getThesisTitleFromValueAutoLocale(pubType),
            data: yearlyCounts.map(yc => yc.countsByCategory[pubType] ?? 0)
        }));

        const totalSeries = [{
            name: i18n.t("publicationsLabel"),
            data: yearlyCounts.map(yc => 
                Object.values(yc.countsByCategory).reduce((sum, count) => sum + (count ?? 0), 0)
            )
        }];

        thesisTypeRatioData.value = Object.values(ThesisType).map(pubType => {
            const total = yearlyCounts.reduce((sum, yc) => {
                return sum + (yc.countsByCategory[pubType] ?? 0);
            }, 0);

            return {
                name: getThesisTitleFromValueAutoLocale(pubType) as string,
                value: total
            };
        });

        totalThesisCount.value = totalSeries.reduce(
            (sum, series) => sum + series.data.reduce((s, v) => s + v, 0), 0
        );

        thesesYearTypeData.value = { categories, series: typeSeries };
        thesesYearData.value = { categories, series: totalSeries };
    });

    getDigitalLibraryStatistics(props.organisationUnitId, startDate.value.split("T")[0], endDate.value.split("T")[0]);
};

const getOrganisationUnitPublicationCounts = (organisationUnitId: number, from: number | null = null, to: number | null = null) => {
    return OrganisationUnitVisualizationService.getOrganisationUnitPublicationCountsByYear(organisationUnitId, from, to)
    .then(async response => {
        const yearlyCounts: YearlyCounts[] = response.data;

        const categories = yearlyCounts.map(yc => String(yc.year));

        if (categories.length > 0 && !yearsChosenByUser.value) {
            extendYearRange(parseInt(categories[0]), parseInt(categories[categories.length - 1]));
        } else if (categories.length === 0 && !initialDatesSet.value) {
            setFallbackYearRange();
        }

        const typeSeries: any[] = Object.values(PublicationType).map(pubType => ({
            name: getPublicationTypeTitleFromValueAutoLocale(pubType),
            data: yearlyCounts.map(yc => yc.countsByCategory[pubType] ?? 0)
        }));

        const totalSeries = [{
            name: i18n.t("publicationsLabel"),
            data: yearlyCounts.map(yc => 
                Object.values(yc.countsByCategory).reduce((sum, count) => sum + (count ?? 0), 0)
            )
        }];

        publicationTypeRatioData.value = Object.values(PublicationType).map(pubType => {
            const total = yearlyCounts.reduce((sum, yc) => {
                return sum + (yc.countsByCategory[pubType] ?? 0);
            }, 0);

            return {
                name: getPublicationTypeTitleFromValueAutoLocale(pubType) as string,
                value: total
            };
        });


        totalPublicationCount.value = totalSeries.reduce(
            (sum, series) => sum + series.data.reduce((s, v) => s + v, 0), 0
        );

        publicationsYearTypeData.value = { categories, series: typeSeries };
        publicationsYearData.value = { categories, series: totalSeries };

        if (totalPublicationCount.value > 0) {
            getMCategoryCounts(organisationUnitId);
            getOUCitationCounts(props.organisationUnitId, fromYear.value, toYear.value);

            if (displayThesesLibraryAnalytics.value) {
                fetchDigitalLibraryData();
            }
        }
    });
};

const getOrganisationUnitProjectActivity = (organisationUnitId: number) => {
    const useSelectedYears = yearsChosenByUser.value;

    return OrganisationUnitVisualizationService.getProjectActivity(
        organisationUnitId,
        useSelectedYears ? fromYear.value : null,
        useSelectedYears ? toYear.value : null
    ).then(response => {
        const activity = response.data;
        projectActivityLoaded.value = true;

        if (extendYearRange(activity.minYear, activity.maxYear)) {
            reloadForExtendedYearRange();
        }

        totalProjectCount.value = activity.total;
        projectsYearData.value = {
            categories: activity.yearlyCounts.map(yearlyCount => String(yearlyCount.year)),
            series: [{
                name: i18n.t("projectsLabel"),
                data: activity.yearlyCounts.map(yearlyCount => yearlyCount.count)
            }]
        };
    });
};

const prepareCollaborationNetwork = () => {
    if (collaborationNetworkReady.value) {
        return;
    }

    const projectActivityRequest = projectActivityLoaded.value
        ? Promise.resolve()
        : getOrganisationUnitProjectActivity(props.organisationUnitId);

    projectActivityRequest.finally(() => collaborationNetworkReady.value = true);
};

const hasRealYearRange = () => Boolean(minYear.value || maxYear.value) && !isFallbackYearRange.value;

const setFallbackYearRange = () => {
    const fallbackYearRange = getFallbackYearRange();
    minYear.value = fallbackYearRange.from;
    maxYear.value = fallbackYearRange.to;
    fromYear.value = minYear.value;
    toYear.value = maxYear.value;
    isFallbackYearRange.value = true;
    initialDatesSet.value = true;
};

const extendYearRange = (dataMinYear: number | null, dataMaxYear: number | null) => {
    if (dataMinYear === null || dataMaxYear === null) {
        return false;
    }

    const previousFromYear = fromYear.value;
    const previousToYear = toYear.value;

    if (hasRealYearRange()) {
        minYear.value = Math.min(minYear.value, dataMinYear);
        maxYear.value = Math.max(maxYear.value, dataMaxYear);
    } else {
        minYear.value = dataMinYear;
        maxYear.value = dataMaxYear;
        isFallbackYearRange.value = false;
        initialDatesSet.value = true;
    }

    if (!yearsChosenByUser.value) {
        fromYear.value = minYear.value;
        toYear.value = maxYear.value;
    }

    return fromYear.value !== previousFromYear || toYear.value !== previousToYear;
};

const reloadForExtendedYearRange = () => {
    getOrganisationUnitPublicationCounts(props.organisationUnitId, fromYear.value, toYear.value);
    nextTick(() => collaborationNetworkRef.value?.fetchCollaborationNetwork());
};

const getOrganisationUnitFunding = (organisationUnitId: number) => {
    const useSelectedYears = yearsChosenByUser.value;

    OrganisationUnitVisualizationService.getFundingAttribution(
        organisationUnitId,
        useSelectedYears ? fromYear.value : null,
        useSelectedYears ? toYear.value : null
    ).then(response => {
        const attribution = response.data;
        fundingLoaded.value = true;

        if (extendYearRange(attribution.minYear, attribution.maxYear)) {
            reloadForExtendedYearRange();
        }

        const currencies = Object.keys(attribution.totalByCurrency).sort();
        fundingTotals.value = currencies.length > 0 ?
            currencies.map(currency => ({ currency, amount: attribution.totalByCurrency[currency] })) :
            [{ currency: "", amount: 0 }];

        fundingYearData.value = {
            categories: attribution.yearly.map(yearly => String(yearly.year)),
            series: currencies.map(currency => ({
                name: currency,
                data: attribution.yearly.map(yearly => yearly.amountByCurrency[currency] ?? 0)
            }))
        };
    });
};

const showFundingListModal = (_: unknown, year: number) => {
    if (fundingViewRef.value && year) {
        selectedFundingYear.value = year;
        nextTick(() => fundingViewRef.value?.open());
    }
};

const showProjectListModal = (_: unknown, year: number) => {
    if (projectsViewRef.value && year) {
        selectedProjectYear.value = year;
        // Opens after the dialog has received the new year, so it fetches that year
        nextTick(() => projectsViewRef.value?.open());
    }
};

const getOrganisationUnitStatistics = (organisationUnitId: number, startDate: string, endDate: string) => {
    OrganisationUnitVisualizationService.getOrganisationUnitViewsByCountry(
        organisationUnitId, startDate, endDate
    ).then(response => {
        viewsByCountry.value = response.data;
    });

    OrganisationUnitVisualizationService.getMonthlyViewsForOrganisationUnit(
        organisationUnitId, startDate, endDate
    ).then(response => {
        const categories: string[] = [];
        const series: number[] = [];
        
        Object.entries(response.data).forEach(pair => {
            categories.push(localiseDate(pair[0]));
            series.push(pair[1]);
        });

        viewsMonthly.value = {
            categories: categories, series: [
                {name: i18n.t("viewsLabel"), data: series}
            ]
        };
    });
};

const getDigitalLibraryStatistics = (organisationUnitId: number, startDate: string, endDate: string) => {
    const allowedTypes = selectedThesisTypes.value.map(type => type.value);

    DigitalLibraryVisualizationService.getDigitalLibraryStatisticsByCountry(
        organisationUnitId, startDate, endDate,
        StatisticsType.VIEW, allowedTypes
    ).then(response => {
        viewsByCountryDl.value = response.data;
    });

    DigitalLibraryVisualizationService.getDigitalLibraryStatisticsByCountry(
        organisationUnitId, startDate, endDate,
        StatisticsType.DOWNLOAD, allowedTypes
    ).then(response => {
        downloadsByCountryDl.value = response.data;
    });

    DigitalLibraryVisualizationService.getMonthlyStatisticsForDigitalLibrary(
        organisationUnitId,
        startDate, endDate,
        StatisticsType.VIEW,
        allowedTypes
    ).then(response => {
        const categories: string[] = [];
        const series: number[] = [];
        
        Object.entries(response.data).forEach(pair => {
            categories.push(localiseDate(pair[0]));
            series.push(pair[1]);
        });

        viewsMonthlyDL.value = {
            categories: categories, series: [
                {name: i18n.t("viewsLabel"), data: series}
            ]
        };
    });

    DigitalLibraryVisualizationService.getMonthlyStatisticsForDigitalLibrary(
        organisationUnitId,
        startDate, endDate,
        StatisticsType.DOWNLOAD,
        allowedTypes
    ).then(response => {
        const categories: string[] = [];
        const series: number[] = [];
        
        Object.entries(response.data).forEach(pair => {
            categories.push(localiseDate(pair[0]));
            series.push(pair[1]);
        });

        downloadsMonthlyDL.value = {
            categories: categories, series: [
                {name: i18n.t("downloadsLabel"), data: series}
            ]
        };
    });
};

const getMCategoryCounts = (organisationUnitId: number) => {
    if (!isAssessmentModuleEnabled.value) {
        commissionMCategoryRatios.value.splice(0);
        commissionsYearMCategoryData.value.splice(0);
        return;
    }

    OrganisationUnitVisualizationService.getOrganisationUnitMCategories(organisationUnitId, fromYear.value, toYear.value).then((response) => {
        commissionMCategoryRatios.value.splice(0);
        response.data.forEach(commissionCount => {
            const commissionName = returnCurrentLocaleContent(commissionCount.commissionName) as string;
            const data: PieDataItem[] = [];

            Object.entries(commissionCount.countsByCategory).forEach((pair) => {
                data.push({name: pair[0] === "NONE" ? i18n.t("notClassifiedLabel") : pair[0], value: pair[1]});
            });

            commissionMCategoryRatios.value.push({commissionName: commissionName, data: data });
        });
    });

    OrganisationUnitVisualizationService.getOrganisationUnitMCategoryCounts(organisationUnitId, fromYear.value, toYear.value).then((response) => {
        commissionsYearMCategoryData.value.splice(0);
        response.data.forEach(commissionCount => {
            const commissionName = returnCurrentLocaleContent(commissionCount.commissionName) as string;
            const yearlyCounts: YearlyCounts[] = commissionCount.yearlyCounts;

            const categories = yearlyCounts.map(yc => String(yc.year));

            const typeSeries: any[] = Object.values(MCategory).map(mCategory => ({
                name: mCategory === "NONE" ? i18n.t("notClassifiedLabel") : mCategory,
                data: yearlyCounts.map(yc => yc.countsByCategory[mCategory] ?? 0)
            }));

            commissionsYearMCategoryData.value.push({commissionName: commissionName, categories, series: typeSeries });
        });
    });
};

const deduceStartTab = () => {
    if (props.displayPublicationsTab) {
        currentTab.value = "publicationCount";
    } else if (props.displayTypeRatiosTab) {
        currentTab.value = "publicationType";
    } else if (props.displayStatisticsTab) {
        currentTab.value = "statistics";
    } else if (props.displayProjectsTab) {
        currentTab.value = "projects";
    } else if (props.displayFundingTab) {
        currentTab.value = "funding";
    }
};

const showPublicationListModalPie = (sectionType: any, isThesisType: boolean) => {
    if (publicationsViewRef.value) {
        if (isThesisType) {
            publicationType.value = PublicationType.THESIS;
            publicationSubType.value = sectionType;
        } else {
            publicationType.value = sectionType;
            publicationSubType.value = null;
        }
        
        fromYearList.value = fromYear.value;
        toYearList.value = toYear.value;

        publicationsViewRef.value.toggle();
    }
};

const showPublicationListModalBar = (sectionType: any, year: number, isThesisType: boolean) => {
    if (publicationsViewRef.value) {
        if (isThesisType) {
            publicationType.value = PublicationType.THESIS;
            publicationSubType.value = sectionType;
        } else {
            publicationType.value = sectionType;
            publicationSubType.value = null;
        }

        fromYearList.value = year;
        toYearList.value = year;

        publicationsViewRef.value.toggle();
    }
};

const thesisLibraryAnalyticsRef = ref<HTMLElement>();

watch(thesisLibraryAnalyticsRef, () => {
    if (thesisLibraryAnalyticsRef.value) {
        setTimeout(() => {
            thesisLibraryAnalyticsRef.value?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 500);
    }
});

</script>

<style scoped>

.publication-type-select {
    width: 500px;
}

</style>
