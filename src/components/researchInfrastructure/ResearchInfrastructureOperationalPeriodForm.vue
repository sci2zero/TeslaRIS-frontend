<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <ui-input
            v-model="status"
            control="select"
            :label="$t('statusLabel') + '*'"
            :items="statuses"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <flexible-date-picker
            v-model="dateFrom"
            :label="$t('dateFromLabel')"
        />
        <flexible-date-picker
            v-model="dateTo"
            :label="$t('dateToLabel')"
        />
        <multilingual-text-input
            v-model="description"
            is-area
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(presetPeriod?.description, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureOperationalStatusesForGivenLocale } from '@/i18n/researchInfrastructureOperationalStatus';
import {
    allowedOperationalStatuses,
    type ResearchInfrastructureKind,
    type ResearchInfrastructureOperationalPeriod,
    type ResearchInfrastructureOperationalStatus
} from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';

const props = defineProps<{
    kind: ResearchInfrastructureKind;
    presetPeriod?: ResearchInfrastructureOperationalPeriod;
}>();

const emit = defineEmits<{
    (e: "create", payload: ResearchInfrastructureOperationalPeriod): void;
    (e: "update", payload: ResearchInfrastructureOperationalPeriod): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const isFormValid = ref(false);

const status = ref<ResearchInfrastructureOperationalStatus | undefined>(props.presetPeriod?.status);
const dateFrom = ref<FlexibleDate | undefined>(props.presetPeriod?.dateFrom);
const dateTo = ref<FlexibleDate | undefined>(props.presetPeriod?.dateTo);
const description = ref<any>([]);

const statuses = computed(() => {
    const allowed = allowedOperationalStatuses(props.kind);
    return getResearchInfrastructureOperationalStatusesForGivenLocale()
        .filter(item => allowed.includes(item.value));
});

const submit = () => {
    const period: ResearchInfrastructureOperationalPeriod = {
        id: props.presetPeriod?.id,
        status: status.value as ResearchInfrastructureOperationalStatus,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        description: description.value
    };

    if (props.presetPeriod) {
        emit("update", period);
    } else {
        emit("create", period);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
