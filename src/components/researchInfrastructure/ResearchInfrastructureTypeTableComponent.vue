<template>
    <v-row class="align-center">
        <v-col cols="auto">
            <v-btn
                density="compact"
                class="bottom-spacer"
                :disabled="selectedTypes.length === 0"
                @click="startDeletionProcess">
                {{ $t("deleteLabel") }}
            </v-btn>
        </v-col>

        <v-col cols="auto">
            <generic-crud-modal
                :form-component="ResearchInfrastructureTypeForm"
                :form-props="{ presetType: undefined }"
                entity-name="ResearchInfrastructureType"
                @create="createNewType"
            />
        </v-col>
    </v-row>

    <v-data-table-server
        v-model="selectedTypes"
        :sort-by="tableOptions.sortBy"
        :items="types"
        :headers="headers"
        :items-length="totalTypes"
        :items-per-page-text="$t('itemsPerPageLabel')"
        :items-per-page-options="[5, 25, 50]"
        :items-per-page="25"
        show-select
        return-object
        :no-data-text="$t('noDataInTableMessage')"
        :page="tableOptions.page"
        @update:options="refreshTable">
        <template #item="row">
            <tr>
                <td>
                    <v-checkbox
                        :model-value="isSelected(row.item)"
                        class="table-checkbox"
                        hide-details
                        @update:model-value="toggleSelection(row.item, $event as boolean)"
                    />
                </td>
                <td>{{ returnCurrentLocaleContent(row.item.name) }}</td>
                <td>{{ row.item.code }}</td>
                <td>{{ getResearchInfrastructureKindTitleFromValueAutoLocale(row.item.kind) }}</td>
                <td>{{ displayTextOrPlaceholder(row.item.schemeName) }}</td>
                <td>{{ displayTextOrPlaceholder(returnCurrentLocaleContent(row.item.superResearchInfrastructureTypeName) as string) }}</td>
                <td>
                    <generic-crud-modal
                        class="mt-2"
                        :form-component="ResearchInfrastructureTypeForm"
                        :form-props="{ presetType: row.item }"
                        entity-name="ResearchInfrastructureType"
                        is-update
                        @update="updateType(row.item.id as number, $event)"
                    />
                </td>
            </tr>
        </template>
    </v-data-table-server>
    
    <div class="notificationContainer">
        <v-slide-y-transition group>
            <v-alert
                v-for="notification in notifications"
                :key="notification[0]"
                theme="dark"
            >
                {{ notification[1] }}
            </v-alert>
        </v-slide-y-transition>
    </div>

    <persistent-question-dialog
        v-model="displayPersistentDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedTypes.map(entity => returnCurrentLocaleContent(entity.name) as string)"
        @continue="deleteSelection" />
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { isEqual } from 'lodash';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import type { ResearchInfrastructureTypeRequest, ResearchInfrastructureTypeResponse } from '@/models/ResearchInfrastructureModel';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { getErrorMessageForErrorKey } from '@/i18n';
import ResearchInfrastructureTypeService from '@/services/ResearchInfrastructureTypeService';
import GenericCrudModal from '../core/GenericCrudModal.vue';
import PersistentQuestionDialog from '../core/comparators/PersistentQuestionDialog.vue';
import ResearchInfrastructureTypeForm from './ResearchInfrastructureTypeForm.vue';

const props = defineProps<{
    types: ResearchInfrastructureTypeResponse[];
    totalTypes: number;
}>();

const emit = defineEmits<{
    switchPage: [page: number, size: number, sortField: string, sortDir: string];
}>();

const selectedTypes = ref<ResearchInfrastructureTypeResponse[]>([]);
const notifications = ref<Map<string, string>>(new Map());

const i18n = useI18n();

const nameLabel = computed(() => i18n.t("nameLabel"));
const codeLabel = computed(() => i18n.t("codeLabel"));
const kindLabel = computed(() => i18n.t("researchInfrastructureKindLabel"));
const schemeNameLabel = computed(() => i18n.t("schemeNameLabel"));
const superTypeLabel = computed(() => i18n.t("superResearchInfrastructureTypeLabel"));
const actionLabel = computed(() => i18n.t("actionLabel"));

const tableOptions = ref<any>({initialCustomConfiguration: true, page: 1, itemsPerPage: 25, sortBy:[{key: "name", order: "asc"}]});

const headers = [
    { title: nameLabel, align: "start", sortable: true, key: "name.content"},
    { title: codeLabel, align: "start", sortable: true, key: "code"},
    { title: kindLabel, align: "start", sortable: true, key: "kind"},
    { title: schemeNameLabel, align: "start", sortable: true, key: "schemeName"},
    { title: superTypeLabel, align: "start", sortable: false, key: "superResearchInfrastructureTypeName"},
    { title: actionLabel}
];

const refreshTable = (event: any) => {
    if (tableOptions.value.initialCustomConfiguration) {
        tableOptions.value.initialCustomConfiguration = false;
        event = tableOptions.value;
    }
    tableOptions.value = event;
    let sortField = "";
    let sortDir = "";
    if (event.sortBy.length > 0) {
        sortField = event.sortBy[0].key;
        sortDir = event.sortBy[0].order.toUpperCase();
    }
    emit("switchPage", event.page - 1, event.itemsPerPage, sortField, sortDir);
};

const isSelected = (type: ResearchInfrastructureTypeResponse) => {
    return selectedTypes.value.some((selected) => selected.id === type.id);
};

const toggleSelection = (type: ResearchInfrastructureTypeResponse, checked: boolean) => {
    if (checked) {
        if (!isSelected(type)) {
            selectedTypes.value = [...selectedTypes.value, type];
        }
    } else {
        selectedTypes.value = selectedTypes.value.filter(
            (selected) => selected.id !== type.id);
    }
};

// Selection is remembered by id, never by row reference: refreshing the table
// replaces every row object, so keeping references would leave the delete button
// enabled over rows that are no longer rendered.
const idsToReselect = ref<Set<number>>(new Set());
watch(() => props.types, (types) => {
    if (idsToReselect.value.size === 0) {
        return;
    }

    selectedTypes.value = types.filter(
        (type) => idsToReselect.value.has(type.id as number));
    idsToReselect.value = new Set();
});

const deleteSelection = async () => {
    const byId = new Map<number, ResearchInfrastructureTypeResponse>();
    selectedTypes.value
        .filter((type) => type.id !== undefined)
        .forEach((type) => byId.set(type.id as number, type));

    // A type cannot be deleted while it still has children, so the
    // selection is deleted bottom-up: each round takes the types that have no
    // remaining selected child. Children of types outside the selection are not
    // touched - those deletions are supposed to be refused.
    const selectedChildCount = new Map<number, number>();
    byId.forEach((_, id) => selectedChildCount.set(id, 0));
    byId.forEach((type) => {
        const superId = type.superResearchInfrastructureTypeId;
        if (superId !== undefined && selectedChildCount.has(superId)) {
            selectedChildCount.set(superId, (selectedChildCount.get(superId) as number) + 1);
        }
    });

    const remaining = new Set<number>(byId.keys());
    const blocked = new Set<number>();
    const failed = new Set<number>();

    const attemptDeletion = async (id: number) => {
        const type = byId.get(id) as ResearchInfrastructureTypeResponse;
        const name = returnCurrentLocaleContent(type.name) as string;

        if (blocked.has(id)) {
            failed.add(id);
            addNotification(i18n.t("deleteBlockedByDescendantNotification", { name }));
            return id;
        }

        try {
            await ResearchInfrastructureTypeService.deleteType(id);
            addNotification(i18n.t("deleteSuccessNotification", { name }));
        } catch {
            failed.add(id);
            addNotification(i18n.t("deleteFailedNotification", { name }));
        }

        return id;
    };

    while (remaining.size > 0) {
        const deletableNow = [...remaining].filter(
            (id) => selectedChildCount.get(id) === 0);

        if (deletableNow.length === 0) {
            // Unreachable for a well-formed hierarchy; guards against a cycle in
            // the data leaving this loop spinning.
            remaining.forEach((id) => failed.add(id));
            break;
        }

        // Nothing inside one round is an ancestor of anything else in it, so the
        // round itself can go out in parallel; rounds must stay sequential because
        // every delete is its own transaction.
        await Promise.all(deletableNow.map(attemptDeletion));

        deletableNow.forEach((id) => {
            remaining.delete(id);

            const superId = byId.get(id)?.superResearchInfrastructureTypeId;
            if (superId === undefined || !selectedChildCount.has(superId)) {
                return;
            }

            // An ancestor of something that could not be deleted cannot be deleted
            // either - report that rather than letting it fail with a bare conflict.
            if (failed.has(id)) {
                blocked.add(superId);
            }

            selectedChildCount.set(superId, (selectedChildCount.get(superId) as number) - 1);
        });
    }

    idsToReselect.value = failed;
    selectedTypes.value = [];

    clampPageAfterDeletion(byId.size - failed.size);
    refreshTable(tableOptions.value);
};

// Deleting the last rows of a page would otherwise refetch a page that no longer
// exists, showing an empty table until the table clamps itself a request later.
const clampPageAfterDeletion = (deletedCount: number) => {
    const itemsPerPage = tableOptions.value.itemsPerPage;
    if (!itemsPerPage || itemsPerPage < 1) {
        return;
    }

    const remainingTotal = Math.max(props.totalTypes - deletedCount, 0);
    const lastPage = Math.max(Math.ceil(remainingTotal / itemsPerPage), 1);
    if (tableOptions.value.page > lastPage) {
        tableOptions.value.page = lastPage;
    }
};

const addNotification = (message: string) => {
    const notificationId = self.crypto.randomUUID();

    notifications.value.set(notificationId, message);
    setTimeout(() => removeNotification(notificationId), 2000);
};

const removeNotification = (notificationId: string) => {
    notifications.value.delete(notificationId);
};

const reloadCurrentPage = () => {
    if (tableOptions.value.sortBy && tableOptions.value.sortBy.length > 0) {
        emit("switchPage", tableOptions.value.page - 1, tableOptions.value.itemsPerPage, tableOptions.value.sortBy[0].key, tableOptions.value.sortBy[0].order);
    } else {
        emit("switchPage", tableOptions.value.page - 1, tableOptions.value.itemsPerPage, "", "");
    }
};

const createNewType = (type: ResearchInfrastructureTypeRequest) => {
    ResearchInfrastructureTypeService.createType(type).then(() => {
        reloadCurrentPage();
    }).catch((error) => {
        addNotification(getErrorMessageForErrorKey(error.response?.data?.message));
    });
};

const updateType = (typeId: number, type: ResearchInfrastructureTypeRequest) => {
    ResearchInfrastructureTypeService.updateType(typeId, type).then(() => {
        addNotification(i18n.t("updatedSuccessMessage"));
        reloadCurrentPage();
    }).catch((error) => {
        addNotification(getErrorMessageForErrorKey(error.response?.data?.message));
    });
};

const setSortAndPageOption = (sortBy: {key: string,  order: string}[], page: number) => {
    if (
        (
            isEqual([{key: "name", order: "asc"}], tableOptions.value.sortBy) ||
            tableOptions.value.sortBy.length === 0
        ) &&
        page == tableOptions.value.page
    ) {
        tableOptions.value.sortBy.splice(0);
        return;
    }

    tableOptions.value.initialCustomConfiguration = true;
    if (sortBy.length === 0) {
        tableOptions.value.sortBy.splice(0);
    } else {
        tableOptions.value.sortBy = sortBy;
    }
    tableOptions.value.page = page;
};

const displayPersistentDialog = ref(false);
const startDeletionProcess = () => {
    displayPersistentDialog.value = true;
};

defineExpose({ setSortAndPageOption });
</script>
