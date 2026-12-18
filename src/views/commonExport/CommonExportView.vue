<template>
    <v-container>
        <h1 class="text-h5 text-center mb-2">
            {{ $t("routeLabel.commonExport") }}
        </h1>
        <div class="text-medium-emphasis text-center mb-4 text-caption">
            {{ $t("commonExportExplanationMessage") }}
        </div>

        <tab-content-loader v-if="loading" :button-header="false" layout="table" />

        <common-export-states-table
            v-else
            :states="states"
            @show-failures="openFailuresModal"
        />

        <common-export-failures-modal
            v-model="failuresModal"
            :state="selectedState"
            @notify="notify"
        />

        <toast v-model="snackbar" :message="message" />
    </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import TabContentLoader from "@/components/core/TabContentLoader.vue";
import Toast from "@/components/core/Toast.vue";
import CommonExportStatesTable from "@/components/commonExport/CommonExportStatesTable.vue";
import CommonExportFailuresModal from "@/components/commonExport/CommonExportFailuresModal.vue";
import CommonExportService from "@/services/CommonExportService";
import type { CommonExportStateResponse } from "@/models/CommonExportModel";
import { getErrorMessageForErrorKey } from "@/i18n";
import { useInterval } from "@/composables/useInterval";

const i18n = useI18n();

const loading = ref(true);
const states = ref<CommonExportStateResponse[]>([]);

const failuresModal = ref(false);
const selectedState = ref<CommonExportStateResponse | null>(null);

const snackbar = ref(false);
const message = ref("");

const notify = (text: string) => {
    message.value = text;
    snackbar.value = true;
};

const fetchStates = () => {
    CommonExportService.getStates().then(response => {
        states.value = response.data;
    }).catch(error => {
        notify(getErrorMessageForErrorKey(error.response?.data?.message));
    }).finally(() => {
        loading.value = false;
    });
};

const { startInterval } = useInterval(fetchStates, 1000 * 30);

onMounted(() => {
    document.title = i18n.t("routeLabel.commonExport");
    startInterval();
});

watch(() => i18n.locale.value, () => {
    document.title = i18n.t("routeLabel.commonExport");
});

const openFailuresModal = (state: CommonExportStateResponse) => {
    selectedState.value = state;
    failuresModal.value = true;
};
</script>
