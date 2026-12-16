<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <ui-input
            v-model="relationType"
            control="select"
            :label="$t('relationTypeLabel') + '*'"
            :items="relationTypes"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <research-infrastructure-autocomplete-search
            v-model="target"
            :label="$t('researchInfrastructureLabel')"
            :kinds="targetKinds"
            :excluded-id="researchInfrastructureId"
            required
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
            :initial-value="toMultilingualTextInput(presetRelation?.relationDescription, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import ResearchInfrastructureAutocompleteSearch from './ResearchInfrastructureAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureRelationTypesForGivenLocale } from '@/i18n/researchInfrastructureRelationType';
import {
    isRelationAllowed,
    ResearchInfrastructureKind,
    type ResearchInfrastructureRelationRequest,
    type ResearchInfrastructureRelationResponse,
    type ResearchInfrastructureRelationType
} from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';

const props = defineProps<{
    researchInfrastructureId: number;
    kind: ResearchInfrastructureKind;
    presetRelation?: ResearchInfrastructureRelationResponse;
}>();

const emit = defineEmits<{
    (e: "create", payload: ResearchInfrastructureRelationRequest): void;
    (e: "update", payload: ResearchInfrastructureRelationRequest): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const isFormValid = ref(false);

const relationType = ref<ResearchInfrastructureRelationType | undefined>(props.presetRelation?.relationType);
const target = ref<{ title: string, value: number } | undefined>(props.presetRelation && {
    title: returnCurrentLocaleContent(props.presetRelation.relatedResearchInfrastructureName) as string,
    value: props.presetRelation.relatedResearchInfrastructureId
});
const dateFrom = ref<FlexibleDate | undefined>(props.presetRelation?.dateFrom);
const dateTo = ref<FlexibleDate | undefined>(props.presetRelation?.dateTo);
const relationDescription = ref<any>([]);

const allowedTargetKinds = (type: ResearchInfrastructureRelationType) =>
    Object.values(ResearchInfrastructureKind).filter(targetKind => isRelationAllowed(type, props.kind, targetKind));

const relationTypes = computed(() =>
    getResearchInfrastructureRelationTypesForGivenLocale().filter(item => allowedTargetKinds(item.value).length > 0));

const targetKinds = computed(() => relationType.value ? allowedTargetKinds(relationType.value) : []);

// The selected research infrastructure may be of a kind that the new relation type does not allow.
watch(targetKinds, () => {
    if (targetKinds.value.length < Object.values(ResearchInfrastructureKind).length) {
        target.value = undefined;
    }
});

const submit = () => {
    const relation: ResearchInfrastructureRelationRequest = {
        relationType: relationType.value as ResearchInfrastructureRelationType,
        targetResearchInfrastructureId: target.value?.value as number,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        relationDescription: relationDescription.value
    };

    if (props.presetRelation) {
        emit("update", relation);
    } else {
        emit("create", relation);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
