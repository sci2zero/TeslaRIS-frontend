<template>
    <landing-section-card
        class="[&>header]:flex-wrap [&>header>h3]:min-w-24"
        :title="title"
        :count="periods.length"
        icon="mdi-history"
        icon-class="bg-slate-100 text-slate-600"
    >
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureOperationalPeriodForm"
                :form-props="{ kind }"
                entity-name="ResearchInfrastructureOperationalPeriod"
                @create="addPeriod"
            >
                <template #activator="{ props: activatorProps }">
                    <v-btn
                        v-bind="activatorProps"
                        variant="outlined"
                        size="small"
                        class="text-none"
                        prepend-icon="mdi-plus"
                    >
                        {{ $t("addOperationalPeriodLabel") }}
                    </v-btn>
                </template>
            </generic-crud-modal>
        </template>

        <p v-if="periods.length === 0" class="px-4 py-5 text-sm text-slate-500">
            {{ $t("notYetSetMessage") }}
        </p>
        <div v-else class="divide-y divide-slate-100">
            <div v-for="period in periods" :key="period.id" class="px-4 py-4">
                <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0 flex-1 break-words">
                        <h4 class="text-sm font-semibold text-slate-800">
                            {{ getResearchInfrastructureOperationalStatusTitleFromValueAutoLocale(period.status) }}
                        </h4>
                        <p class="mt-1 text-xs text-slate-500">
                            {{ formatInterval(period) }}
                        </p>
                    </div>
                    <generic-crud-modal
                        v-if="canEdit"
                        :form-component="ResearchInfrastructureOperationalPeriodForm"
                        :form-props="{ kind, presetPeriod: period }"
                        entity-name="ResearchInfrastructureOperationalPeriod"
                        is-update
                        @update="updatePeriod"
                    >
                        <template #activator="{ props: activatorProps }">
                            <v-menu location="bottom end">
                                <template #activator="{ props: menuProps }">
                                    <v-btn
                                        v-bind="menuProps"
                                        icon="mdi-dots-horizontal" variant="text" size="small"
                                        class="shrink-0 text-slate-500"
                                        :aria-label="$t('moreActionsLabel')" />
                                </template>
                                <v-list class="min-w-48 rounded-lg border border-slate-200 py-1" density="compact">
                                    <v-list-item
                                        v-bind="activatorProps"
                                        prepend-icon="mdi-pencil-outline"
                                        :title="$t('editActionLabel')" />
                                    <v-list-item
                                        prepend-icon="mdi-delete-outline"
                                        :title="$t('deleteLabel')"
                                        class="text-red-600"
                                        @click="askForDeletion(period)" />
                                </v-list>
                            </v-menu>
                        </template>
                    </generic-crud-modal>
                </div>
                <p v-if="returnCurrentLocaleContent(period.description)" class="mt-2 break-words text-sm text-slate-600">
                    {{ returnCurrentLocaleContent(period.description) }}
                </p>
            </div>
        </div>

        <persistent-question-dialog
            v-model="deletionDialog"
            :title="$t('areYouSureLabel')"
            :message="$t('confirmDeletionMessage')"
            @continue="deletePeriod"
        />
        <toast v-model="snackbar" :message="snackbarMessage" />
    </landing-section-card>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import LandingSectionCard from '@/components/landing/LandingSectionCard.vue';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import Toast from '@/components/core/Toast.vue';
import ResearchInfrastructureOperationalPeriodForm from './ResearchInfrastructureOperationalPeriodForm.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureOperationalStatusTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureOperationalStatus';
import { localiseDate } from '@/utils/DateUtil';
import type { ResearchInfrastructureKind, ResearchInfrastructureOperationalPeriod } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';

const props = defineProps<{
    researchInfrastructureId: number;
    kind: ResearchInfrastructureKind;
    title: string;
    canEdit: boolean;
}>();

const i18n = useI18n();

const periods = ref<ResearchInfrastructureOperationalPeriod[]>([]);
const periodToDelete = ref<ResearchInfrastructureOperationalPeriod>();
const deletionDialog = ref(false);

const snackbar = ref(false);
const snackbarMessage = ref("");

onMounted(() => {
    fetchPeriods();
});

watch(() => props.researchInfrastructureId, () => {
    fetchPeriods();
});

const fetchPeriods = () => {
    ResearchInfrastructureService.readOperationalPeriods(props.researchInfrastructureId).then(response => {
        periods.value = response.data;
    });
};

// Goes through localiseDate, so dates read like involvements on the researcher page (01.03.2019.).
const formatDate = (date?: FlexibleDate) => {
    if (!date?.year) {
        return "";
    }

    const parts = [String(date.year), date.month, date.day]
        .filter(part => part !== undefined && part !== null)
        .map(part => String(part).padStart(2, "0"));
    return localiseDate(parts.join("-"));
};

// Same wording as the involvements on the researcher page.
const formatInterval = (period: ResearchInfrastructureOperationalPeriod) => {
    const from = formatDate(period.dateFrom);
    const to = formatDate(period.dateTo);
    if (from) {
        return `${from} - ${to || i18n.t("presentLabel")}`;
    }

    return to ? `${i18n.t("unknownDateMessage")} - ${to}` : i18n.t("currentLabel");
};

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addPeriod = (period: ResearchInfrastructureOperationalPeriod) => {
    ResearchInfrastructureService.addOperationalPeriod(props.researchInfrastructureId, period).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchPeriods();
    }).catch(showError);
};

const updatePeriod = (period: ResearchInfrastructureOperationalPeriod) => {
    ResearchInfrastructureService.updateOperationalPeriod(
        props.researchInfrastructureId, period.id as number, period
    ).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchPeriods();
    }).catch(showError);
};

const askForDeletion = (period: ResearchInfrastructureOperationalPeriod) => {
    periodToDelete.value = period;
    deletionDialog.value = true;
};

const deletePeriod = () => {
    ResearchInfrastructureService.deleteOperationalPeriod(
        props.researchInfrastructureId, periodToDelete.value?.id as number
    ).then(() => {
        showMessage(i18n.t("deleteSuccessNotification", {
            name: getResearchInfrastructureOperationalStatusTitleFromValueAutoLocale(periodToDelete.value!.status)
        }));
        fetchPeriods();
    }).catch(showError);
};
</script>
