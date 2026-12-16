<template>
    <landing-section-card
        class="[&>header]:flex-wrap [&>header>h3]:min-w-24"
        :title="$t('relatedResearchInfrastructureLabel')"
        :count="relations.length"
        icon="mdi-link-variant"
        icon-class="bg-teal-50 text-teal-600"
    >
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureRelationForm"
                :form-props="{ researchInfrastructureId, kind }"
                entity-name="ResearchInfrastructureRelation"
                @create="addRelation"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-plus" aria-hidden="true" />
                        {{ $t("addResearchInfrastructureRelationLabel") }}
                    </ui-button>
                </template>
            </generic-crud-modal>
        </template>

        <p v-if="relations.length === 0" class="px-4 py-5 text-sm text-slate-500">
            {{ $t("notYetSetMessage") }}
        </p>
        <div v-else class="divide-y divide-slate-100">
            <div v-for="relation in relations" :key="relation.id" class="px-4 py-4">
                <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0 flex-1 break-words">
                        <h4 class="text-sm font-semibold text-slate-800">
                            {{ returnCurrentLocaleContent(name) }}
                            <span class="mx-1 font-normal text-slate-500">{{ relationTypeInSentence(relation) }}</span>
                            <localized-link :to="'research-infrastructure/' + relation.relatedResearchInfrastructureId">
                                {{ returnCurrentLocaleContent(relation.relatedResearchInfrastructureName) }}
                            </localized-link>
                        </h4>
                        <p v-if="relation.dateFrom?.year || relation.dateTo?.year" class="mt-1 text-xs text-slate-500">
                            {{ formatInterval(relation.dateFrom, relation.dateTo) }}
                        </p>
                    </div>
                    <generic-crud-modal
                        v-if="canEdit && !relation.incoming"
                        :form-component="ResearchInfrastructureRelationForm"
                        :form-props="{ researchInfrastructureId, kind, presetRelation: relation }"
                        entity-name="ResearchInfrastructureRelation"
                        is-update
                        @update="updateRelation(relation.id, $event)"
                    >
                        <template #activator="{ props: activatorProps }">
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
                                        v-bind="activatorProps"
                                        prepend-icon="mdi-pencil-outline"
                                        :title="$t('editActionLabel')" />
                                    <v-list-item
                                        prepend-icon="mdi-delete-outline"
                                        :title="$t('deleteLabel')"
                                        class="text-red-600"
                                        @click="askForDeletion(relation)" />
                                </v-list>
                            </v-menu>
                        </template>
                    </generic-crud-modal>
                </div>
                <p v-if="returnCurrentLocaleContent(relation.relationDescription)" class="mt-2 break-words text-sm text-slate-600">
                    {{ returnCurrentLocaleContent(relation.relationDescription) }}
                </p>
                <attachment-list
                    v-if="isDigitalRepositoryEnabled"
                    class="mt-3" is-proof
                    :attachments="relation.proofs"
                    :can-edit="canEdit && !relation.incoming"
                    @create="addProof(relation, $event)"
                    @update="updateProof(relation, $event)"
                    @delete="deleteProof(relation, $event)" />
            </div>
        </div>

        <persistent-question-dialog
            v-model="deletionDialog"
            :title="$t('areYouSureLabel')"
            :message="$t('confirmDeletionMessage')"
            @continue="deleteRelation"
        />
        <toast v-model="snackbar" :message="snackbarMessage" />
    </landing-section-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import LandingSectionCard from '@/components/landing/LandingSectionCard.vue';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import Toast from '@/components/core/Toast.vue';
import AttachmentList from '@/components/core/AttachmentList.vue';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import ResearchInfrastructureRelationForm from './ResearchInfrastructureRelationForm.vue';
import { UiButton } from '@/components/ui/button';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useFlexibleInterval } from '@/composables/useFlexibleInterval';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation';
import { useUploadStore } from '@/stores/uploadStore';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureRelationTypeTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureRelationType';
import type { ResearchInfrastructureKind, ResearchInfrastructureRelationRequest, ResearchInfrastructureRelationResponse } from '@/models/ResearchInfrastructureModel';
import type { MultilingualContent } from '@/models/Common';
import type { DocumentFile } from '@/models/DocumentFileModel';

const props = defineProps<{
    researchInfrastructureId: number;
    name: MultilingualContent[];
    kind: ResearchInfrastructureKind;
    canEdit: boolean;
}>();

const i18n = useI18n();
const { formatInterval } = useFlexibleInterval();
const { isDigitalRepositoryEnabled } = useCrisContextInformation();
const uploadStore = useUploadStore();

const relations = ref<ResearchInfrastructureRelationResponse[]>([]);
const relationToDelete = ref<ResearchInfrastructureRelationResponse>();
const deletionDialog = ref(false);

const snackbar = ref(false);
const snackbarMessage = ref("");

onMounted(() => {
    fetchRelations();
});

const fetchRelations = () => {
    ResearchInfrastructureService.readRelations(props.researchInfrastructureId).then(response => {
        relations.value = response.data;
    });
};

const relationTypeInSentence = (relation: ResearchInfrastructureRelationResponse) =>
    getResearchInfrastructureRelationTypeTitleFromValueAutoLocale(relation.relationType, relation.incoming)?.toLowerCase();

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addRelation = (relation: ResearchInfrastructureRelationRequest) => {
    ResearchInfrastructureService.addRelation(props.researchInfrastructureId, relation).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchRelations();
    }).catch(showError);
};

const updateRelation = (relationId: number, relation: ResearchInfrastructureRelationRequest) => {
    ResearchInfrastructureService.updateRelation(props.researchInfrastructureId, relationId, relation).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchRelations();
    }).catch(showError);
};

const askForDeletion = (relation: ResearchInfrastructureRelationResponse) => {
    relationToDelete.value = relation;
    deletionDialog.value = true;
};

const deleteRelation = () => {
    ResearchInfrastructureService.deleteRelation(
        props.researchInfrastructureId, relationToDelete.value?.id as number
    ).then(() => {
        showMessage(i18n.t("deleteSuccessNotification", {
            name: returnCurrentLocaleContent(relationToDelete.value?.relatedResearchInfrastructureName)
        }));
        fetchRelations();
    }).catch(showError);
};

const addProof = (relation: ResearchInfrastructureRelationResponse, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(proof.file.name);

    ResearchInfrastructureService.addRelationProof(props.researchInfrastructureId, relation.id, proof).then(response => {
        relation.proofs.push(response.data);
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const updateProof = (relation: ResearchInfrastructureRelationResponse, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    const hasNewFile = (proof.file?.size ?? 0) > 0;
    if (hasNewFile) {
        uploadStore.uploadProgressRef?.startUpload(proof.file.name);
    }

    ResearchInfrastructureService.updateRelationProof(props.researchInfrastructureId, relation.id, proof).then(response => {
        relation.proofs = relation.proofs.map(existing => existing.id === proof.id ? response.data : existing);
        if (hasNewFile) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteProof = (relation: ResearchInfrastructureRelationResponse, proofId: number) => {
    ResearchInfrastructureService.deleteRelationProof(props.researchInfrastructureId, relation.id, proofId).then(() => {
        relation.proofs = relation.proofs.filter(proof => proof.id !== proofId);
    }).catch(showError);
};
</script>
