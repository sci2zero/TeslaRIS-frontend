<template>
    <div class="flex w-full min-w-0 items-start gap-2">
        <ui-input
            v-model="selectedResearchInfrastructure"
            class="min-w-0 flex-1"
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
        <ui-button
            v-if="allowManualClearing && hasSelection"
            variant="ghost"
            size="icon"
            class="mt-[1.31rem] shrink-0"
            :aria-label="$t('clearLabel')"
            @click="clearInput"
        >
            <span class="mdi mdi-delete text-xl" aria-hidden="true" />
        </ui-button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import lodash from 'lodash';
import UiInput from '@/components/ui/input/Input.vue';
import { UiButton } from '@/components/ui/button';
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
    allowManualClearing?: boolean;
}>(), {
    modelValue: undefined,
    required: false,
    kinds: () => [],
    excludedId: undefined,
    allowManualClearing: false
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

const hasSelection = computed(() => !!selectedResearchInfrastructure.value && selectedResearchInfrastructure.value.value !== -1);

const clearInput = () => {
    selectedResearchInfrastructure.value = { ...searchPlaceholder };
    sendContentToParent();
};
</script>
