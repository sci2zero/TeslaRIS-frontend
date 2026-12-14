<template>
    <v-container>
        <h1>{{ $t("publisherListLabel") }}</h1>
        <br>
        <br>
        <search-bar-component @search="clearSortAndPerformSearch" />
        <br>
        <span class="d-flex align-center">
            <v-btn color="primary" @click="addPublisher">
                {{ $t("createNewPublisherLabel") }}
            </v-btn>
            <v-menu v-if="showVisibilityOptions" :close-on-content-click="false" location="bottom end">
                <template #activator="{ props }">
                    <v-btn v-bind="props" variant="outlined" prepend-icon="mdi-tune" class="text-none ml-2">
                        {{ $t('optionsLabel') }}
                    </v-btn>
                </template>
                <div class="entity-filter-panel">
                    <visibility-filter-options
                        v-model:show-public="showPublic"
                        v-model:show-hidden="showHidden"
                    />
                </div>
            </v-menu>
        </span>
        <br>
        <br>

        <tab-content-loader
            v-if="loading"
            button-header
            :tab-number="3"
            layout="table"
        />
        <publisher-table-component
            v-else
            ref="tableRef"
            :publishers="publishers"
            :total-publishers="totalPublishers"
            @switch-page="switchPage"
        />
    </v-container>
</template>

<script lang="ts">
import { defineComponent, watch } from 'vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import PublisherService from '@/services/PublisherService';
import PublisherTableComponent from '@/components/publisher/PublisherTableComponent.vue';
import { ref } from 'vue';
import type { PublisherIndex } from '@/models/PublisherModel';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { onMounted } from 'vue';
import TabContentLoader from '@/components/core/TabContentLoader.vue';
import VisibilityFilterOptions from '@/components/core/VisibilityFilterOptions.vue';
import { useVisibilityFilter } from '@/composables/useVisibilityFilter';


export default defineComponent({
    name: "PublisherListView",
    components: { SearchBarComponent, PublisherTableComponent, TabContentLoader, VisibilityFilterOptions },
    setup() {
        const loading = ref(false);

        const searchParams = ref("tokens=");
        const publishers = ref<PublisherIndex[]>([]);
        const totalPublishers = ref(0);
        const page = ref(0);
        const size = ref(1);
        const sort = ref("");
        const direction = ref("");

        const i18n = useI18n();
        const router = useRouter();
        const tableRef = ref<typeof PublisherTableComponent>();

        const { showPublic, showHidden, visibilityParams, showVisibilityOptions } = useVisibilityFilter();

        watch(visibilityParams, () => {
            search(searchParams.value);
        });

        onMounted(() => {
            document.title = i18n.t("publisherListLabel");
            loading.value = true;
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
            PublisherService.searchPublishers(`${tokenParams}&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}${visibilityParams.value}`)
            .then((response) => {
                publishers.value = response.data.content;
                totalPublishers.value = response.data.totalElements;
            })
            .finally(() => {
                loading.value = false;
            });
        };

        const switchPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            page.value = nextPage;
            size.value = pageSize;
            sort.value = sortField;
            direction.value = sortDir;
            search(searchParams.value);
        };

        const addPublisher = () => {
            router.push({name: "submitPublisher"});
        };

        return {
            search, publishers, totalPublishers, 
            switchPage, addPublisher, tableRef,
            clearSortAndPerformSearch, loading,
            showPublic, showHidden, showVisibilityOptions
        };
    }
});
</script>
