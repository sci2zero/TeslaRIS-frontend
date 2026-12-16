<template>
    <ui-input
        v-model="selectedResearchInfrastructure"
        control="autocomplete"
        :label="label + (required ? '*' : '')"
        :items="researchInfrastructures"
        :custom-filter="((): boolean => true)"
        :rules="required ? requiredSelectionRules : []"
        :no-data-text="$t('noDataMessage')"
        return-object
        @update:search="searchResearchInfrastructures($event)"
        @update:model-value="sendContentToParent"
    />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import lodash from 'lodash';
import UiInput from '@/components/ui/input/Input.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useValidationUtils } from '@/utils/ValidationUtils';
import type { ResearchInfrastructureIndex, ResearchInfrastructureKind } from '@/models/ResearchInfrastructureModel';

type ResearchInfrastructureOption = { title: string, value: number };

const props = withDefaults(defineProps<{
    modelValue?: ResearchInfrastructureOption;
    label: string;
    required?: boolean;
    kinds?: ResearchInfrastructureKind[];
    excludedId?: number;
}>(), {
    modelValue: undefined,
    required: false,
    kinds: () => [],
    excludedId: undefined
});

const emit = defineEmits<{
    (e: "update:modelValue", payload: ResearchInfrastructureOption): void;
}>();

const i18n = useI18n();
const { requiredSelectionRules } = useValidationUtils();

const searchPlaceholder = { title: "", value: -1 };

const researchInfrastructures = ref<ResearchInfrastructureOption[]>([]);
const selectedResearchInfrastructure = ref<ResearchInfrastructureOption>(props.modelValue ?? { ...searchPlaceholder });

const searchResearchInfrastructures = lodash.debounce((input: string) => {
    if (input.length < 3) {
        return;
    }

    const tokens = input.split(" ").map(token => `tokens=${token}&`).join("");
    ResearchInfrastructureService.searchResearchInfrastructures(`${tokens}page=0&size=5`, props.kinds).then(response => {
        researchInfrastructures.value = response.data.content
            .filter((item: ResearchInfrastructureIndex) => item.databaseId !== props.excludedId)
            .map((item: ResearchInfrastructureIndex) => ({
                title: i18n.locale.value.startsWith("sr") ? item.nameSr : item.nameOther,
                value: item.databaseId
            }));
    });
}, 300);

watch(() => props.modelValue, () => {
    selectedResearchInfrastructure.value = props.modelValue ?? { ...searchPlaceholder };
});

// Research infrastructure of another kind is not a valid choice, so a kind change drops the offered list.
watch(() => props.kinds, () => {
    researchInfrastructures.value = [];
});

const sendContentToParent = () => {
    emit("update:modelValue", selectedResearchInfrastructure.value);
};
</script>
