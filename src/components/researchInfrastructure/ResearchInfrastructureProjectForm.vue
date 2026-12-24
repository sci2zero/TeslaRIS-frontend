<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <research-infrastructure-autocomplete-search
            v-if="fixedProjectId"
            v-model="researchInfrastructure"
            :label="$t('researchInfrastructureLabel')"
            required
        />
        <project-autocomplete-search
            v-else
            v-model="project"
            required
            disable-submission
        />
        <ui-input
            v-model="relationType"
            control="select"
            :label="$t('relationTypeLabel') + '*'"
            :items="relationTypes"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <organisation-unit-autocomplete-search
            v-model="providedBy"
            label="providedByLabel"
            allow-manual-clearing
            disable-submission
        />
        <ui-input
            v-model="fundingPartIds"
            control="select"
            :label="$t('fundingPartsLabel')"
            :items="fundingPartOptions"
            item-title="title"
            item-value="value"
            :disabled="!selectedProjectId"
            :hint="selectedProjectId ? undefined : $t('selectProjectForFundingPartsMessage')"
            :no-data-text="$t('noFundingPartsMessage')"
            persistent-hint
            multiple
            chips
            closable-chips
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
            v-model="relationDescription"
            is-area
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(presetLink?.relationDescription, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import ProjectAutocompleteSearch from '@/components/project/ProjectAutocompleteSearch.vue';
import OrganisationUnitAutocompleteSearch from '@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue';
import ResearchInfrastructureAutocompleteSearch from '@/components/researchInfrastructure/ResearchInfrastructureAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import ProjectService from '@/services/project/ProjectService';
import { formatAmount } from '@/utils/MonetaryUtil';
import { getProjectResearchInfrastructureTypesForGivenLocale } from '@/i18n/projectResearchInfrastructureType';
import type { ProjectResearchInfrastructure, ProjectResearchInfrastructureType } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';
import type { FundingPart } from '@/models/FundingModel';

const props = defineProps<{
    researchInfrastructureId?: number;
    fixedProjectId?: number;
    presetLink?: ProjectResearchInfrastructure;
}>();

const emit = defineEmits<{
    (e: "create", payload: ProjectResearchInfrastructure): void;
    (e: "update", payload: ProjectResearchInfrastructure): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const isFormValid = ref(false);

const project = ref<{ title: string, value: number } | undefined>(props.presetLink && {
    title: returnCurrentLocaleContent(props.presetLink.projectName) as string,
    value: props.presetLink.projectId
});
const researchInfrastructure = ref<{ title: string, value: number }>(props.presetLink?.researchInfrastructureId ? {
    title: returnCurrentLocaleContent(props.presetLink.researchInfrastructureName) as string,
    value: props.presetLink.researchInfrastructureId
} : { title: "", value: -1 });
const relationType = ref<ProjectResearchInfrastructureType | undefined>(props.presetLink?.relationType);
const providedBy = ref<{ title: string, value: number }>(props.presetLink?.providedById ? {
    title: returnCurrentLocaleContent(props.presetLink.providedByName) as string,
    value: props.presetLink.providedById
} : { title: "", value: -1 });
const dateFrom = ref<FlexibleDate | undefined>(props.presetLink?.dateFrom);
const dateTo = ref<FlexibleDate | undefined>(props.presetLink?.dateTo);
const relationDescription = ref<any>([]);

const fundingPartIds = ref<number[]>(props.presetLink?.fundingPartIds ?? []);
const availableFundingParts = ref<FundingPart[]>([]);

const relationTypes = computed(() => getProjectResearchInfrastructureTypesForGivenLocale());

const selectedProjectId = computed(() => {
    if (props.fixedProjectId) {
        return props.fixedProjectId;
    }

    return project.value?.value && project.value.value > 0 ? project.value.value : undefined;
});

const fundingPartOptions = computed(() => availableFundingParts.value.map(fundingPart => ({
    title: `${formatAmount(fundingPart.amount?.amount, i18n.locale.value)} ${fundingPart.amount?.currencyCode ?? ""} · ${returnCurrentLocaleContent(fundingPart.description) ?? ""}`,
    value: fundingPart.id as number
})));

const loadFundingParts = () => {
    availableFundingParts.value = [];
    if (!selectedProjectId.value) {
        return;
    }

    const request = props.fixedProjectId ?
        ProjectService.readAvailableFundingPartsForResearchInfrastructure(
            props.fixedProjectId, props.presetLink?.id
        ) :
        ResearchInfrastructureService.readAvailableFundingParts(
            props.researchInfrastructureId as number, selectedProjectId.value, props.presetLink?.id
        );

    request.then(response => {
        availableFundingParts.value = response.data;
    });
};

onMounted(loadFundingParts);

watch(selectedProjectId, (newProjectId, oldProjectId) => {
    if (newProjectId === oldProjectId) {
        return;
    }

    fundingPartIds.value = [];
    loadFundingParts();
});

const submit = () => {
    const link: ProjectResearchInfrastructure = {
        projectId: selectedProjectId.value as number,
        researchInfrastructureId: props.fixedProjectId ? researchInfrastructure.value?.value : undefined,
        relationType: relationType.value as ProjectResearchInfrastructureType,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        relationDescription: relationDescription.value,
        providedById: providedBy.value?.value > 0 ? providedBy.value.value : undefined,
        fundingPartIds: fundingPartIds.value
    };

    if (props.presetLink) {
        emit("update", link);
    } else {
        emit("create", link);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
