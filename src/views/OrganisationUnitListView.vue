<template>
    <entity-list-layout :title="$t('ouListLabel')" icon="mdi-office-building-outline">
        <tab-content-loader
            v-if="loading"
            button-header
            tab-number-by-role
            layout="table"
        />
        <div v-else data-tutorial="organisation-units-table">
            <organisation-unit-table-component
                ref="tableRef"
                :organisation-units="organisationUnits"
                :total-o-us="totalOUs"
                enable-export
                :allow-comparison="isInstitutionalEditor && (returnOnlyInstitutionRelatedEntities as boolean)"
                :endpoint-type="ExportableEndpointType.ORGANISATION_UNIT_SEARCH"
                :endpoint-token-parameters="[searchParams, returnOnlyInstitutionRelatedEntities ? String(loggedInUser?.organisationUnitId) : 'null']"
                :visibility-filter="{ showPublic, showHidden }"
                @switch-page="switchPage">
                <template #top-left>
                    <search-bar-component :transparent="false" size="small" @search="clearSortAndPerformSearch($event)" />
                </template>
                <template #actions>
                    <v-menu v-if="hasInstitution || showVisibilityOptions" :close-on-content-click="false" location="bottom end">
                        <template #activator="{ props }">
                            <v-btn v-bind="props" variant="outlined" prepend-icon="mdi-tune" class="text-none">
                                {{ $t('optionsLabel') }}
                            </v-btn>
                        </template>
                        <div class="entity-filter-panel">
                            <v-checkbox
                                v-if="hasInstitution"
                                v-model="returnOnlyInstitutionRelatedEntities"
                                :label="$t('showEntitiesForMyInstitutionLabel')"
                                density="compact" hide-details color="primary"
                            />
                            <visibility-filter-options
                                v-if="showVisibilityOptions"
                                v-model:show-public="showPublic"
                                v-model:show-hidden="showHidden"
                            />
                        </div>
                    </v-menu>

                    <v-btn
                        v-if="isAdmin"
                        data-tutorial="add-organisation-unit"
                        color="primary"
                        prepend-icon="mdi-plus"
                        @click="addOU"
                    >
                        {{ $t("createNewOULabel") }}
                    </v-btn>
                </template>
            </organisation-unit-table-component>
        </div>
    </entity-list-layout>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch } from 'vue';
import EntityListLayout from '@/components/landing/EntityListLayout.vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import OrganisationUnitService from '@/services/OrganisationUnitService';
import OrganisationUnitTableComponent from '@/components/organisationUnit/OrganisationUnitTableComponent.vue';
import { ref } from 'vue';
import type { OrganisationUnitIndex } from '@/models/OrganisationUnitModel';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useUserRole } from '@/composables/useUserRole';
import { ExportableEndpointType } from '@/models/Common';
import TabContentLoader from '@/components/core/TabContentLoader.vue';
import VisibilityFilterOptions from '@/components/core/VisibilityFilterOptions.vue';
import { useVisibilityFilter } from '@/composables/useVisibilityFilter';


export default defineComponent({
    name: "OrganisationUnitListView",
    components: { EntityListLayout, SearchBarComponent, OrganisationUnitTableComponent, TabContentLoader, VisibilityFilterOptions },
    setup() {
        const loading = ref(false);

        const searchParams = ref("tokens=");
        const organisationUnits = ref<OrganisationUnitIndex[]>([]);
        const totalOUs = ref(0);
        const page = ref(0);
        const size = ref(1);
        const sort = ref("");
        const direction = ref("");

        const i18n = useI18n();
        const router = useRouter();
        const tableRef = ref<typeof OrganisationUnitTableComponent>();

        const { isAdmin, isInstitutionalEditor, isUserBoundToOU, hasInstitution, returnOnlyInstitutionRelatedEntities, loggedInUser } = useUserRole();
        const { showPublic, showHidden, visibilityParams, showVisibilityOptions } = useVisibilityFilter();

        onMounted(() => {
            document.title = i18n.t("ouListLabel");
            loading.value = true;
        });

        const initialLoad = ref(true);

        watch([loggedInUser, returnOnlyInstitutionRelatedEntities, visibilityParams], () => {
            if (!initialLoad.value) {
                search(searchParams.value);
            }
        });

        const clearSortAndPerformSearch = (tokenParams: string) => {
            tableRef.value?.setSortAndPageOption([], 1);
            page.value = 0;
            sort.value = "";
            direction.value = "";
            search(tokenParams);
        };

        const search = (tokenParams: string) => {
            searchParams.value = tokenParams;
            if (returnOnlyInstitutionRelatedEntities.value && !loggedInUser.value?.organisationUnitId) {
                initialLoad.value = false;
                return;
            }

            OrganisationUnitService.searchOUs(
                `${tokenParams}&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}${visibilityParams.value}`,
                null,
                returnOnlyInstitutionRelatedEntities.value ? loggedInUser.value?.organisationUnitId as number : null)
            .then((response) => {
                organisationUnits.value = response.data.content;
                totalOUs.value = response.data.totalElements;
            })
            .finally(() => {
                loading.value = false;
                initialLoad.value = false;
            });
        };

        const switchPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            page.value = nextPage;
            size.value = pageSize;
            sort.value = sortField;
            direction.value = sortDir;

            search(searchParams.value);
        };

        const addOU = () => {
            router.push({name: "submitOrganisationUnit"});
        };

        return {
            search, organisationUnits, totalOUs,
            switchPage, addOU, isAdmin, searchParams,
            clearSortAndPerformSearch, tableRef,
            returnOnlyInstitutionRelatedEntities,
            isUserBoundToOU, ExportableEndpointType, hasInstitution,
            loading, isInstitutionalEditor, loggedInUser,
            showPublic, showHidden, showVisibilityOptions
        };
    }
});
</script>
