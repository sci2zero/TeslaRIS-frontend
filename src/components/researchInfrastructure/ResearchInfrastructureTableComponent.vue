<template>
    <responsive-data-table
        :items="researchInfrastructures"
        :headers="headers"
        :items-length="totalResearchInfrastructures"
        :page="tableOptions.page"
        :items-per-page="tableOptions.itemsPerPage"
        @update:options="refreshTable"
    >
        <template v-if="$slots['top-left']" #top-left>
            <slot name="top-left" />
        </template>
        <template #actions>
            <slot name="actions" />
        </template>
        <template #compact-item="{ item }">
            <entity-list-card :to="'research-infrastructure/' + item.databaseId">
                <entity-row-identity
                    :title="name(item)"
                    :to="'research-infrastructure/' + item.databaseId"
                    icon="mdi-microscope"
                >
                    <p class="mt-1 text-xs text-slate-500">
                        {{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.kind) }}
                        <span v-if="typeNames(item)"> · {{ typeNames(item) }}</span>
                    </p>
                    <p v-if="item.location" class="mt-1 text-xs text-slate-500">
                        {{ item.location }}
                    </p>
                </entity-row-identity>
            </entity-list-card>
        </template>
        <template #row="{ item }">
            <tr>
                <td>
                    <entity-row-identity
                        :title="name(item)"
                        :to="'research-infrastructure/' + item.databaseId"
                        icon="mdi-microscope"
                        class="py-2"
                    />
                </td>
                <td>{{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.kind) }}</td>
                <td>{{ displayTextOrPlaceholder(typeNames(item)) }}</td>
                <td>{{ displayTextOrPlaceholder(item.location) }}</td>
            </tr>
        </template>
    </responsive-data-table>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ResearchInfrastructureIndex } from '@/models/ResearchInfrastructureModel';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import ResponsiveDataTable from '@/components/core/ResponsiveDataTable.vue';
import EntityListCard from '@/components/core/EntityListCard.vue';
import EntityRowIdentity from '@/components/core/EntityRowIdentity.vue';

defineProps<{
    researchInfrastructures: ResearchInfrastructureIndex[];
    totalResearchInfrastructures: number;
}>();

const emit = defineEmits<{
    switchPage: [page: number, size: number];
}>();

const i18n = useI18n();

const isSerbian = computed(() => i18n.locale.value.startsWith("sr"));
const name = (item: ResearchInfrastructureIndex) => isSerbian.value ? item.nameSr : item.nameOther;
const typeNames = (item: ResearchInfrastructureIndex) => isSerbian.value ? item.typeNamesSr : item.typeNamesOther;

const headers = [
    { title: computed(() => i18n.t("nameLabel")), align: "start", sortable: false, key: "name" },
    { title: computed(() => i18n.t("researchInfrastructureKindLabel")), align: "start", sortable: false, key: "kind" },
    { title: computed(() => i18n.t("researchInfrastructureTypesLabel")), align: "start", sortable: false, key: "types" },
    { title: computed(() => i18n.t("locationLabel")), align: "start", sortable: false, key: "location" }
];

const tableOptions = ref<any>({page: 1, itemsPerPage: 10});

const refreshTable = (event: any) => {
    tableOptions.value = event;
    emit("switchPage", event.page - 1, event.itemsPerPage);
};

const resetPage = () => {
    tableOptions.value.page = 1;
};

defineExpose({ resetPage });
</script>
