<template>
    <v-row>
        <v-col :cols="allowManualClearing && selectedType.value !== -1 ? 10 : 11">
            <v-autocomplete
                v-model="selectedType"
                :label="label ? label : $t('researchInfrastructureTypeLabel')"
                :items="readonly ? [] : types"
                :custom-filter="((): boolean => true)"
                :no-data-text="$t('noDataMessage')"
                :readonly="readonly"
                return-object
                @update:search="searchTypes($event)"
                @update:model-value="sendContentToParent"
            />
        </v-col>
        <v-col cols="1">
            <v-btn v-show="allowManualClearing && selectedType.value !== -1" icon @click="clearInput()">
                <v-icon>mdi-delete</v-icon>
            </v-btn>
        </v-col>
    </v-row>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import lodash from "lodash";
import ResearchInfrastructureTypeService from '@/services/ResearchInfrastructureTypeService';
import type { ResearchInfrastructureKind, ResearchInfrastructureTypeResponse } from '@/models/ResearchInfrastructureModel';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';

const props = withDefaults(defineProps<{
    modelValue: { title: string, value: number } | undefined;
    allowManualClearing?: boolean;
    readonly?: boolean;
    label?: string;
    kind?: ResearchInfrastructureKind;
    excludedTypeId?: number;
}>(), {
    allowManualClearing: false,
    readonly: false,
    label: undefined,
    kind: undefined,
    excludedTypeId: undefined
});

const emit = defineEmits<{
    "update:modelValue": [value: { title: string, value: number }];
}>();

const searchPlaceholder = {title: "", value: -1};

const types = ref<{ title: string; value: number; }[]>([]);
const selectedType = ref<{ title: string, value: number }>(searchPlaceholder);

const sendContentToParent = () => {
    emit("update:modelValue", selectedType.value);
};

onMounted(() => {
    if (props.modelValue && props.modelValue.value !== -1) {
        selectedType.value = props.modelValue;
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
    selectedType.value = searchPlaceholder;
    sendContentToParent();
};
</script>
