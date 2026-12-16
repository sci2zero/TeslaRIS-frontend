<template>
    <entity-list-layout :title="$t('researchInfrastructureListLabel')" icon="mdi-microscope">
        <tab-content-loader
            v-if="loading"
            button-header
            :tab-number="2"
            layout="table"
        />
        <research-infrastructure-table-component
            v-else
            ref="tableRef"
            :research-infrastructures="researchInfrastructures"
            :total-research-infrastructures="totalResearchInfrastructures"
            :has-active-kind-filters="selectedKinds.length > 0"
            @switch-page="switchPage"
        >
            <template #top-left>
                <search-bar-component
                    :transparent="false"
                    size="small"
                    @search="clearSortAndPerformSearch"
                />
            </template>
            <template v-if="isAdmin" #actions>
                <ui-button
                    @click="addResearchInfrastructure"
                >
                    <span class="mdi mdi-plus" aria-hidden="true" />
                    {{ $t("addResearchInfrastructureLabel") }}
                </ui-button>
            </template>
            <template #kind-filter-menu>
                <research-infrastructure-kind-filter v-model="selectedKinds" />
            </template>
        </research-infrastructure-table-component>
    </entity-list-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import EntityListLayout from '@/components/landing/EntityListLayout.vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import TabContentLoader from '@/components/core/TabContentLoader.vue';
import ResearchInfrastructureTableComponent from '@/components/researchInfrastructure/ResearchInfrastructureTableComponent.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import ResearchInfrastructureKindFilter from '@/components/researchInfrastructure/ResearchInfrastructureKindFilter.vue';
import { UiButton } from '@/components/ui/button';
import type { ResearchInfrastructureIndex, ResearchInfrastructureKind } from '@/models/ResearchInfrastructureModel';
import { useUserRole } from '@/composables/useUserRole';

const { isAdmin } = useUserRole();

const loading = ref(false);
const searchParams = ref("tokens=");
const researchInfrastructures = ref<ResearchInfrastructureIndex[]>([]);
const totalResearchInfrastructures = ref(0);
const page = ref(0);
const size = ref(10);
const sort = ref("");
const direction = ref("");

const selectedKinds = ref<ResearchInfrastructureKind[]>([]);

const i18n = useI18n();
const router = useRouter();
const tableRef = ref<InstanceType<typeof ResearchInfrastructureTableComponent>>();

const search = (tokenParams: string) => {
    searchParams.value = tokenParams;
    ResearchInfrastructureService.searchResearchInfrastructures(
        `${tokenParams}&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}`,
        selectedKinds.value)
    .then((response) => {
        researchInfrastructures.value = response.data.content;
        totalResearchInfrastructures.value = response.data.totalElements;
    })
    .catch((error) => {
        console.error("Failed to fetch research infrastructures:", error);
    })
    .finally(() => {
        loading.value = false;
    });
};

onMounted(() => {
    document.title = i18n.t("researchInfrastructureListLabel");
    loading.value = true;
    search(searchParams.value);
});

const clearSortAndPerformSearch = (tokenParams: string) => {
    tableRef.value?.setSortAndPageOption([], 1);
    page.value = 0;
    sort.value = "";
    direction.value = "";
    search(tokenParams);
};

const switchPage = (nextPage: number, pageSize: number, sortField: string | undefined, sortDir: string) => {
    page.value = nextPage;
    size.value = pageSize;
    sort.value = sortField ?? "";
    direction.value = sortDir;
    search(searchParams.value);
};

watch(selectedKinds, () => {
    clearSortAndPerformSearch(searchParams.value);
});

const addResearchInfrastructure = () => {
    router.push({ name: "submitResearchInfrastructure" });
};
</script>
