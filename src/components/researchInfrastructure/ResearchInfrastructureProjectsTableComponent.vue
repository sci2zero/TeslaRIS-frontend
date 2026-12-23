<template>
    <landing-section-card
        :title="$t('projectsLabel')"
        :count="links.length"
        icon="mdi-folder-outline"
        icon-class="bg-amber-50 text-amber-600"
        padded>
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureProjectForm"
                :form-props="{ researchInfrastructureId }"
                entity-name="ProjectResearchInfrastructure"
                @create="addLink"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-folder-plus-outline" aria-hidden="true" />
                        {{ $t("createNewProjectResearchInfrastructureLabel") }}
                    </ui-button>
                </template>
            </generic-crud-modal>
        </template>
        <responsive-data-table
            v-model="selectedLinks"
            :headers="headers"
            :show-select="canEdit"
            container-class="bg-white"
            item-key="id"
            :items="pagedItems"
            :items-length="links.length"
            :page="tableOptions.page"
            :items-per-page="tableOptions.itemsPerPage"
            :sort-by="tableOptions.sortBy"
            @update:options="updateTableOptions">
            <template v-if="canEdit" #selection-menu>
                <v-list-item v-if="selectedLinks.length === 1" class="action-menu-item" @click="startUpdate">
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
                <entity-list-card :to="projectLink(item)" @preview="openGlance(item)">
                    <div class="flex items-start gap-3">
                        <v-checkbox
                            v-if="canEdit"
                            v-model="selectedLinks"
                            :value="item"
                            :aria-label="projectTitle(item)"
                            density="compact"
                            hide-details />
                        <entity-row-identity
                            :title="projectTitle(item)"
                            :to="projectLink(item)"
                            icon="mdi-folder-outline">
                            <v-chip class="mt-1" size="small" color="primary" variant="flat">
                                {{ getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) }}
                            </v-chip>
                            <p class="mt-1 text-sm text-slate-600">
                                {{ linkPeriod(item) }}
                            </p>
                            <p v-if="item.providedById" class="mt-1 text-sm text-slate-600" @click.stop>
                                {{ $t("providedByLabel") }}:
                                <localized-link class="text-primary" :to="'organisation-units/' + item.providedById">
                                    {{ providedByTitle(item) }}
                                </localized-link>
                            </p>
                            <div v-if="item.fundingParts?.length" class="mt-1 flex flex-col gap-1 text-sm" @click.stop>
                                <div v-for="fundingPart in item.fundingParts" :key="fundingPart.id" class="flex items-center gap-2">
                                    <v-icon size="16" class="shrink-0 text-slate-500">
                                        mdi-cash-multiple
                                    </v-icon>
                                    <localized-link class="text-primary" :to="'funding/' + fundingPart.fundingId">
                                        {{ fundingPartAmount(fundingPart) }}
                                    </localized-link>
                                    <span class="text-slate-600">{{ returnCurrentLocaleContent(fundingPart.description) }}</span>
                                </div>
                            </div>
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
                            v-model="selectedLinks"
                            :value="item"
                            class="table-checkbox"
                            hide-details
                        />
                    </td>
                    <td>
                        <entity-row-identity
                            :title="projectTitle(item)"
                            :to="projectLink(item)"
                            icon="mdi-folder-outline"
                            class="py-2" />
                    </td>
                    <td>
                        <v-chip size="small" color="primary" variant="flat">
                            {{ getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) }}
                        </v-chip>
                    </td>
                    <td class="text-sm text-slate-600">
                        {{ linkPeriod(item) }}
                    </td>
                    <td class="text-sm text-slate-600">
                        <localized-link v-if="item.providedById" class="text-primary" :to="'organisation-units/' + item.providedById">
                            {{ providedByTitle(item) }}
                        </localized-link>
                        <template v-else>
                            {{ displayTextOrPlaceholder("") }}
                        </template>
                    </td>
                    <td class="py-2 text-sm">
                        <div v-if="item.fundingParts?.length" class="flex flex-col gap-1">
                            <div v-for="fundingPart in item.fundingParts" :key="fundingPart.id" class="flex items-center gap-2">
                                <v-icon size="16" class="shrink-0 text-slate-500">
                                    mdi-cash-multiple
                                </v-icon>
                                <localized-link class="shrink-0 text-primary" :to="'funding/' + fundingPart.fundingId">
                                    {{ fundingPartAmount(fundingPart) }}
                                </localized-link>
                                <span class="min-w-0 text-slate-600">{{ returnCurrentLocaleContent(fundingPart.description) }}</span>
                            </div>
                        </div>
                        <span v-else class="text-slate-600">{{ displayTextOrPlaceholder("") }}</span>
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
        v-if="editedLink"
        :key="editedLink.id"
        ref="updateModalRef"
        hide-activator
        :form-component="ResearchInfrastructureProjectForm"
        :form-props="{ presetLink: editedLink, researchInfrastructureId }"
        entity-name="ProjectResearchInfrastructure"
        is-update
        @update="updateLink(editedLink.id!, $event)"
    />

    <scrollable-dialog v-model="proofsDialog" :max-width="600">
        <template #header>
            <div class="flex items-start gap-3 px-5 pt-5 pb-4">
                <div class="min-w-0 flex-1">
                    <h2 class="text-xl font-bold leading-tight text-slate-800 sm:text-2xl">
                        {{ $t("proofsLabel") }}
                    </h2>
                    <p v-if="proofsLink" class="mt-1 text-sm text-slate-500 break-words">
                        {{ projectTitle(proofsLink) }}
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

        <div v-if="proofsLink" class="p-5">
            <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <attachment-list
                    is-proof
                    embedded
                    :attachments="proofsLink.proofs ?? []"
                    :can-edit="canEdit"
                    @update="updateProof(proofsLink, $event)"
                    @delete="deleteProof(proofsLink, $event)" />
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
        @create="addProof(proofsLink!, $event)" />

    <project-relation-glance
        v-if="glancedLink"
        v-model="glanceOpen"
        :title="projectTitle(glancedLink)"
        :to="projectLink(glancedLink)"
        :fields="glanceFields(glancedLink)"
        icon="mdi-folder-outline" />

    <persistent-question-dialog
        v-model="deletionDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedLinks.map(item => projectTitle(item))"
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
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import ResearchInfrastructureProjectForm from './ResearchInfrastructureProjectForm.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useLocalTable } from '@/composables/useLocalTable';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation';
import { useFlexibleInterval } from '@/composables/useFlexibleInterval';
import { useUploadStore } from '@/stores/uploadStore';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getProjectResearchInfrastructureTypeTitleFromValueAutoLocale } from '@/i18n/projectResearchInfrastructureType';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import { formatAmount } from '@/utils/MonetaryUtil';
import type { ProjectResearchInfrastructure } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';
import type { FundingPart } from '@/models/FundingModel';
import type { DocumentFile } from '@/models/DocumentFileModel';

const props = defineProps<{
    researchInfrastructureId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();
const { isDigitalRepositoryEnabled } = useCrisContextInformation();
const { formatInterval } = useFlexibleInterval();
const uploadStore = useUploadStore();

const links = ref<ProjectResearchInfrastructure[]>([]);
const selectedLinks = ref<ProjectResearchInfrastructure[]>([]);
const editedLink = ref<ProjectResearchInfrastructure>();
const updateModalRef = ref<{ dialog: boolean } | null>(null);
const deletionDialog = ref(false);

const proofsDialog = ref(false);
const proofsLink = ref<ProjectResearchInfrastructure>();
const proofCreationModalRef = ref<InstanceType<typeof DocumentFileSubmissionModal>>();

const glanceOpen = ref(false);
const glancedLink = ref<ProjectResearchInfrastructure>();

const snackbar = ref(false);
const snackbarMessage = ref("");

const projectTitle = (item: ProjectResearchInfrastructure) =>
    displayTextOrPlaceholder(returnCurrentLocaleContent(item.projectName) ?? "");

const projectLink = (item: ProjectResearchInfrastructure) => "/project/" + item.projectId;

const providedByTitle = (item: ProjectResearchInfrastructure) =>
    displayTextOrPlaceholder(returnCurrentLocaleContent(item.providedByName) ?? "");

const fundingPartAmount = (fundingPart: FundingPart) =>
    `${formatAmount(fundingPart.amount?.amount, i18n.locale.value)} ${fundingPart.amount?.currencyCode ?? ""}`;

const linkPeriod = (item: ProjectResearchInfrastructure) => {
    if (!item.dateFrom?.year && !item.dateTo?.year) {
        return displayTextOrPlaceholder("");
    }

    return formatInterval(item.dateFrom, item.dateTo);
};

const sortableDate = (date?: FlexibleDate) =>
    date?.year ? [date.year, date.month ?? 0, date.day ?? 0].map(part => String(part).padStart(2, "0")).join("-") : "";

const { tableOptions, pagedItems, updateTableOptions } = useLocalTable(
    links, i18n.locale,
    (item, key) => {
        switch (key) {
            case "relationType":
                return getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType);
            case "dateFrom":
                return sortableDate(item.dateFrom);
            default:
                return projectTitle(item);
        }
    }
);

const headers = computed(() => [
    { title: i18n.t("projectLabel"), align: "start", sortable: true, key: "project" },
    { title: i18n.t("relationTypeLabel"), align: "start", sortable: true, key: "relationType" },
    { title: i18n.t("contributionPeriodLabel"), align: "start", sortable: true, key: "dateFrom" },
    { title: i18n.t("providedByLabel"), align: "start", sortable: false, key: "providedBy" },
    { title: i18n.t("fundingPartsLabel"), align: "start", sortable: false, key: "fundingParts" },
    ...(isDigitalRepositoryEnabled.value ? [{ title: "", align: "end", sortable: false, key: "actions" }] : [])
]);

const openGlance = (item: ProjectResearchInfrastructure) => {
    glancedLink.value = item;
    glanceOpen.value = true;
};

const glanceFields = (item: ProjectResearchInfrastructure) => [
    { label: i18n.t("projectLabel"), value: projectTitle(item) },
    { label: i18n.t("relationTypeLabel"), value: getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) },
    { label: i18n.t("contributionPeriodLabel"), value: linkPeriod(item) },
    { label: i18n.t("descriptionLabel"), value: returnCurrentLocaleContent(item.relationDescription) }
];

onMounted(() => {
    fetchLinks();
});

const fetchLinks = () => {
    ResearchInfrastructureService.readProjectLinks(props.researchInfrastructureId).then(response => {
        links.value = response.data;
        selectedLinks.value = [];
    });
};

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addLink = (link: ProjectResearchInfrastructure) => {
    ResearchInfrastructureService.addProjectLink(props.researchInfrastructureId, link).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchLinks();
    }).catch(showError);
};

const startUpdate = async () => {
    editedLink.value = undefined;
    await nextTick();
    editedLink.value = selectedLinks.value[0];
    await nextTick();
    updateModalRef.value!.dialog = true;
};

const updateLink = (linkId: number, link: ProjectResearchInfrastructure) => {
    ResearchInfrastructureService.updateProjectLink(
        props.researchInfrastructureId, linkId, link
    ).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchLinks();
    }).catch(showError);
};

const removeSelected = () => {
    Promise.all(selectedLinks.value.map(item =>
        ResearchInfrastructureService.deleteProjectLink(props.researchInfrastructureId, item.id!)
    )).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
    }).catch(showError).finally(fetchLinks);
};

const proofsTitle = (item: ProjectResearchInfrastructure) => `${i18n.t("proofsLabel")} (${item.proofs?.length ?? 0})`;

const openProofs = (item: ProjectResearchInfrastructure) => {
    proofsLink.value = item;
    proofsDialog.value = true;
};

const startProofCreation = (item: ProjectResearchInfrastructure) => {
    proofsLink.value = item;
    proofCreationModalRef.value?.openDialog();
};

const addProof = (link: ProjectResearchInfrastructure, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(proof.file.name);

    ResearchInfrastructureService.addProjectLinkProof(props.researchInfrastructureId, link.id!, proof).then(response => {
        link.proofs = [...(link.proofs ?? []), response.data];
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const updateProof = (link: ProjectResearchInfrastructure, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    const hasNewFile = (proof.file?.size ?? 0) > 0;
    if (hasNewFile) {
        uploadStore.uploadProgressRef?.startUpload(proof.file.name);
    }

    ResearchInfrastructureService.updateProjectLinkProof(props.researchInfrastructureId, link.id!, proof).then(response => {
        link.proofs = (link.proofs ?? []).map(existing => existing.id === proof.id ? response.data : existing);
        if (hasNewFile) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteProof = (link: ProjectResearchInfrastructure, proofId: number) => {
    ResearchInfrastructureService.deleteProjectLinkProof(props.researchInfrastructureId, link.id!, proofId).then(() => {
        link.proofs = (link.proofs ?? []).filter(proof => proof.id !== proofId);
    }).catch(showError);
};
</script>
