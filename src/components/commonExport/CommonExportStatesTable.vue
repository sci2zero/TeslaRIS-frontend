<template>
    <div class="min-w-0 overflow-x-auto">
        <v-data-table
            :items="sortedStates"
            :headers="headers"
            :no-data-text="$t('noDataInTableMessage')"
            :items-per-page="-1"
            hide-default-footer
        >
            <template #item="row">
                <tr>
                    <td>{{ $t(`commonExportEntityType.${row.item.entityType}`) }}</td>
                    <td class="whitespace-nowrap">
                        <common-export-status-chip :status="row.item.status" />
                    </td>
                    <td class="whitespace-nowrap">
                        {{ formatMoment(row.item.startedAt) }}
                    </td>
                    <td class="whitespace-nowrap">
                        {{ formatRunType(row.item) }}
                    </td>
                    <td class="whitespace-nowrap">
                        {{ formatDuration(row.item) }}
                    </td>
                    <td class="whitespace-nowrap">
                        {{ formatMoment(row.item.lastSuccessfulRun) }}
                    </td>
                    <td>{{ isFinished(row.item) ? row.item.exportedCount : "-" }}</td>
                    <td>{{ isFinished(row.item) && !row.item.runError ? row.item.failedCount : "-" }}</td>
                    <td>
                        <ui-button
                            variant="outline"
                            size="sm"
                            :disabled="!hasProblems(row.item)"
                            @click="emit('show-failures', row.item)">
                            {{ $t("commonExportShowFailuresLabel") }}
                        </ui-button>
                    </td>
                </tr>
            </template>
        </v-data-table>
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { UiButton } from "@/components/ui/button";
import CommonExportStatusChip from "@/components/commonExport/CommonExportStatusChip.vue";
import { CommonExportStatus, type CommonExportStateResponse } from "@/models/CommonExportModel";
import { localiseDate, serverTimeToLocal } from "@/utils/DateUtil";

const props = defineProps<{
    states: CommonExportStateResponse[];
}>();

const emit = defineEmits<{
    "show-failures": [state: CommonExportStateResponse];
}>();

const i18n = useI18n();

const STATUS_ORDER: CommonExportStatus[] = [
    CommonExportStatus.FAILED,
    CommonExportStatus.SUCCESSFUL_WITH_FAILURES,
    CommonExportStatus.RUNNING,
    CommonExportStatus.SUCCESSFUL,
    CommonExportStatus.NEVER_RUN
];

const sortedStates = computed(() => [...props.states].sort(
    (first, second) => STATUS_ORDER.indexOf(first.status) - STATUS_ORDER.indexOf(second.status)
));

const headers = computed(() => [
    { title: i18n.t("entityTypeLabel"), sortable: false, key: "entityType" },
    { title: i18n.t("statusLabel"), sortable: false, key: "status" },
    { title: i18n.t("commonExportLastRunLabel"), sortable: false, key: "startedAt" },
    { title: i18n.t("commonExportRunTypeLabel"), sortable: false, key: "fullExport" },
    { title: i18n.t("commonExportDurationLabel"), sortable: false, key: "duration" },
    { title: i18n.t("commonExportLastSuccessfulRunLabel"), sortable: false, key: "lastSuccessfulRun" },
    { title: i18n.t("commonExportExportedLabel"), sortable: false, key: "exportedCount" },
    { title: i18n.t("commonExportFailedLabel"), sortable: false, key: "failedCount" },
    { title: i18n.t("actionLabel"), sortable: false, key: "action" }
]);

const isFinished = (state: CommonExportStateResponse) =>
    state.status !== CommonExportStatus.RUNNING && state.status !== CommonExportStatus.NEVER_RUN;

const hasProblems = (state: CommonExportStateResponse) =>
    isFinished(state) && (state.failedCount > 0 || !!state.runError);

const formatRunType = (state: CommonExportStateResponse) => {
    if (state.status === CommonExportStatus.NEVER_RUN) {
        return "-";
    }

    return i18n.t(state.fullExport ? "commonExportFullLabel" : "commonExportIncrementalLabel");
};

const formatMoment = (moment: string | null) => {
    if (!moment) {
        return "-";
    }

    const local = serverTimeToLocal(moment);

    return `${localiseDate(local.split("T")[0])} ${local.split("T")[1]?.substring(0, 5) ?? ""}`;
};

const formatDuration = (state: CommonExportStateResponse) => {
    if (!isFinished(state) || !state.startedAt || !state.finishedAt) {
        return "-";
    }

    const seconds = Math.max(0, Math.round((Date.parse(state.finishedAt) - Date.parse(state.startedAt)) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return [
        hours ? `${hours} h` : "",
        minutes ? `${minutes} min` : "",
        hours ? "" : `${seconds % 60} s`
    ].filter(part => part).join(" ");
};
</script>
