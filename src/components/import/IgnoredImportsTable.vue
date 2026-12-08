<template>
    <v-data-table-server
        :items="ignoredRecords"
        :headers="headers"
        :items-length="totalRecords"
        :items-per-page-text="$t('itemsPerPageLabel')"
        :items-per-page-options="[10, 25, 50]"
        :items-per-page="tableOptions.itemsPerPage"
        :page="tableOptions.page"
        :loading="loading"
        :no-data-text="$t('noDataInTableMessage')"
        @update:options="refreshTable">
        <template #item="row">
            <tr>
                <td class="py-2! min-w-0">
                    <div class="flex gap-2 min-w-0">
                        <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                            <v-icon color="primary" size="20">
                                {{ getTypeIcon(row.item.type) }}
                            </v-icon>
                        </div>
                        <div class="min-w-0">
                            <div class="text-gray-800! font-semibold text-base min-w-0">
                                <rich-title-renderer :title="getItemTitle(row.item)" inline /><span v-if="row.item.year && row.item.year > 0" class="whitespace-nowrap">, <span class="text-xs text-gray-600 font-normal">{{ row.item.year }}</span></span>
                            </div>
                            <publication-author-list :item="toAuthorListItem(row.item)" />
                        </div>
                    </div>
                </td>
                <td>
                    <v-chip size="small" color="primary" variant="flat" :prepend-icon="getTypeIcon(row.item.type)">
                        {{ getPublicationTypeTitleFromValueAutoLocale(row.item.type) }}
                    </v-chip>
                </td>
                <td>
                    <v-btn
                        icon
                        variant="text"
                        size="small"
                        @click="startRestore(row.item)">
                        <v-icon>mdi-restore</v-icon>
                        <v-tooltip activator="parent" location="bottom">
                            {{ $t("restoreIgnoredRecordLabel") }}
                        </v-tooltip>
                    </v-btn>
                </td>
            </tr>
        </template>
    </v-data-table-server>

    <persistent-question-dialog
        v-model="displayRestoreDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('restoreIgnoredRecordMessage')"
        :entity-names="recordToRestore ? [getItemTitle(recordToRestore)] : []"
        @continue="restoreRecord" />

    <toast v-model="snackbar" :message="snackbarMessage" />
</template>

<script lang="ts">
import { computed, defineComponent, type PropType, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { IgnoredImport } from "@/models/LoadModel";
import type { DocumentPublicationIndex } from "@/models/PublicationModel";
import ImportService from "@/services/importer/ImportService";
import RichTitleRenderer from "@/components/core/RichTitleRenderer.vue";
import PublicationAuthorList from "@/components/publication/PublicationAuthorList.vue";
import PersistentQuestionDialog from "@/components/core/comparators/PersistentQuestionDialog.vue";
import Toast from "@/components/core/Toast.vue";
import { getPublicationTypeIcon } from "@/composables/usePublicationItemDisplay";
import { getPublicationTypeTitleFromValueAutoLocale } from "@/i18n/publicationType";
import { getErrorMessageForErrorKey } from "@/i18n";


export default defineComponent({
    name: "IgnoredImportsTable",
    components: { RichTitleRenderer, PublicationAuthorList, PersistentQuestionDialog, Toast },
    props: {
        institutionId: {
            type: Number as PropType<number | null>,
            default: null
        }
    },
    setup(props) {
        const i18n = useI18n();

        const ignoredRecords = ref<IgnoredImport[]>([]);
        const totalRecords = ref(0);
        const loading = ref(false);
        const tableOptions = ref({ page: 1, itemsPerPage: 25 });

        const displayRestoreDialog = ref(false);
        const recordToRestore = ref<IgnoredImport | null>(null);

        const snackbar = ref(false);
        const snackbarMessage = ref("");

        const titleLabel = computed(() => i18n.t("titleLabel"));
        const typeLabel = computed(() => i18n.t("typeLabel"));
        const actionLabel = computed(() => i18n.t("actionLabel"));

        const headers = [
            { title: titleLabel, align: "start", sortable: false, key: "title" },
            { title: typeLabel, align: "start", sortable: false, key: "type" },
            { title: actionLabel, align: "start", sortable: false, key: "action" }
        ];

        const fetchRecords = () => {
            loading.value = true;
            ImportService.getIgnoredRecords(
                tableOptions.value.page - 1,
                tableOptions.value.itemsPerPage,
                props.institutionId
            ).then(response => {
                ignoredRecords.value = response.data.content;
                totalRecords.value = response.data.totalElements;
            }).finally(() => {
                loading.value = false;
            });
        };

        const refreshTable = (event: { page: number, itemsPerPage: number }) => {
            tableOptions.value = { page: event.page, itemsPerPage: event.itemsPerPage };
            fetchRecords();
        };

        watch(() => props.institutionId, () => {
            tableOptions.value.page = 1;
            fetchRecords();
        });

        const getItemTitle = (item: IgnoredImport): string => {
            return i18n.locale.value.startsWith("sr") ? item.titleSr : item.titleOther;
        };

        const getTypeIcon = (type: string): string => {
            return type === "PROCEEDINGS_PUBLICATION" ? "mdi-presentation" : getPublicationTypeIcon(type);
        };

        const toAuthorListItem = (item: IgnoredImport): DocumentPublicationIndex => {
            const authorCount = item.authorNames ? item.authorNames.split(";").filter(name => name.trim()).length : 0;
            return {
                authorNames: item.authorNames,
                authorIds: Array(authorCount).fill(-1)
            } as unknown as DocumentPublicationIndex;
        };

        const startRestore = (item: IgnoredImport) => {
            recordToRestore.value = item;
            displayRestoreDialog.value = true;
        };

        const restoreRecord = () => {
            if (!recordToRestore.value) {
                return;
            }

            const title = getItemTitle(recordToRestore.value);
            ImportService.restoreIgnoredRecord(recordToRestore.value.id).then(() => {
                snackbarMessage.value = i18n.t("ignoredRecordRestoredMessage", { name: title });
                snackbar.value = true;

                if (ignoredRecords.value.length === 1 && tableOptions.value.page > 1) {
                    tableOptions.value.page -= 1;
                }
                fetchRecords();
            }).catch(error => {
                snackbarMessage.value = getErrorMessageForErrorKey(error.response?.data?.message);
                snackbar.value = true;
            }).finally(() => {
                recordToRestore.value = null;
            });
        };

        return {
            ignoredRecords, totalRecords, loading,
            tableOptions, headers, refreshTable,
            getItemTitle, getTypeIcon, toAuthorListItem,
            getPublicationTypeTitleFromValueAutoLocale,
            displayRestoreDialog, recordToRestore,
            startRestore, restoreRecord,
            snackbar, snackbarMessage
        };
    }
});
</script>
