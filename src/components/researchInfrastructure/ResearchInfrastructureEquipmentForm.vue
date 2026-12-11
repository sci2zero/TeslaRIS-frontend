<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <string-list-input
            v-model="manufacturerNames"
            :label="$t('manufacturerNamesLabel')"
            :placeholder="$t('manufacturerNameLabel')"
        />
        <ui-input
            v-model="modelName"
            :label="$t('modelNameLabel')"
            :placeholder="$t('modelNameLabel')"
            autocomplete="off"
        />
        <multilingual-text-input
            ref="modelDescriptionRef"
            v-model="modelDescription"
            is-area
            :label="$t('modelDescriptionLabel')"
            :initial-value="toMultilingualTextInput(presetResearchInfrastructure?.modelDescription, languageTags)"
        />
        <multilingual-text-input
            ref="measuredVariablesRef"
            v-model="measuredVariables"
            is-area
            :label="$t('measuredVariablesLabel')"
            :initial-value="toMultilingualTextInput(presetResearchInfrastructure?.measuredVariables, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import UiInput from '@/components/ui/input/Input.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import StringListInput from '@/components/core/StringListInput.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import type { ResearchInfrastructureResponse } from '@/models/ResearchInfrastructureModel';
import type { MultilingualContent } from '@/models/Common';

const props = defineProps<{
    presetResearchInfrastructure: ResearchInfrastructureResponse | undefined;
}>();

const emit = defineEmits<{
    (e: "update", payload: Partial<ResearchInfrastructureResponse>): void;
}>();

const { languageTags } = useLanguageTags();

const isFormValid = ref(true);

const modelDescriptionRef = ref<typeof MultilingualTextInput>();
const measuredVariablesRef = ref<typeof MultilingualTextInput>();

const manufacturerNames = ref<string[]>([...(props.presetResearchInfrastructure?.manufacturerNames ?? [])]);
const modelName = ref(props.presetResearchInfrastructure?.modelName ?? "");
const modelDescription = ref<any>([]);
const measuredVariables = ref<any>([]);

watch(() => props.presetResearchInfrastructure, () => {
    if (props.presetResearchInfrastructure) {
        refreshForm();
    }
});

const refreshForm = () => {
    const preset = props.presetResearchInfrastructure;

    manufacturerNames.value = [...(preset?.manufacturerNames ?? [])];
    modelName.value = preset?.modelName ?? "";

    modelDescriptionRef.value?.clearInput();
    modelDescription.value = preset?.modelDescription as MultilingualContent[];
    measuredVariablesRef.value?.clearInput();
    measuredVariables.value = preset?.measuredVariables as MultilingualContent[];

    modelDescriptionRef.value?.forceRefreshModelValue(toMultilingualTextInput(modelDescription.value, languageTags.value));
    measuredVariablesRef.value?.forceRefreshModelValue(toMultilingualTextInput(measuredVariables.value, languageTags.value));
};

const submit = () => {
    emit("update", {
        manufacturerNames: manufacturerNames.value,
        modelName: modelName.value || undefined,
        modelDescription: modelDescription.value,
        measuredVariables: measuredVariables.value
    });
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
