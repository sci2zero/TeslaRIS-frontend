<template>
    <div
        v-if="initialDatesSet && currentTab !== 'statistics'"
        class="flex gap-3 mt-3 max-w-xs">
        <v-text-field
            v-model="fromYear"
            type="number"
            density="compact"
            variant="outlined"
            hide-details
            :label="$t('fromLabel')"
            class="min-w-0 flex-1"
            :min="minYear"
            :max="min([maxYear, toYear])"
            @update:model-value="handleYearInput"
        />
        <v-text-field
            v-model="toYear"
            type="number"
            density="compact"
            variant="outlined"
            hide-details
            :label="$t('toLabel')"
            class="min-w-0 flex-1"
            :min="max([minYear, fromYear])"
            :max="maxYear"
            @update:model-value="handleYearInput"
        />
    </div>
    <div
        v-else-if="initialDatesSet && currentTab === 'statistics'"
        class="flex flex-col sm:flex-row gap-3 mt-3 max-w-md">
        <date-picker
            v-model="startDate"
            :label="$t('startDateLabel') + '*'"
            color="primary"
            required
            :allow-deletion="false"
            class="min-w-0 flex-1"
        />
        <date-picker
            v-model="endDate"
            :label="$t('endDateLabel') + '*'"
            color="primary"
            required
            :allow-deletion="false"
            class="min-w-0 flex-1"
        />
    </div>
    <!-- <v-row v-if="currentTab === 'collaborationNetwork'">
        <v-col>
            <span class="flex flex-row justify-start">
                <h4 class="mt-5 mr-5">{{ $t("contributionsForDateRangeLabel") }}:</h4>
                <v-select
                    v-model="selectedContributionTypes"
                    :items="contributionTypes"
                    class="contribution-type-select"
                    :label="$t('contributionTypeLabel')"
                    return-object
                    multiple>
                </v-select>
            </span>
        </v-col>
    </v-row> -->

    <v-tabs
        v-if="personId"
        v-model="currentTab"
        color="deep-purple-accent-4"
        align-tabs="start"
        show-arrows
        class="visualization-tabs"
    >
        <v-tab v-show="displayPublicationsTab" value="publicationCount">
            {{ $t("publicationsLabel") }}
        </v-tab>
        <v-tab v-show="displayCitationsTab" value="citationCount">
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
        v-if="personId"
        v-model="currentTab"
    >
        <v-tabs-window-item value="publicationCount">
            <v-row class="mt-10 mb-1">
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
                    cols="12" :md="displaySettings?.publicationCategoryRatio.spanWholeRow ? 12 : 6">
                    <pie-chart
                        :data="mCategoryRatio.data"
                        :title="$t('publicationMCategoryRatioLabel')"
                        :subtitle="$t('commissionLabel') + ': ' + mCategoryRatio.commissionName"
                        :donut="true"
                        :show-percentage="true"
                    />
                </v-col>
            </v-row>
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
            <div ref="collaborationNetworkRef">
                <person-collaboration-network
                    ref="personCollaborationNetworkRef"
                    :person-id="(personId as number)"
                    :year-from="fromYear"
                    :year-to="toYear"
                    @collaboration-type-updated="updateContributionTypes"
                />
            </div>
        </v-tabs-window-item>
        <v-tabs-window-item value="statistics">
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
                    cols="12" :md="displaySettings?.viewCountByMonth.spanWholeRow ? 12 : 6">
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
        </v-tabs-window-item>
    </v-tabs-window>

    <person-visualization-publications
        ref="publicationsViewRef"
        :person-id="personId"
        :publication-type="publicationType"
        :publication-sub-type="publicationSubType"
        :year-from="fromYearList"
        :year-to="toYearList"
    />

    <visualization-projects-dialog
        ref="projectsViewRef"
        :person-id="personId"
        :year="selectedProjectYear"
    />

    <visualization-funding-dialog
        ref="fundingViewRef"
        :person-id="personId"
        :year="selectedFundingYear"
    />
</template>

<script setup lang="ts">
import { nextTick, onMounted, type PropType, ref, watch } from 'vue';
import StackedBarChart, { type StackedBarSeries } from '../charts/StackedBarChart.vue';
import PersonVisualizationService from '@/services/visualization/PersonVisualizationService';
import { MCategory, type YearlyCounts } from '@/models/Common';
import { DocumentContributionType, PublicationType, ThesisType } from '@/models/PublicationModel';
import { getPublicationTypeTitleFromValueAutoLocale } from '@/i18n/publicationType';
import PieChart, { type PieDataItem } from '../charts/PieChart.vue';
import SimpleBarChart, { type BarSeries } from '../charts/SimpleBarChart.vue';
import { useI18n } from 'vue-i18n';
import WorldMapChart from '../charts/WorldMapChart.vue';
import type { CountryStatisticsData } from '../charts/WorldMapChart.vue';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import DisplayCard from '../charts/DisplayCard.vue';
import { max, min } from 'lodash';
import DatePicker from '../core/DatePicker.vue';
import { getFallbackYearRange, localiseDate } from '@/utils/DateUtil';
import type { PersonChartDisplaySettings } from '@/models/ChartDisplayConfigurationModel';
import lodash from "lodash";
import PersonCollaborationNetwork from '@/components/person/PersonCollaborationNetwork.vue';
import { useRoute } from 'vue-router';
import PersonVisualizationPublications from './PersonVisualizationPublications.vue';
import VisualizationProjectsDialog from '@/components/project/VisualizationProjectsDialog.vue';
import VisualizationFundingDialog from '@/components/project/VisualizationFundingDialog.vue';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation';
import { getTitleFromValueAutoLocale } from '@/i18n/documentContributionType';


const props = defineProps({
    personId: {
        type: Number,
        required: true
    },
    displaySettings: {
        type: Object as PropType<PersonChartDisplaySettings | undefined>,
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
    displayCitationsTab: {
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
    }
});

const publicationsYearTypeData = ref<{ categories: string[]; series: StackedBarSeries[]; }>();
const publicationsYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const citationsYearData = ref<{ categories: string[]; series: BarSeries[]; }>();
const publicationTypeRatioData = ref<PieDataItem[]>([]);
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

const viewsMonthly = ref<{ categories: string[]; series: BarSeries[]; }>();
const viewsByCountry = ref<CountryStatisticsData[]>([]);

const commissionMCategoryRatios = ref<{commissionName: string, data: PieDataItem[]}[]>([]);
const commissionsYearMCategoryData = ref<{commissionName: string, categories: string[]; series: StackedBarSeries[]; }[]>([]);

const i18n = useI18n();
const currentTab = ref("publicationCount");

const { isAssessmentModuleEnabled } = useCrisContextInformation();

const initialDatesSet = ref(false);
const fromYear = ref<number>(0);
const toYear = ref<number>(0);
const minYear = ref(0);
const maxYear = ref(0);
const isFallbackYearRange = ref(false);
const yearsChosenByUser = ref(false);

const startDate = ref<string>("");
const endDate = ref<string>("");

const currentRoute = useRoute();
const shouldDisplayCollaborationNetworkFirst = ref(false);
const collaborationNetworkRef = ref<HTMLElement>();
const personCollaborationNetworkRef = ref<typeof PersonCollaborationNetwork>();

const publicationType = ref();
const publicationSubType = ref<ThesisType | null>(null);
const fromYearList = ref<number>(0);
const toYearList = ref<number>(0);
const publicationsViewRef = ref<typeof PersonVisualizationPublications>();

const selectedContributionTypes = ref<{ title: string, value: DocumentContributionType }[]>([]);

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

        getPersonPublicationCounts(props.personId, fromYear.value, toYear.value);

        projectActivityLoaded.value = false;
        if (currentTab.value === "projects") {
            getPersonProjectActivity(props.personId);
        }

        fundingLoaded.value = false;
        if (currentTab.value === "funding") {
            getPersonFunding(props.personId);
        }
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

    getPersonStatistics(
        props.personId,
        start.toISOString().split("T")[0],
        end.toISOString().split("T")[0]
    );
});

watch(collaborationNetworkRef, () => {
    if (collaborationNetworkRef.value) {
        collaborationNetworkRef.value.scrollIntoView({ behavior: "smooth", block: "end" });

        setTimeout(() => {
            window.scrollBy({
                top: 500,
                behavior: "smooth"
            });
        }, 400);
    }
});

const updateContributionTypes = (types: DocumentContributionType[]) => {
    if (types.length === 0) {
        selectProjectYearRange();
        return;
    }

    if (initialDatesSet.value) {
        PersonVisualizationService.getMinAndMaxYearForFiltering(
            props.personId, types
        ).then(response => {
            if (response.data.a == 0 && response.data.b == 0) {
                personCollaborationNetworkRef.value?.fetchCollaborationNetwork();
                return;
            }

            if (minYear.value == response.data.a && maxYear.value == response.data.b) {
                personCollaborationNetworkRef.value?.fetchCollaborationNetwork();
                return;
            }

            minYear.value = response.data.a;
            maxYear.value = response.data.b;
            fromYear.value = minYear.value;
            toYear.value = maxYear.value;
            isFallbackYearRange.value = false;

            getPersonPublicationCounts(props.personId, fromYear.value, toYear.value);
        });
    }
};

const selectProjectYearRange = () => {
    PersonVisualizationService.getProjectActivity(props.personId, null, null).then(response => {
        const projectMinYear = response.data.minYear;
        const projectMaxYear = response.data.maxYear;

        if (projectMinYear === null || projectMaxYear === null ||
            (fromYear.value === projectMinYear && toYear.value === projectMaxYear)) {
            personCollaborationNetworkRef.value?.fetchCollaborationNetwork();
            return;
        }

        minYear.value = projectMinYear;
        maxYear.value = projectMaxYear;
        fromYear.value = projectMinYear;
        toYear.value = projectMaxYear;
        isFallbackYearRange.value = false;
        initialDatesSet.value = true;

        projectActivityLoaded.value = false;
        fundingLoaded.value = false;
        getPersonPublicationCounts(props.personId, fromYear.value, toYear.value);
    });
};

onMounted(() => {
    if ((currentRoute.query.displayCollaborationNetwork as string) === "true") {
        shouldDisplayCollaborationNetworkFirst.value = true;
    }

    selectedContributionTypes.value.push(
        {
            title: getTitleFromValueAutoLocale(DocumentContributionType.AUTHOR) as string,
            value: DocumentContributionType.AUTHOR
        }
    );

    PersonVisualizationService.getMinAndMaxYearForFiltering(
        props.personId,
        selectedContributionTypes.value.map(type => type.value)
    ).then(response => {
        if (!response.data.a && !response.data.b) {
            if (!initialDatesSet.value) {
                setFallbackYearRange();
            }
        } else {
            extendYearRange(response.data.a, response.data.b);
        }

        getPersonPublicationCounts(
            props.personId,
            hasRealYearRange() ? fromYear.value : null,
            hasRealYearRange() ? toYear.value : null
        );
    });

    endDate.value = (new Date()).toISOString().split("T")[0];

    const currentDate = new Date();
    currentDate.setFullYear((new Date()).getFullYear() - 1);
    startDate.value = currentDate.toISOString().split("T")[0];

    deduceStartTab();
});

watch(currentTab, () => {
    fetchVisualizationsData();
});

const fetchVisualizationsData = () => {
    if(!props.personId) {
        return;
    }

    if (currentTab.value === "projects") {
        if (!projectActivityLoaded.value) {
            getPersonProjectActivity(props.personId);
        }
    } else if (currentTab.value === "funding") {
        if (!fundingLoaded.value) {
            getPersonFunding(props.personId);
        }
    } else if (currentTab.value !== "statistics" && totalPublicationCount.value === 0) {
        getPersonPublicationCounts(props.personId);
    } else if (currentTab.value === "statistics" && viewsByCountry.value.length === 0) {
        getPersonStatistics(
            props.personId,
            startDate.value.split("T")[0],
            endDate.value.split("T")[0]);
    }
};

const getPersonPublicationCounts = (personId: number, from: number | null = null, to: number | null = null) => {
    PersonVisualizationService.getPersonPublicationCountsByYear(personId, from, to)
    .then(async response => {
        const yearlyCounts: YearlyCounts[] = response.data;

        const categories = yearlyCounts.map(yc => String(yc.year));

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
            getMCategoryCounts(personId);
            getPersonCitationCounts(props.personId, fromYear.value, toYear.value);
        }
    });
};

const getPersonCitationCounts = (personId: number, from: number, to: number) => {
    PersonVisualizationService.getPersoncitationCountsByYear(personId, from, to)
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

const getPersonProjectActivity = (personId: number) => {
    const useSelectedYears = yearsChosenByUser.value;

    PersonVisualizationService.getProjectActivity(
        personId,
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
    getPersonPublicationCounts(props.personId, fromYear.value, toYear.value);
};

const getPersonFunding = (personId: number) => {
    const useSelectedYears = yearsChosenByUser.value;

    PersonVisualizationService.getFundingAttribution(
        personId,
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

const getPersonStatistics = (personId: number, startDate: string, endDate: string) => {
    PersonVisualizationService.getPersonViewsByCountry(
        personId, startDate, endDate
    ).then(response => {
        viewsByCountry.value = response.data;
    });

    PersonVisualizationService.getMonthlyViewsForPerson(
        personId, startDate, endDate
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

const getMCategoryCounts = (personId: number) => {
    if (!isAssessmentModuleEnabled.value) {
        commissionMCategoryRatios.value.splice(0);
        commissionsYearMCategoryData.value.splice(0);
        return;
    }

    PersonVisualizationService.getPersonMCategories(personId, fromYear.value, toYear.value).then((response) => {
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

    PersonVisualizationService.getPersonMCategoryCounts(personId, fromYear.value, toYear.value).then((response) => {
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
    if (shouldDisplayCollaborationNetworkFirst.value) {
        currentTab.value = "collaborationNetwork";
        shouldDisplayCollaborationNetworkFirst.value = false;
        return;
    }

    if (props.displayPublicationsTab) {
        currentTab.value = "publicationCount";
    } else if (props.displayTypeRatiosTab) {
        currentTab.value = "publicationType";
    } else if (props.displayCitationsTab) {
        currentTab.value = "citationCount";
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

</script>

<style>

.contribution-type-select {
    max-width: 100%;
}

@media (min-width: 640px) {
    .contribution-type-select {
        max-width: 400px;
    }
}

.visualization-tabs :deep(.v-tab) {
    min-width: unset;
    flex: 0 0 auto;
}

</style>
