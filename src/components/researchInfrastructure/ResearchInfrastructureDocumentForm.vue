<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <publication-autocomplete-search
            v-model="document"
            required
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
        <multilingual-text-input
            v-model="relationDescription"
            is-area
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(presetDocument?.relationDescription, languageTags)"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import PublicationAutocompleteSearch from '@/components/publication/PublicationAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureDocumentTypesForGivenLocale } from '@/i18n/researchInfrastructureDocumentType';
import type {
    ResearchInfrastructureDocumentRequest,
    ResearchInfrastructureDocumentResponse,
    ResearchInfrastructureDocumentType
} from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    presetDocument?: ResearchInfrastructureDocumentResponse;
}>();

const emit = defineEmits<{
    (e: "create", payload: ResearchInfrastructureDocumentRequest): void;
    (e: "update", payload: ResearchInfrastructureDocumentRequest): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const isFormValid = ref(false);

const document = ref<{ title: string, value: number } | undefined>(props.presetDocument && {
    title: (i18n.locale.value.startsWith("sr") ? props.presetDocument.documentTitleSr : props.presetDocument.documentTitleOther) ?? "",
    value: props.presetDocument.documentId
});
const relationType = ref<ResearchInfrastructureDocumentType | undefined>(props.presetDocument?.relationType);
const relationDescription = ref<any>([]);

const relationTypes = computed(() => getResearchInfrastructureDocumentTypesForGivenLocale());

const submit = () => {
    const researchInfrastructureDocument: ResearchInfrastructureDocumentRequest = {
        documentId: document.value?.value as number,
        relationType: relationType.value as ResearchInfrastructureDocumentType,
        relationDescription: relationDescription.value
    };

    if (props.presetDocument) {
        emit("update", researchInfrastructureDocument);
    } else {
        emit("create", researchInfrastructureDocument);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
