<template>
    <entity-list-layout :title="$t('scientificResultsListLabel')" icon="mdi-file-document-multiple-outline">
        <v-tabs-window v-model="currentTab">
            <v-tabs-window-item value="simpleSearch" />
            <v-tabs-window-item value="advancedSearch">
                <v-btn
                    variant="text"
                    prepend-icon="mdi-chevron-left"
                    @click="toggleAdvancedSearch"
                >
                    {{ $t("backToSimpleSearchLabel") }}
                </v-btn>
                <query-input-component
                    :search-fields="searchFields"
                    class="mt-2 mb-4"
                    @search="clearSortAndPerformSearch($event)"
                    @reset="resetFiltersAndSearch" />
            </v-tabs-window-item>
        </v-tabs-window>

        <tab-content-loader
            v-if="loading"
            button-header
            tab-number-by-role
            layout="table"
        />
        <publication-table-component
            v-else
            ref="tableRef"
            :publications="publications"
            :total-publications="totalPublications"
            enable-export
            :allow-comparison="(isInstitutionalEditor as boolean) && (returnOnlyInstitutionRelatedEntities as boolean)"
            :has-active-type-filters="selectedPublicationTypes.length > 0"
            :endpoint-type="currentTab === 'simpleSearch' ? ExportableEndpointType.DOCUMENT_SEARCH : ExportableEndpointType.DOCUMENT_ADVANCED_SEARCH"
            :endpoint-token-parameters="[`${returnOnlyNonArchived}`, decodeSearchTokens(searchParams).replaceAll('&tokens=', 'tokens=')]"
            :endpoint-body-parameters="
                {
                    allowedTypes: selectedPublicationTypes.map(publicationType => publicationType.value),
                    institutionId: returnOnlyInstitutionRelatedEntities ? loggedInUser?.organisationUnitId as number : null,
                    commissionId: isCommission && returnOnlyUnassessedEntities ? loggedInUser?.commissionId as number : null,
                    onlyUnmanaged: returnOnlyUnmanagedPublications
                }"
            :visibility-filter="{ showPublic, showHidden }"
            @switch-page="switchPage">
            <template #top-left>
                <div v-if="currentTab === 'simpleSearch'" class="flex items-center gap-2 w-full">
                    <search-bar-component
                        class="flex-1 min-w-0"
                        :transparent="false"
                        size="small"
                        @search="clearSortAndPerformSearch($event)"
                    />
                    <v-btn
                        variant="text"
                        icon="mdi-tune"
                        class="shrink-0"
                        :aria-label="$t('advancedSearchLabel')"
                        :title="$t('advancedSearchLabel')"
                        @click="toggleAdvancedSearch"
                    />
                </div>
            </template>
            <template #actions>
                <div class="flex flex-wrap items-center gap-2">
                    <v-menu
                        v-if="isUserBoundToOU || isAdmin || isInstitutionalEditor || isCommission || isInstitutionalLibrarian || isHeadOfLibrary || showVisibilityOptions"
                        :close-on-content-click="false"
                        location="bottom end"
                    >
                        <template #activator="{ props }">
                            <v-btn
                                v-bind="props"
                                variant="outlined"
                                prepend-icon="mdi-tune"
                                class="action-menu-trigger"
                            >
                                {{ $t("optionsLabel") }}
                            </v-btn>
                        </template>
                        <div class="entity-filter-panel">
                            <v-checkbox
                                v-if="hasInstitution"
                                v-model="returnOnlyInstitutionRelatedEntities"
                                :label="$t('showEntitiesForMyInstitutionLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-checkbox
                                v-if="isCommission"
                                v-model="returnOnlyUnassessedEntities"
                                :label="$t('showUnassessedLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-checkbox
                                v-if="isAdmin"
                                v-model="returnOnlyUnmanagedPublications"
                                :label="$t('showOnlyUnmanagedLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-checkbox
                                v-if="isAdmin || isInstitutionalLibrarian || isHeadOfLibrary"
                                v-model="returnOnlyNonArchived"
                                :label="$t('showNonArchivedLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-divider v-if="isAdmin" class="my-2" />
                            <v-checkbox
                                v-if="isAdmin"
                                v-model="showProceedingsOnly"
                                :label="$t('showProceedingsOnlyLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-checkbox
                                v-if="isAdmin && showProceedingsOnly"
                                v-model="emptyProceedingsOnly"
                                :label="$t('emptyProceedingsOnlyLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <v-checkbox
                                v-if="isAdmin && showProceedingsOnly"
                                v-model="noContributionsProceedingsOnly"
                                :label="$t('noContributionsProceedingsOnlyLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <template v-if="showVisibilityOptions">
                                <v-divider v-if="hasInstitution || isCommission || isAdmin || isInstitutionalLibrarian || isHeadOfLibrary" class="my-2" />
                                <visibility-filter-options
                                    v-model:show-public="showPublic"
                                    v-model:show-hidden="showHidden"
                                />
                            </template>
                            <template v-if="isAdmin || isInstitutionalEditor">
                                <v-divider class="my-2" />
                                <div class="flex flex-col gap-2">
                                    <v-btn
                                        variant="text"
                                        color="primary"
                                        class="justify-start"
                                        @click="performNavigation('publicationsValidation')"
                                    >
                                        {{ $t('routeLabel.publicationsValidation') }}
                                    </v-btn>
                                    <v-btn
                                        variant="text"
                                        color="primary"
                                        class="justify-start"
                                        @click="performNavigation('authorReprints')"
                                    >
                                        {{ $t('routeLabel.authorReprints') }}
                                    </v-btn>
                                </div>
                            </template>
                        </div>
                    </v-menu>
                    <add-publication-menu v-if="canUserAddPublications" />
                </div>
            </template>
            <template #type-filter-menu>
                <publication-type-filter
                    v-model="selectedPublicationTypes"
                    :items="publicationTypes"
                />
            </template>
        </publication-table-component>
    </entity-list-layout>
</template>

<script lang="ts">
import { defineComponent, watch } from 'vue';
import EntityListLayout from '@/components/landing/EntityListLayout.vue';
import PublicationTypeFilter from '@/components/publication/PublicationTypeFilter.vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import DocumentPublicationService from '@/services/DocumentPublicationService';
import PublicationTableComponent from '@/components/publication/PublicationTableComponent.vue';
import { ref } from 'vue';
import { type DocumentPublicationIndex, PublicationType } from '@/models/PublicationModel';
import { useI18n } from 'vue-i18n';
import { computed } from 'vue';
import { onMounted } from 'vue';
import { useUserRole } from '@/composables/useUserRole';
import { getPublicationTypesForGivenLocale, getPublicationTypeTitleFromValueAutoLocale } from '@/i18n/publicationType';
import { ExportableEndpointType, type SearchFieldsResponse } from '@/models/Common';
import QueryInputComponent from '@/components/core/QueryInputComponent.vue';
import AddPublicationMenu from '@/components/publication/AddPublicationMenu.vue';
import TabContentLoader from '@/components/core/TabContentLoader.vue';
import { useRoute, useRouter } from 'vue-router';
import { decodeSearchTokens, toTokenQuery } from '@/utils/SearchTokenUtil';
import VisibilityFilterOptions from '@/components/core/VisibilityFilterOptions.vue';
import { useVisibilityFilter } from '@/composables/useVisibilityFilter';


export default defineComponent({
    name: "ScientificResultsListView",
    components: { EntityListLayout, PublicationTypeFilter, SearchBarComponent, PublicationTableComponent, QueryInputComponent, AddPublicationMenu, TabContentLoader, VisibilityFilterOptions },
    setup() {
        const currentTab = ref("simpleSearch");
        const loading = ref(false);

        const router = useRouter();
        const route = useRoute();

        const searchParams = ref("tokens=");
        const previousFilterValues = ref<{publicationTypes: string[], selectOnlyUnassessed: boolean}>({publicationTypes: [], selectOnlyUnassessed: false});

        const publications = ref<DocumentPublicationIndex[]>([]);
        const totalPublications = ref(0);
        const page = ref(0);
        const size = ref(1);
        const sort = ref("");
        const direction = ref("");

        const i18n = useI18n();
        const tableRef = ref<typeof PublicationTableComponent>();
        
        const returnOnlyUnassessedEntities = ref(true);
        const publicationTypes = computed(() => getPublicationTypesForGivenLocale()?.filter(type => type.value !== PublicationType.PROCEEDINGS));
        const selectedPublicationTypes = ref<{ title: string, value: PublicationType }[]>([]);
        const returnOnlyUnmanagedPublications = ref(false);
        const returnOnlyNonArchived = ref(false);

        const showProceedingsOnly = ref(false);
        const emptyProceedingsOnly = ref(false);
        const noContributionsProceedingsOnly = ref(false);

        const {
            isCommission, isAdmin, isInstitutionalEditor,
            canUserAddPublications, isUserBoundToOU, hasInstitution,
            returnOnlyInstitutionRelatedEntities, loggedInUser,
            isInstitutionalLibrarian, isHeadOfLibrary
        } = useUserRole();

        const { showPublic, showHidden, visibilityParams, showVisibilityOptions } = useVisibilityFilter();

        const searchFields = ref<SearchFieldsResponse[]>([]);

        onMounted(() => {
            loading.value = true;
            document.title = i18n.t("scientificResultsListLabel");

            selectedPublicationTypes.value.splice(0);
            if (isInstitutionalLibrarian.value || isHeadOfLibrary.value) {
                selectedPublicationTypes.value.push(
                    {
                        title: getPublicationTypeTitleFromValueAutoLocale(PublicationType.THESIS) as string,
                        value: PublicationType.THESIS
                    }
                );
            }

            if (isCommission.value) {
                selectedPublicationTypes.value.push(
                    {
                        title: getPublicationTypeTitleFromValueAutoLocale(PublicationType.MONOGRAPH) as string,
                        value: PublicationType.MONOGRAPH
                    },
                    {
                        title: getPublicationTypeTitleFromValueAutoLocale(PublicationType.MONOGRAPH_PUBLICATION) as string,
                        value: PublicationType.MONOGRAPH_PUBLICATION
                    }
                );
            }

            DocumentPublicationService.getSearchFields(false).then(response => {
                searchFields.value = response.data;
            });

            if ((route.query.unmanaged as string) === "true") {
                returnOnlyUnmanagedPublications.value = true;
            }
        });

        const initialLoad = ref(true);

        watch([
            loggedInUser, returnOnlyInstitutionRelatedEntities,
            returnOnlyUnassessedEntities, selectedPublicationTypes,
            returnOnlyUnmanagedPublications, returnOnlyNonArchived,
            showProceedingsOnly, emptyProceedingsOnly,
            noContributionsProceedingsOnly, visibilityParams
        ], () => {
            if (!initialLoad.value) {
                search(searchParams.value);
            }
        });

        const search = (tokenParams: string) => {
            if (returnOnlyInstitutionRelatedEntities.value && !loggedInUser.value?.organisationUnitId) {
                initialLoad.value = false;
                return;
            }

            const publicationTypes = selectedPublicationTypes.value.map(publicationType => publicationType.value);
            const selectOnlyUnassessed = isCommission.value && returnOnlyUnassessedEntities.value;

            searchParams.value = tokenParams;
            previousFilterValues.value.publicationTypes = publicationTypes;
            previousFilterValues.value.selectOnlyUnassessed = !!selectOnlyUnassessed; 

            const isSimpleSearch = currentTab.value === "simpleSearch" || tokenParams === "tokens=*";
            const serviceMethod = isSimpleSearch
                ? (tokens: string, institutionId: number | null, returnOnlyUnclassifiedEntities: boolean, allowedTypes: PublicationType[]) =>
                    DocumentPublicationService.searchDocumentPublications(tokens, institutionId, returnOnlyUnclassifiedEntities, allowedTypes, null, returnOnlyUnmanagedPublications.value, returnOnlyNonArchived.value, showProceedingsOnly.value, emptyProceedingsOnly.value, noContributionsProceedingsOnly.value)
                : (tokens: string, institutionId: number | null, returnOnlyUnclassifiedEntities: boolean, allowedTypes: PublicationType[]) =>
                    DocumentPublicationService.performAdvancedSearch(tokens, institutionId, returnOnlyUnclassifiedEntities, allowedTypes, returnOnlyNonArchived.value, showProceedingsOnly.value, emptyProceedingsOnly.value, noContributionsProceedingsOnly.value);

            const organisationUnitId = returnOnlyInstitutionRelatedEntities.value
                ? (loggedInUser.value?.organisationUnitId as number)
                : null;

            serviceMethod(
                `${tokenParams}&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}${visibilityParams.value}`,
                organisationUnitId,
                !!selectOnlyUnassessed,
                publicationTypes
            ).then((response) => {
                publications.value = response.data.content;
                totalPublications.value = response.data.totalElements;
            }).finally(() => {
                loading.value = false;
                initialLoad.value = false;
            });
        };

        const clearSortAndPerformSearch = (tokenParams: string | string[]) => {
            if (typeof tokenParams !== "string") {
                tokenParams = toTokenQuery(tokenParams);
            }

            tableRef.value?.setSortAndPageOption([], 1);
            page.value = 0;
            sort.value = "";
            direction.value = "";
            search(tokenParams);
        };

        const switchPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            page.value = nextPage;
            size.value = pageSize;
            sort.value = sortField;
            direction.value = sortDir;

            search(searchParams.value);
        };

        const resetFiltersAndSearch = () => {
            clearSortAndPerformSearch("tokens=*");
        };

        const performNavigation = (pageName: string) => {
            router.push({name: pageName});
        };

        const toggleAdvancedSearch = () => {
            if (currentTab.value === "simpleSearch") {
                currentTab.value = "advancedSearch";
            } else {
                currentTab.value = "simpleSearch";
            }
        };

        return {
            search, publications, totalPublications,
            switchPage, isInstitutionalEditor, isAdmin,
            tableRef, clearSortAndPerformSearch, searchFields,
            canUserAddPublications, isUserBoundToOU, hasInstitution,
            returnOnlyInstitutionRelatedEntities,
            isCommission, returnOnlyUnassessedEntities,
            publicationTypes, selectedPublicationTypes,
            ExportableEndpointType, searchParams, currentTab, decodeSearchTokens,
            resetFiltersAndSearch, loggedInUser, loading,
            performNavigation, returnOnlyUnmanagedPublications,
            toggleAdvancedSearch,
            isInstitutionalLibrarian, isHeadOfLibrary,
            returnOnlyNonArchived, showProceedingsOnly,
            emptyProceedingsOnly, noContributionsProceedingsOnly,
            showPublic, showHidden, showVisibilityOptions
        };
    }
});
</script>
