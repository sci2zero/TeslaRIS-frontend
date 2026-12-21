<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="nameRef"
                    v-model="name"
                    :rules="requiredFieldRules"
                    :label="$t('nameLabel') + '*'"
                    :initial-value="toMultilingualTextInput(presetProject?.name, languageTags)"
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="nameAbbreviationRef"
                    v-model="nameAbbreviation"
                    :label="$t('nameAbbreviationLabel')"
                    :initial-value="toMultilingualTextInput(presetProject?.nameAbbreviation, languageTags)"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="6">
                <ui-input
                    v-if="canBeUpdated(ApplicableEntityType.PROJECT, 'doi')"
                    v-model="doi"
                    label="DOI"
                    placeholder="DOI"
                    :rules="doiValidationRules"
                />
            </v-col>
            <v-col cols="6">
                <ui-input
                    v-if="canBeUpdated(ApplicableEntityType.PROJECT, 'raid')"
                    v-model="raid"
                    :label="$t('raidLabel')"
                    :placeholder="$t('raidLabel')"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="4">
                <ui-input
                    v-model="status"
                    control="select"
                    :label="$t('statusLabel')"
                    :items="projectStatusOptions"
                    item-title="title"
                    item-value="value"
                />
            </v-col>
            <v-col cols="4">
                <ui-input
                    v-model="collaborationType"
                    control="select"
                    :label="$t('collaborationTypeLabel')"
                    :items="projectCollaborationTypeOptions"
                    item-title="title"
                    item-value="value"
                />
            </v-col>
            <v-col cols="4">
                <ui-input
                    v-model="researchType"
                    control="select"
                    :label="$t('researchTypeLabel')"
                    :items="projectResearchTypeOptions"
                    item-title="title"
                    item-value="value"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12">
                <flexible-date-picker v-model="dateFrom" :label="$t('dateFromLabel')" />
            </v-col>
            <v-col cols="12">
                <flexible-date-picker v-model="dateTo" :label="$t('dateToLabel')" :additional-rules="dateToAfterDateFromRules" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <uri-input ref="urisRef" v-model="uris" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <ui-input
                    v-if="canBeUpdated(ApplicableEntityType.PROJECT, 'nationalId')"
                    v-model="nationalId"
                    :label="configuredNationalIdentifierLabel || $t('nationalIdLabel')"
                    :placeholder="configuredNationalIdentifierLabel || $t('nationalIdLabel')"
                    :rules="projectNationalIdValidationRules"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="6">
                <ui-checkbox
                    v-model="notFunded"
                    :label="$t('noCostsLabel')"
                />
            </v-col>
        </v-row>

        <v-row v-if="!notFunded">
            <v-col>
                <monetary-amount-input
                    ref="costsRef"
                    :amount-label="$t('costsLabel')"
                    :preset-amount="props.presetProject?.costs"
                    @update:model-value="costs = $event"
                />
            </v-col>
        </v-row>

        <v-row>
            <p class="required-fields-message">
                {{ $t("requiredFieldsMessage") }}
            </p>
        </v-row>
    </v-form>
</template>

<script setup lang="ts">
import { useIdentifierConfiguration } from '@/composables/useCrisContextInformation';
import { ApplicableEntityType } from '@/models/Common';
import { useNationalIdentifierLabel } from '@/composables/useCrisContextInformation';
import UiInput from "@/components/ui/input/Input.vue";
import UiCheckbox from "@/components/ui/checkbox/Checkbox.vue";
import { ref, computed, watch } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UriInput from '@/components/core/UriInput.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MonetaryAmountInput from '@/components/core/MonetaryAmountInput.vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { useLanguageTags } from '@/composables/useLanguageTags';
import type { FlexibleDate, MonetaryAmount, MultilingualContent } from '@/models/Common';
import { ProjectCollaborationType, ProjectResearchType, ProjectStatus, type Project } from '@/models/ProjectModel';
import { getProjectStatusesForGivenLocale } from '@/i18n/projectStatus';
import { getProjectCollaborationTypesForGivenLocale } from '@/i18n/projectCollaborationType';
import { getProjectResearchTypesForGivenLocale } from '@/i18n/projectResearchType';

const { canBeUpdated } = useIdentifierConfiguration();
const { configuredNationalIdentifierLabel } = useNationalIdentifierLabel(ApplicableEntityType.PROJECT);
const props = defineProps<{
    presetProject: Project | undefined;
}>();

const emit = defineEmits<{
    (e: "update", payload: any): void;
}>();

const isFormValid = ref(false);
const { languageTags } = useLanguageTags();

const { requiredFieldRules, doiValidationRules, projectNationalIdValidationRules, flexibleDateRangeRules } = useValidationUtils();
const dateToAfterDateFromRules = flexibleDateRangeRules(() => dateFrom.value, () => dateTo.value);

const nameRef = ref<typeof MultilingualTextInput>();
const nameAbbreviationRef = ref<typeof MultilingualTextInput>();
const urisRef = ref<typeof UriInput>();
const costsRef = ref<typeof MonetaryAmountInput>();

const name = ref<any>([]);
const nameAbbreviation = ref<any>([]);
const doi = ref(props.presetProject?.doi);
const raid = ref(props.presetProject?.raid);
const nationalId = ref(props.presetProject?.nationalId);
const dateFrom = ref<FlexibleDate | undefined>(props.presetProject?.dateFrom ?? undefined);
const dateTo = ref<FlexibleDate | undefined>(props.presetProject?.dateTo ?? undefined);
const uris = ref<string[]>(props.presetProject?.uris as string[] ?? []);
const notFunded = ref<boolean>(props.presetProject?.notFunded ?? false);

const status = ref<ProjectStatus>(props.presetProject?.status ?? ProjectStatus.SUBMITTED);
const collaborationType = ref<ProjectCollaborationType>(props.presetProject?.collaborationType ?? ProjectCollaborationType.INTERNAL);
const researchType = ref<ProjectResearchType>(props.presetProject?.researchType ?? ProjectResearchType.FUNDAMENTAL);

const costs = ref<MonetaryAmount | undefined>(props.presetProject?.costs);

const projectStatusOptions = computed(() => getProjectStatusesForGivenLocale());
const projectCollaborationTypeOptions = computed(() => getProjectCollaborationTypesForGivenLocale());
const projectResearchTypeOptions = computed(() => getProjectResearchTypesForGivenLocale());

watch(() => props.presetProject, () => {
    if (props.presetProject) {
        refreshForm();
    }
});

const refreshForm = () => {
    doi.value = props.presetProject?.doi;
    raid.value = props.presetProject?.raid;
    nationalId.value = props.presetProject?.nationalId;
    dateFrom.value = props.presetProject?.dateFrom ?? undefined;
    dateTo.value = props.presetProject?.dateTo ?? undefined;
    notFunded.value = props.presetProject?.notFunded ?? false;
    status.value = props.presetProject?.status ?? ProjectStatus.SUBMITTED;
    collaborationType.value = props.presetProject?.collaborationType ?? ProjectCollaborationType.INTERNAL;
    researchType.value = props.presetProject?.researchType ?? ProjectResearchType.FUNDAMENTAL;
    costsRef.value?.setValue(props.presetProject?.costs);

    nameRef.value?.clearInput();
    name.value = props.presetProject?.name as MultilingualContent[];

    nameAbbreviationRef.value?.clearInput();
    nameAbbreviation.value = props.presetProject?.nameAbbreviation as MultilingualContent[];

    urisRef.value?.refreshModelValue(props.presetProject?.uris as string[] ?? []);
    uris.value = props.presetProject?.uris as string[] ?? [];

    nameRef.value?.forceRefreshModelValue(toMultilingualTextInput(name.value, languageTags.value));
    nameAbbreviationRef.value?.forceRefreshModelValue(toMultilingualTextInput(nameAbbreviation.value, languageTags.value));
};

const submit = () => {
    const updatedProject = {
        name: name.value,
        nameAbbreviation: nameAbbreviation.value,
        doi: doi.value,
        raid: raid.value,
        nationalId: nationalId.value,
        status: status.value,
        collaborationType: collaborationType.value,
        researchType: researchType.value,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        uris: uris.value,
        notFunded: notFunded.value,
        costs: notFunded.value ? undefined : costs.value
    };

    emit("update", updatedProject);
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
