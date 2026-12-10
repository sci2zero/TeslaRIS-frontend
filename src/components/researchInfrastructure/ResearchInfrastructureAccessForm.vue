<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <multilingual-text-input
            ref="accessInformationRef"
            v-model="accessInformation"
            is-area
            :label="$t('accessInformationLabel')"
            :initial-value="toMultilingualTextInput(presetResearchInfrastructure?.accessInformation, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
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

const accessInformationRef = ref<typeof MultilingualTextInput>();
const accessInformation = ref<any>([]);

watch(() => props.presetResearchInfrastructure, () => {
    if (props.presetResearchInfrastructure) {
        refreshForm();
    }
});

const refreshForm = () => {
    accessInformationRef.value?.clearInput();
    accessInformation.value = props.presetResearchInfrastructure?.accessInformation as MultilingualContent[];
    accessInformationRef.value?.forceRefreshModelValue(toMultilingualTextInput(accessInformation.value, languageTags.value));
};

const submit = () => {
    emit("update", { accessInformation: accessInformation.value });
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
