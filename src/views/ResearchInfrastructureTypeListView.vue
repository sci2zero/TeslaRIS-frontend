<template>
    <entity-list-layout :title="$t('researchInfrastructureTypeListLabel')" icon="mdi-microscope">
        <tab-content-loader
            v-if="loading"
            button-header
            :tab-number="2"
            layout="table"
        />
        <research-infrastructure-type-table-component
            v-else
            ref="tableRef"
            :types="types"
            :total-types="totalTypes"
            @switch-page="switchPage"
        >
            <template #top-left>
                <search-bar-component
                    :transparent="false"
                    size="small"
                    @search="clearSortAndPerformSearch"
                />
            </template>
        </research-infrastructure-type-table-component>
    </entity-list-layout>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import EntityListLayout from '@/components/landing/EntityListLayout.vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import TabContentLoader from '@/components/core/TabContentLoader.vue';
import ResearchInfrastructureTypeTableComponent from '@/components/researchInfrastructure/ResearchInfrastructureTypeTableComponent.vue';
import ResearchInfrastructureTypeService from '@/services/ResearchInfrastructureTypeService';
import type { ResearchInfrastructureTypeResponse } from '@/models/ResearchInfrastructureModel';

const loading = ref(false);

const searchParams = ref("tokens=");
const types = ref<ResearchInfrastructureTypeResponse[]>([]);
const totalTypes = ref(0);
const page = ref(0);
const size = ref(1);
const sort = ref("");
const direction = ref("");

const i18n = useI18n();
const tableRef = ref<InstanceType<typeof ResearchInfrastructureTypeTableComponent>>();

const search = (tokenParams: string) => {
    searchParams.value = tokenParams;
    ResearchInfrastructureTypeService.searchTypes(`${tokenParams}&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}`)
    .then((response) => {
        types.value = response.data.content;
        totalTypes.value = response.data.totalElements;
    })
    .catch((error) => {
        console.error("Failed to fetch research infrastructure types:", error);
    })
    .finally(() => {
        loading.value = false;
    });
};

onMounted(() => {
    document.title = i18n.t("researchInfrastructureTypeListLabel");
    loading.value = true;
    search(searchParams.value);
});

watch(i18n.locale, () => {
    search(searchParams.value);
});

const clearSortAndPerformSearch = (tokenParams: string) => {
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
</script>
