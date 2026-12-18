<template>
    <v-dialog
        :model-value="modelValue"
        max-width="1100"
        scrollable
        @update:model-value="emit('update:modelValue', $event)">
        <v-card v-if="state">
            <v-card-title>
                {{ $t("commonExportFailuresLabel") }}: {{ $t(`commonExportEntityType.${state.entityType}`) }}
            </v-card-title>
            <v-card-text>
                <v-alert v-if="state.runError" type="error" variant="tonal" class="mb-4">
                    <div>{{ $t("commonExportInterruptedMessage") }}</div>
                    <div class="mt-1 text-caption wrap-anywhere">
                        {{ state.runError }}
                    </div>
                </v-alert>

                <div v-if="explanation" class="text-medium-emphasis mb-4 text-caption">
                    {{ explanation }}
                </div>

                <responsive-data-table
                    v-if="!state.runError || totalFailures > 0"
                    :headers="headers"
                    :items="failures"
                    :items-length="totalFailures"
                    :page="page + 1"
                    :items-per-page="size"
                    container-class="bg-white"
                    item-key="databaseId"
                    @update:options="onOptionsChange">
                    <template #row="{ item }">
                        <tr>
                            <td>
                                <localized-link
                                    v-if="landingPageBasePath"
                                    :to="landingPageBasePath + item.databaseId"
                                    open-in-new-tab>
                                    <span class="text-primary hover:underline">{{ displayName(item) }}</span>
                                </localized-link>
                                <span v-else>{{ displayName(item) }}</span>
                            </td>
                            <td class="wrap-anywhere">
                                {{ displayTextOrPlaceholder(item.reason) }}
                            </td>
                            <td class="whitespace-nowrap">
                                {{ formatMoment(item.failingSince) }}
                            </td>
                        </tr>
                    </template>
                </responsive-data-table>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <ui-button variant="outline" @click="emit('update:modelValue', false)">
                    {{ $t("closeLabel") }}
                </ui-button>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { UiButton } from "@/components/ui/button";
import ResponsiveDataTable from "@/components/core/ResponsiveDataTable.vue";
import LocalizedLink from "@/components/localization/LocalizedLink.vue";
import CommonExportService from "@/services/CommonExportService";
import type { CommonExportFailureResponse, CommonExportStateResponse } from "@/models/CommonExportModel";
import { getErrorMessageForErrorKey } from "@/i18n";
import { localiseDate, serverTimeToLocal } from "@/utils/DateUtil";
import { getLandingPageBasePath } from "@/utils/PathResolutionUtil";
import { displayTextOrPlaceholder } from "@/utils/StringUtil";

const props = defineProps<{
    modelValue: boolean;
    state: CommonExportStateResponse | null;
}>();

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    notify: [message: string];
}>();

const i18n = useI18n();

const failures = ref<CommonExportFailureResponse[]>([]);
const totalFailures = ref(0);
const page = ref(0);
const size = ref(10);

const headers = computed(() => [
    { title: i18n.t("commonExportRecordLabel"), align: "start", sortable: false, key: "name" },
    { title: i18n.t("commonExportReasonLabel"), align: "start", sortable: false, key: "reason" },
    { title: i18n.t("commonExportFailingSinceLabel"), align: "start", sortable: false, key: "failingSince" }
]);

const landingPageBasePath = computed(() => getLandingPageBasePath(props.state?.entityType ?? ""));

const explanation = computed(() => {
    if (!props.state || totalFailures.value === 0) {
        return "";
    }

    if (props.state.runError) {
        return i18n.t("commonExportPreviousFailuresMessage");
    }

    return props.state.failedCount > totalFailures.value
        ? i18n.t("commonExportFailuresLimitedMessage", [totalFailures.value, props.state.failedCount])
        : i18n.t("commonExportFailuresExplanationMessage");
});

const fetchFailures = () => {
    if (!props.state) {
        return;
    }

    CommonExportService.getFailures(props.state.entityType, page.value, size.value).then(response => {
        failures.value = response.data.content;
        totalFailures.value = response.data.totalElements;
    }).catch(error => {
        failures.value = [];
        totalFailures.value = 0;
        emit("notify", getErrorMessageForErrorKey(error.response?.data?.message));
    });
};

watch(() => props.modelValue, (opened) => {
    if (!opened) {
        return;
    }

    failures.value = [];
    totalFailures.value = 0;
    page.value = 0;
    fetchFailures();
});

const displayName = (failure: CommonExportFailureResponse) => {
    const name = i18n.locale.value.startsWith("sr")
        ? failure.nameSr || failure.nameOther
        : failure.nameOther || failure.nameSr;

    return name || `ID ${failure.databaseId}`;
};

const formatMoment = (moment: string | null) => {
    if (!moment) {
        return "-";
    }

    const local = serverTimeToLocal(moment);

    return `${localiseDate(local.split("T")[0])} ${local.split("T")[1]?.substring(0, 5) ?? ""}`;
};

const onOptionsChange = (event: any) => {
    if (event.page - 1 === page.value && event.itemsPerPage === size.value) {
        return;
    }

    page.value = event.page - 1;
    size.value = event.itemsPerPage;
    fetchFailures();
};
</script>
