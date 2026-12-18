<template>
    <v-chip :color="display.color" size="small" variant="tonal" :prepend-icon="display.icon">
        {{ $t(display.label) }}
    </v-chip>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { CommonExportStatus } from "@/models/CommonExportModel";

const props = defineProps<{
    status: CommonExportStatus;
}>();

const DISPLAYS: Record<CommonExportStatus, { label: string; color: string; icon: string }> = {
    [CommonExportStatus.NEVER_RUN]: {
        label: "commonExportStatusNeverRunLabel", color: "grey", icon: "mdi-sleep"
    },
    [CommonExportStatus.RUNNING]: {
        label: "commonExportStatusRunningLabel", color: "primary", icon: "mdi-progress-clock"
    },
    [CommonExportStatus.SUCCESSFUL]: {
        label: "commonExportStatusSuccessfulLabel", color: "success", icon: "mdi-check-circle-outline"
    },
    [CommonExportStatus.SUCCESSFUL_WITH_FAILURES]: {
        label: "commonExportStatusSuccessfulWithFailuresLabel", color: "warning", icon: "mdi-alert-outline"
    },
    [CommonExportStatus.FAILED]: {
        label: "commonExportStatusFailedLabel", color: "error", icon: "mdi-alert-circle-outline"
    }
};

const display = computed(() => DISPLAYS[props.status]);
</script>
