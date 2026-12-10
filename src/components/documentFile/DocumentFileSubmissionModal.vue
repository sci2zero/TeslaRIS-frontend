<template>
    <div :class="{ 'contents': hideActivator || $slots.activator }">
        <scrollable-dialog v-model="dialog" persistent :max-width="600">
            <template v-if="!hideActivator" #activator="scope">
                <slot name="activator" v-bind="scope">
                    <div v-if="!edit" class="edit-pen">
                        <v-btn
                            icon variant="outlined"
                            color="primary" v-bind="scope.props" class="bottom-spacer ml-2!"
                            :disabled="readOnly" size="medium">
                            <v-icon size="x-large" icon="mdi-upload" />
                        </v-btn>
                    </div>
                    <v-btn
                        v-else icon variant="outlined"
                        color="primary" v-bind="scope.props" class="inline-edit-btn"
                        :disabled="readOnly" size="medium">
                        <v-icon size="x-large" icon="mdi-pen" />
                    </v-btn>
                </slot>
            </template>
            <template #header>
                <div class="flex items-center gap-3 px-5 pt-5 pb-4">
                    <h2 class="min-w-0 flex-1 text-xl font-bold leading-tight text-slate-800 sm:text-2xl">
                        {{ title }}
                    </h2>
                    <ui-button
                        variant="ghost"
                        size="icon-sm"
                        class="shrink-0"
                        :aria-label="$t('closeLabel')"
                        @click="dialog = false"
                    >
                        <span class="mdi mdi-close text-lg" aria-hidden="true" />
                    </ui-button>
                </div>
            </template>

            <div class="px-5 pt-2">
                <document-file-submission-form
                    ref="submissionFormRef"
                    :edit="edit"
                    :preset-document-file="presetDocumentFile"
                    :is-proof="isProof"
                    :always-open-access="alwaysOpenAccess"
                    :allow-licence-selection="allowLicenceSelection"
                    :disable-resource-type-selection="disableResourceTypeSelection"
                    :allowed-resource-types="allowedResourceTypes"
                    :can-be-archived="canBeArchived"
                    @create="emitCreateToParent"
                    @update="emitUpdateToParent"
                />
            </div>

            <template #footer>
                <div class="flex justify-end gap-2 px-5 py-4">
                    <v-btn color="blue darken-1" @click="dialog = false">
                        {{ $t("closeLabel") }}
                    </v-btn>
                    <v-btn color="blue darken-1" :disabled="!submissionFormRef?.isFormValid" @click="submissionFormRef?.addDocumentFile()">
                        {{ $t("saveLabel") }}
                    </v-btn>
                </div>
            </template>
        </scrollable-dialog>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { UiButton } from "@/components/ui/button";
import ScrollableDialog from "@/components/core/ScrollableDialog.vue";
import DocumentFileSubmissionForm from "./DocumentFileSubmissionForm.vue";
import type { DocumentFile, DocumentFileResponse, ResourceType } from "@/models/DocumentFileModel";

const props = withDefaults(defineProps<{
    edit?: boolean;
    isProof?: boolean;
    readOnly?: boolean;
    presetDocumentFile?: DocumentFileResponse;
    allowLicenceSelection?: boolean;
    disableResourceTypeSelection?: boolean;
    alwaysOpenAccess?: boolean;
    canBeArchived?: boolean;
    hideActivator?: boolean;
    allowedResourceTypes?: ResourceType[];
}>(), {
    edit: false,
    isProof: false,
    readOnly: false,
    presetDocumentFile: undefined,
    allowLicenceSelection: false,
    disableResourceTypeSelection: false,
    alwaysOpenAccess: false,
    canBeArchived: false,
    hideActivator: false,
    allowedResourceTypes: undefined
});

const emit = defineEmits<{
    (e: "create", documentFile: DocumentFile): void;
    (e: "update", documentFile: DocumentFile): void;
}>();

const i18n = useI18n();

const dialog = ref(false);
const submissionFormRef = ref<InstanceType<typeof DocumentFileSubmissionForm>>();

const title = computed(() => {
    if (props.edit) {
        return i18n.t("updateLabel");
    }
    return props.isProof ? i18n.t("addProofLabel") : i18n.t("addDocumentFileLabel");
});

const emitCreateToParent = (documentFile: DocumentFile) => {
    emit("create", documentFile);
    dialog.value = false;
};

const emitUpdateToParent = (documentFile: DocumentFile) => {
    emit("update", documentFile);
    dialog.value = false;
};

const openDialog = () => {
    dialog.value = true;
};

defineExpose({ dialog, openDialog });
</script>

<style scoped>

.inline-edit-btn {
    margin-top: 13px;
}

</style>
