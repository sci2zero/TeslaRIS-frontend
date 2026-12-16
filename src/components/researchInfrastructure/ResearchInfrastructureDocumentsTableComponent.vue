<template>
    <landing-section-card
        :title="$t('documentsLabel')"
        :count="documents.length"
        icon="mdi-file-document-multiple-outline"
        icon-class="bg-indigo-50 text-indigo-600"
        padded>
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureDocumentForm"
                entity-name="ResearchInfrastructureDocument"
                @create="addDocument"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-file-plus" aria-hidden="true" />
                        {{ $t("addDocumentLabel") }}
                    </ui-button>
                </template>
            </generic-crud-modal>
        </template>
        <responsive-data-table
            v-model="selectedDocuments"
            :headers="headers"
            :show-select="canEdit"
            container-class="bg-white"
            item-key="id"
            :items="pagedItems"
            :items-length="documents.length"
            :page="tableOptions.page"
            :items-per-page="tableOptions.itemsPerPage"
            :sort-by="tableOptions.sortBy"
            @update:options="updateTableOptions">
            <template v-if="canEdit" #selection-menu>
                <v-list-item v-if="selectedDocuments.length === 1" class="action-menu-item" @click="startUpdate">
                    <template #prepend>
                        <v-icon size="18">
                            mdi-pencil-outline
                        </v-icon>
                    </template>
                    <v-list-item-title class="text-body-2">
                        {{ $t("updateLabel") }}
                    </v-list-item-title>
                </v-list-item>
                <v-list-item class="action-menu-item" @click="deletionDialog = true">
                    <template #prepend>
                        <v-icon color="error" size="18">
                            mdi-delete
                        </v-icon>
                    </template>
                    <v-list-item-title class="text-body-2">
                        {{ $t("removeLabel") }}
                    </v-list-item-title>
                </v-list-item>
            </template>
            <template #compact-item="{ item }">
                <entity-list-card :to="documentLink(item)" @preview="openGlance(item)">
                    <div class="flex items-start gap-3">
                        <v-checkbox
                            v-if="canEdit"
                            v-model="selectedDocuments"
                            :value="item"
                            :aria-label="documentTitle(item)"
                            density="compact"
                            hide-details />
                        <entity-row-identity
                            :title="documentTitle(item)"
                            :to="documentLink(item)"
                            icon="mdi-file-document-multiple-outline">
                            <v-chip class="mt-1" size="small" color="primary" variant="flat">
                                {{ getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale(item.relationType) }}
                            </v-chip>
                            <div v-if="isDigitalRepositoryEnabled" class="mt-1 flex flex-wrap gap-1">
                                <ui-button
                                    variant="ghost"
                                    size="sm"
                                    @click.stop="openProofs(item)"
                                >
                                    <span class="mdi mdi-paperclip" aria-hidden="true" />
                                    {{ proofsTitle(item) }}
                                </ui-button>
                                <ui-button
                                    v-if="canEdit"
                                    variant="ghost"
                                    size="sm"
                                    @click.stop="startProofCreation(item)"
                                >
                                    <span class="mdi mdi-plus" aria-hidden="true" />
                                    {{ $t("addProofLabel") }}
                                </ui-button>
                            </div>
                        </entity-row-identity>
                    </div>
                </entity-list-card>
            </template>
            <template #row="{ item }">
                <tr>
                    <td v-if="canEdit">
                        <v-checkbox
                            v-model="selectedDocuments"
                            :value="item"
                            class="table-checkbox"
                            hide-details
                        />
                    </td>
                    <td>
                        <entity-row-identity
                            :title="documentTitle(item)"
                            :to="documentLink(item)"
                            icon="mdi-file-document-multiple-outline"
                            class="py-2" />
                    </td>
                    <td>
                        <v-chip size="small" color="primary" variant="flat">
                            {{ getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale(item.relationType) }}
                        </v-chip>
                    </td>
                    <td class="text-sm text-slate-600">
                        {{ displayTextOrPlaceholder(returnCurrentLocaleContent(item.relationDescription)) }}
                    </td>
                    <td v-if="isDigitalRepositoryEnabled" class="text-right">
                        <v-menu location="bottom end">
                            <template #activator="{ props: menuProps }">
                                <ui-button
                                    v-bind="menuProps"
                                    variant="ghost"
                                    size="icon-sm"
                                    class="shrink-0"
                                    :aria-label="$t('moreActionsLabel')"
                                >
                                    <span class="mdi mdi-dots-horizontal text-lg" aria-hidden="true" />
                                </ui-button>
                            </template>
                            <v-list class="min-w-48 rounded-lg border border-slate-200 py-1" density="compact">
                                <v-list-item
                                    prepend-icon="mdi-paperclip"
                                    :title="proofsTitle(item)"
                                    @click="openProofs(item)" />
                                <v-list-item
                                    v-if="canEdit"
                                    prepend-icon="mdi-plus"
                                    :title="$t('addProofLabel')"
                                    @click="startProofCreation(item)" />
                            </v-list>
                        </v-menu>
                    </td>
                </tr>
            </template>
        </responsive-data-table>
    </landing-section-card>

    <generic-crud-modal
        v-if="editedDocument"
        :key="editedDocument.id"
        ref="updateModalRef"
        hide-activator
        :form-component="ResearchInfrastructureDocumentForm"
        :form-props="{ presetDocument: editedDocument }"
        entity-name="ResearchInfrastructureDocument"
        is-update
        @update="updateDocument(editedDocument.id, $event)"
    />

    <scrollable-dialog v-model="proofsDialog" :max-width="600">
        <template #header>
            <div class="flex items-start gap-3 px-5 pt-5 pb-4">
                <div class="min-w-0 flex-1">
                    <h2 class="text-xl font-bold leading-tight text-slate-800 sm:text-2xl">
                        {{ $t("proofsLabel") }}
                    </h2>
                    <p v-if="proofsDocument" class="mt-1 text-sm text-slate-500 break-words">
                        {{ documentTitle(proofsDocument) }}
                    </p>
                </div>
                <ui-button
                    variant="ghost"
                    size="icon-sm"
                    class="shrink-0"
                    :aria-label="$t('closeLabel')"
                    @click="proofsDialog = false"
                >
                    <span class="mdi mdi-close text-lg" aria-hidden="true" />
                </ui-button>
            </div>
        </template>

        <div v-if="proofsDocument" class="p-5">
            <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <attachment-list
                    is-proof
                    embedded
                    :attachments="proofsDocument.proofs"
                    :can-edit="canEdit"
                    @update="updateProof(proofsDocument, $event)"
                    @delete="deleteProof(proofsDocument, $event)" />
            </div>
        </div>

        <template #footer>
            <div class="flex justify-end px-5 py-4">
                <ui-button variant="outline" @click="proofsDialog = false">
                    {{ $t("closeLabel") }}
                </ui-button>
            </div>
        </template>
    </scrollable-dialog>

    <document-file-submission-modal
        ref="proofCreationModalRef"
        hide-activator
        is-proof
        @create="addProof(proofsDocument!, $event)" />

    <project-relation-glance
        v-if="glancedDocument"
        v-model="glanceOpen"
        :title="documentTitle(glancedDocument)"
        :to="documentLink(glancedDocument)"
        :fields="glanceFields(glancedDocument)"
        icon="mdi-file-document-multiple-outline" />

    <persistent-question-dialog
        v-model="deletionDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedDocuments.map(item => documentTitle(item))"
        @continue="removeSelected" />

    <toast v-model="snackbar" :message="snackbarMessage" />
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import LandingSectionCard from '@/components/landing/LandingSectionCard.vue';
import ResponsiveDataTable from '@/components/core/ResponsiveDataTable.vue';
import EntityRowIdentity from '@/components/core/EntityRowIdentity.vue';
import EntityListCard from '@/components/core/EntityListCard.vue';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import Toast from '@/components/core/Toast.vue';
import ScrollableDialog from '@/components/core/ScrollableDialog.vue';
import { UiButton } from '@/components/ui/button';
import AttachmentList from '@/components/core/AttachmentList.vue';
import DocumentFileSubmissionModal from '@/components/documentFile/DocumentFileSubmissionModal.vue';
import ProjectRelationGlance from '@/components/project/ProjectRelationGlance.vue';
import ResearchInfrastructureDocumentForm from './ResearchInfrastructureDocumentForm.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useLocalTable } from '@/composables/useLocalTable';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation';
import { useUploadStore } from '@/stores/uploadStore';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureDocumentType';
import { getDocumentLandingPageBasePath } from '@/utils/PathResolutionUtil';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import type { ResearchInfrastructureDocumentRequest, ResearchInfrastructureDocumentResponse } from '@/models/ResearchInfrastructureModel';
import type { DocumentFile } from '@/models/DocumentFileModel';

const props = defineProps<{
    researchInfrastructureId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();
const { isDigitalRepositoryEnabled } = useCrisContextInformation();
const uploadStore = useUploadStore();

const documents = ref<ResearchInfrastructureDocumentResponse[]>([]);
const selectedDocuments = ref<ResearchInfrastructureDocumentResponse[]>([]);
const editedDocument = ref<ResearchInfrastructureDocumentResponse>();
const updateModalRef = ref<{ dialog: boolean } | null>(null);
const deletionDialog = ref(false);

const proofsDialog = ref(false);
const proofsDocument = ref<ResearchInfrastructureDocumentResponse>();
const proofCreationModalRef = ref<InstanceType<typeof DocumentFileSubmissionModal>>();

const glanceOpen = ref(false);
const glancedDocument = ref<ResearchInfrastructureDocumentResponse>();

const snackbar = ref(false);
const snackbarMessage = ref("");

const documentTitle = (item: ResearchInfrastructureDocumentResponse) =>
    displayTextOrPlaceholder(i18n.locale.value.startsWith("sr") ? item.documentTitleSr : item.documentTitleOther);

const documentLink = (item: ResearchInfrastructureDocumentResponse) => {
    const basePath = item.documentType ? getDocumentLandingPageBasePath(item.documentType) : "";
    return basePath ? basePath + item.documentId : undefined;
};

const { tableOptions, pagedItems, updateTableOptions } = useLocalTable(
    documents, i18n.locale,
    (item, key) => key === "relationType" ?
        getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale(item.relationType) : documentTitle(item)
);

const headers = computed(() => [
    { title: i18n.t("documentLabel"), align: "start", sortable: true, key: "document" },
    { title: i18n.t("relationTypeLabel"), align: "start", sortable: true, key: "relationType" },
    { title: i18n.t("descriptionLabel"), align: "start", sortable: false, key: "relationDescription" },
    ...(isDigitalRepositoryEnabled.value ? [{ title: "", align: "end", sortable: false, key: "actions" }] : [])
]);

const openGlance = (item: ResearchInfrastructureDocumentResponse) => {
    glancedDocument.value = item;
    glanceOpen.value = true;
};

const glanceFields = (item: ResearchInfrastructureDocumentResponse) => [
    { label: i18n.t("documentLabel"), value: documentTitle(item) },
    { label: i18n.t("relationTypeLabel"), value: getResearchInfrastructureDocumentTypeTitleFromValueAutoLocale(item.relationType) },
    { label: i18n.t("descriptionLabel"), value: returnCurrentLocaleContent(item.relationDescription) }
];

onMounted(() => {
    fetchDocuments();
});

const fetchDocuments = () => {
    ResearchInfrastructureService.readDocuments(props.researchInfrastructureId).then(response => {
        documents.value = response.data;
        selectedDocuments.value = [];
    });
};

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addDocument = (document: ResearchInfrastructureDocumentRequest) => {
    ResearchInfrastructureService.addDocument(props.researchInfrastructureId, document).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchDocuments();
    }).catch(showError);
};

const startUpdate = async () => {
    // Unmounts the previous form, so the new one starts from the current values.
    editedDocument.value = undefined;
    await nextTick();
    editedDocument.value = selectedDocuments.value[0];
    await nextTick();
    updateModalRef.value!.dialog = true;
};

const updateDocument = (researchInfrastructureDocumentId: number, document: ResearchInfrastructureDocumentRequest) => {
    ResearchInfrastructureService.updateDocument(
        props.researchInfrastructureId, researchInfrastructureDocumentId, document
    ).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchDocuments();
    }).catch(showError);
};

const removeSelected = () => {
    Promise.all(selectedDocuments.value.map(item =>
        ResearchInfrastructureService.deleteDocument(props.researchInfrastructureId, item.id)
    )).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
    }).catch(showError).finally(fetchDocuments);
};

const proofsTitle = (item: ResearchInfrastructureDocumentResponse) => `${i18n.t("proofsLabel")} (${item.proofs.length})`;

const openProofs = (item: ResearchInfrastructureDocumentResponse) => {
    proofsDocument.value = item;
    proofsDialog.value = true;
};

const startProofCreation = (item: ResearchInfrastructureDocumentResponse) => {
    proofsDocument.value = item;
    proofCreationModalRef.value?.openDialog();
};

const addProof = (document: ResearchInfrastructureDocumentResponse, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(proof.file.name);

    ResearchInfrastructureService.addDocumentProof(props.researchInfrastructureId, document.id, proof).then(response => {
        document.proofs.push(response.data);
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const updateProof = (document: ResearchInfrastructureDocumentResponse, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    const hasNewFile = (proof.file?.size ?? 0) > 0;
    if (hasNewFile) {
        uploadStore.uploadProgressRef?.startUpload(proof.file.name);
    }

    ResearchInfrastructureService.updateDocumentProof(props.researchInfrastructureId, document.id, proof).then(response => {
        document.proofs = document.proofs.map(existing => existing.id === proof.id ? response.data : existing);
        if (hasNewFile) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteProof = (document: ResearchInfrastructureDocumentResponse, proofId: number) => {
    ResearchInfrastructureService.deleteDocumentProof(props.researchInfrastructureId, document.id, proofId).then(() => {
        document.proofs = document.proofs.filter(proof => proof.id !== proofId);
    }).catch(showError);
};
</script>
