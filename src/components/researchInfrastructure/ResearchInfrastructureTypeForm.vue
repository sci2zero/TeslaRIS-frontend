<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ui-input
                v-model="code"
                :rules="requiredFieldRules"
                :label="$t('codeLabel') + '*'"
                :placeholder="$t('codeLabel')"
            />
            <ui-input
                v-model="kind"
                control="select"
                :items="kinds"
                :rules="requiredStringSelectionRules"
                :label="$t('researchInfrastructureKindLabel') + '*'"
                return-object
            />
        </div>
        <multilingual-text-input
            ref="nameRef"
            v-model="name"
            :rules="requiredFieldRules"
            :label="$t('nameLabel') + '*'"
            :initial-value="toMultilingualTextInput(presetType?.name, languageTags)"
        />
        <multilingual-text-input
            ref="descriptionRef"
            v-model="description"
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(presetType?.description, languageTags)"
            is-area
        />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ui-input
                v-model="schemeName"
                :label="$t('schemeNameLabel')"
                :placeholder="$t('schemeNameLabel')"
            />
            <ui-input
                v-model="uri"
                :rules="uriValidationRules"
                label="URI"
                placeholder="URI"
            />
        </div>
        <research-infrastructure-type-autocomplete-search
            v-model="selectedSuperType"
            :label="$t('superResearchInfrastructureTypeLabel')"
            :kind="kind?.value"
            :excluded-type-id="presetType?.id"
            :readonly="!kind"
            allow-manual-clearing
        />
        <p class="text-sm text-slate-500">
            {{ $t("requiredFieldsMessage") }}
        </p>
    </v-form>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UiInput from '@/components/ui/input/Input.vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { useLanguageTags } from '@/composables/useLanguageTags';
import type { ResearchInfrastructureKind, ResearchInfrastructureTypeRequest, ResearchInfrastructureTypeResponse } from '@/models/ResearchInfrastructureModel';
import { getResearchInfrastructureKindsForGivenLocale, getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import ResearchInfrastructureTypeAutocompleteSearch from './ResearchInfrastructureTypeAutocompleteSearch.vue';

const props = defineProps<{
    presetType?: ResearchInfrastructureTypeResponse;
}>();

const emit = defineEmits<{
    create: [type: ResearchInfrastructureTypeRequest];
}>();

const isFormValid = ref(false);

const { languageTags } = useLanguageTags();
const { requiredFieldRules, requiredStringSelectionRules, uriValidationRules } = useValidationUtils();

const kinds = computed(() => getResearchInfrastructureKindsForGivenLocale());

const nameRef = ref<InstanceType<typeof MultilingualTextInput>>();
const descriptionRef = ref<InstanceType<typeof MultilingualTextInput>>();

const code = ref(props.presetType?.code ?? "");
const name = ref<any[]>([]);
const description = ref<any[]>([]);
const schemeName = ref(props.presetType?.schemeName ?? "");
const uri = ref(props.presetType?.uri ?? "");
const kind = ref<{ title: string, value: ResearchInfrastructureKind } | undefined>(
    props.presetType ? {
        title: getResearchInfrastructureKindTitleFromValueAutoLocale(props.presetType.kind) as string,
        value: props.presetType.kind
    } : undefined
);

const searchPlaceholder = {title: "", value: -1};
const selectedSuperType = ref<{ title: string, value: number }>(searchPlaceholder);

onMounted(() => {
    if (props.presetType?.superResearchInfrastructureTypeId) {
        selectedSuperType.value = {
            title: returnCurrentLocaleContent(props.presetType.superResearchInfrastructureTypeName) as string,
            value: props.presetType.superResearchInfrastructureTypeId
        };
    }
});

// A parent must be of the same kind, so changing the kind invalidates the chosen parent.
watch(() => kind.value?.value, (newKind, oldKind) => {
    if (oldKind !== undefined && newKind !== oldKind) {
        selectedSuperType.value = {...searchPlaceholder};
    }
});

const submit = () => {
    emit("create", {
        code: code.value,
        name: name.value,
        description: description.value,
        schemeName: schemeName.value,
        uri: uri.value,
        kind: kind.value?.value as ResearchInfrastructureKind,
        superResearchInfrastructureTypeId: selectedSuperType.value.value > 0 ? selectedSuperType.value.value : undefined
    });
};

defineExpose({ isFormValid, submit });
</script>
