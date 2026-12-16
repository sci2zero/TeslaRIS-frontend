<template>
    <div class="flex w-full min-w-0 items-start gap-2">
        <ui-input
            v-model="selectedType"
            v-model:search="searchInput"
            class="min-w-0 flex-1"
            control="autocomplete"
            :label="label ? label : $t('researchInfrastructureTypeLabel')"
            :items="readonly ? [] : types"
            :custom-filter="((): boolean => true)"
            :no-data-text="$t('noDataMessage')"
            :readonly="readonly"
            :multiple="multiple"
            return-object
            @update:search="searchTypes($event)"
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
import { ref, watch, onMounted, computed } from 'vue';
import lodash from "lodash";
import UiInput from '@/components/ui/input/Input.vue';
import { UiButton } from '@/components/ui/button';
import ResearchInfrastructureTypeService from '@/services/ResearchInfrastructureTypeService';
import type { ResearchInfrastructureKind, ResearchInfrastructureTypeResponse } from '@/models/ResearchInfrastructureModel';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';

type TypeOption = { title: string, value: number };

const props = withDefaults(defineProps<{
    modelValue: TypeOption | TypeOption[] | undefined;
    allowManualClearing?: boolean;
    readonly?: boolean;
    label?: string;
    kind?: ResearchInfrastructureKind;
    excludedTypeId?: number;
    multiple?: boolean;
}>(), {
    allowManualClearing: false,
    readonly: false,
    label: undefined,
    kind: undefined,
    excludedTypeId: undefined,
    multiple: false
});

const emit = defineEmits<{
    "update:modelValue": [value: TypeOption | TypeOption[]];
}>();

const searchPlaceholder = {title: "", value: -1};

const emptySelection = (): TypeOption | TypeOption[] => props.multiple ? [] : searchPlaceholder;

const types = ref<TypeOption[]>([]);
const selectedType = ref<TypeOption | TypeOption[]>(emptySelection());
const searchInput = ref("");

const isSet = (value: TypeOption | TypeOption[] | undefined): boolean =>
    Array.isArray(value) ? value.length > 0 : !!value && value.value !== -1;

const hasSelection = computed(() => isSet(selectedType.value));

const sendContentToParent = () => {
    if (props.multiple) {
        searchInput.value = "";
    }

    emit("update:modelValue", selectedType.value);
};

onMounted(() => {
    if (isSet(props.modelValue)) {
        selectedType.value = props.modelValue as TypeOption | TypeOption[];
    }
    sendContentToParent();
});

const searchTypes = lodash.debounce((input: string) => {
    if (input.includes("|")) {
        return;
    }
    if (input.length >= 3) {
        let params = "";
        const tokens = input.split(" ");
        tokens.forEach((token) => {
            params += `tokens=${token}&`;
        });
        params += "page=0&size=5";
        ResearchInfrastructureTypeService.searchTypes(params, props.kind).then((response) => {
            types.value = response.data.content
                .filter((type: ResearchInfrastructureTypeResponse) => type.id !== props.excludedTypeId)
                .map((type: ResearchInfrastructureTypeResponse) => (
                    {title: returnCurrentLocaleContent(type.name) as string, value: type.id}
                ));
        });
    }
}, 300);

watch(() => props.modelValue, () => {
    if (props.modelValue) {
        selectedType.value = props.modelValue;
    }
});

// Types of another kind are not valid choices, so a kind change drops the offered list.
watch(() => props.kind, () => {
    types.value = [];
});

const clearInput = () => {
    selectedType.value = emptySelection();
    sendContentToParent();
};
</script>
