<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <project-autocomplete-search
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
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import ProjectAutocompleteSearch from '@/components/project/ProjectAutocompleteSearch.vue';
import OrganisationUnitAutocompleteSearch from '@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getProjectResearchInfrastructureTypesForGivenLocale } from '@/i18n/projectResearchInfrastructureType';
import type { ProjectResearchInfrastructure, ProjectResearchInfrastructureType } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';

const props = defineProps<{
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
const relationType = ref<ProjectResearchInfrastructureType | undefined>(props.presetLink?.relationType);
const providedBy = ref<{ title: string, value: number }>(props.presetLink?.providedById ? {
    title: returnCurrentLocaleContent(props.presetLink.providedByName) as string,
    value: props.presetLink.providedById
} : { title: "", value: -1 });
const dateFrom = ref<FlexibleDate | undefined>(props.presetLink?.dateFrom);
const dateTo = ref<FlexibleDate | undefined>(props.presetLink?.dateTo);
const relationDescription = ref<any>([]);

const relationTypes = computed(() => getProjectResearchInfrastructureTypesForGivenLocale());

const submit = () => {
    const link: ProjectResearchInfrastructure = {
        projectId: project.value?.value as number,
        relationType: relationType.value as ProjectResearchInfrastructureType,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        relationDescription: relationDescription.value,
        providedById: providedBy.value?.value > 0 ? providedBy.value.value : undefined,
        fundingPartIds: props.presetLink?.fundingPartIds ?? []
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
