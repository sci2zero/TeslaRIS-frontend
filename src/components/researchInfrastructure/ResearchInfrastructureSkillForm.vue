<template>
    <v-form v-model="areFieldsValid" class="flex flex-col gap-4" @submit.prevent>
        <ui-input
            v-model="skillType"
            control="select"
            :label="$t('skillTypeLabel') + '*'"
            :items="skillTypes"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <ui-input
            v-model="skillLevel"
            control="select"
            :label="$t('skillLevelLabel') + '*'"
            :items="skillLevels"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <research-infrastructure-autocomplete-search
            v-model="researchInfrastructure"
            :label="$t('researchInfrastructureLabel')"
            allow-manual-clearing
        />
        <research-infrastructure-type-autocomplete-search
            v-model="researchInfrastructureType"
            allow-manual-clearing
        />
        <p v-if="!hasTarget" class="text-sm text-slate-500">
            {{ $t("researchInfrastructureSkillTargetRequiredMessage") }}
        </p>
        <multilingual-text-input
            v-model="description"
            is-area
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(presetSkill?.description, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import ResearchInfrastructureAutocompleteSearch from '@/components/researchInfrastructure/ResearchInfrastructureAutocompleteSearch.vue';
import ResearchInfrastructureTypeAutocompleteSearch from '@/components/researchInfrastructure/ResearchInfrastructureTypeAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureSkillTypesForGivenLocale } from '@/i18n/researchInfrastructureSkillType';
import { getResearchInfrastructureSkillLevelsForGivenLocale } from '@/i18n/researchInfrastructureSkillLevel';
import type { ResearchInfrastructureSkill, ResearchInfrastructureSkillLevel, ResearchInfrastructureSkillType } from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    presetSkill?: ResearchInfrastructureSkill;
}>();

const emit = defineEmits<{
    (e: "create", payload: ResearchInfrastructureSkill): void;
    (e: "update", payload: ResearchInfrastructureSkill): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

type Option = { title: string, value: number };
const emptyOption = (): Option => ({ title: "", value: -1 });

const areFieldsValid = ref(false);

const skillType = ref<ResearchInfrastructureSkillType | undefined>(props.presetSkill?.skillType);
const skillLevel = ref<ResearchInfrastructureSkillLevel | undefined>(props.presetSkill?.skillLevel);
const researchInfrastructure = ref<Option>(props.presetSkill?.researchInfrastructureId ? {
    title: returnCurrentLocaleContent(props.presetSkill.researchInfrastructureName) as string,
    value: props.presetSkill.researchInfrastructureId
} : emptyOption());
const researchInfrastructureType = ref<any>(props.presetSkill?.researchInfrastructureTypeId ? {
    title: returnCurrentLocaleContent(props.presetSkill.researchInfrastructureTypeName) as string,
    value: props.presetSkill.researchInfrastructureTypeId
} : emptyOption());
const description = ref<any>([]);

const skillTypes = computed(() => getResearchInfrastructureSkillTypesForGivenLocale());
const skillLevels = computed(() => getResearchInfrastructureSkillLevelsForGivenLocale());

const selectedId = (option?: Option) => option && option.value > 0 ? option.value : undefined;

const hasTarget = computed(() =>
    !!selectedId(researchInfrastructure.value) || !!selectedId(researchInfrastructureType.value)
);

const isFormValid = computed(() => areFieldsValid.value && hasTarget.value);

const submit = () => {
    const skill: ResearchInfrastructureSkill = {
        skillType: skillType.value as ResearchInfrastructureSkillType,
        skillLevel: skillLevel.value as ResearchInfrastructureSkillLevel,
        researchInfrastructureId: selectedId(researchInfrastructure.value),
        researchInfrastructureTypeId: selectedId(researchInfrastructureType.value),
        description: description.value
    };

    if (props.presetSkill) {
        emit("update", skill);
    } else {
        emit("create", skill);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
