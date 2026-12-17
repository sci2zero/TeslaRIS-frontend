<template>
    <landing-section-card
        :title="$t('organisationUnitsLabel')"
        :count="contributions.length"
        icon="mdi-domain"
        icon-class="bg-indigo-50 text-indigo-600"
        padded>
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="OrganisationUnitResearchInfrastructureContributionForm"
                :form-props="{ nextOrderNumber: nextOrderNumber() }"
                entity-name="OrganisationUnitResearchInfrastructureContribution"
                @create="addContribution"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-domain-plus" aria-hidden="true" />
                        {{ $t("createNewOrganisationUnitResearchInfrastructureContributionLabel") }}
                    </ui-button>
                </template>
            </generic-crud-modal>
        </template>
        <responsive-data-table
            v-model="selectedContributions"
            :headers="headers"
            :show-select="canEdit"
            container-class="bg-white"
            item-key="id"
            :items="pagedItems"
            :items-length="contributions.length"
            :page="tableOptions.page"
            :items-per-page="tableOptions.itemsPerPage"
            :sort-by="tableOptions.sortBy"
            @update:options="updateTableOptions">
            <template v-if="canEdit" #selection-menu>
                <v-list-item v-if="selectedContributions.length === 1" class="action-menu-item" @click="startUpdate">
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
                <entity-list-card :to="organisationLink(item)" @preview="openGlance(item)">
                    <div class="flex items-start gap-3">
                        <v-checkbox
                            v-if="canEdit"
                            v-model="selectedContributions"
                            :value="item"
                            :aria-label="organisationTitle(item)"
                            density="compact"
                            hide-details />
                        <entity-row-identity
                            :title="organisationTitle(item)"
                            :to="organisationLink(item)"
                            icon="mdi-domain">
                            <v-chip class="mt-1" size="small" color="primary" variant="flat">
                                {{ getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) }}
                            </v-chip>
                            <p class="mt-1 text-sm text-slate-600">
                                {{ contributionPeriod(item) }}
                            </p>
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
                            v-model="selectedContributions"
                            :value="item"
                            class="table-checkbox"
                            hide-details
                        />
                    </td>
                    <td>
                        <entity-row-identity
                            :title="organisationTitle(item)"
                            :to="organisationLink(item)"
                            icon="mdi-domain"
                            class="py-2" />
                    </td>
                    <td>
                        <v-chip size="small" color="primary" variant="flat">
                            {{ getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) }}
                        </v-chip>
                    </td>
                    <td class="text-sm text-slate-600">
                        {{ contributionPeriod(item) }}
                    </td>
                    <td class="text-sm text-slate-600">
                        <localized-link v-if="item.contactPersonId" :to="'persons/' + item.contactPersonId">
                            {{ contactPerson(item) }}
                        </localized-link>
                        <template v-else>
                            {{ displayTextOrPlaceholder("") }}
                        </template>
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
        v-if="editedContribution"
        :key="editedContribution.id"
        ref="updateModalRef"
        hide-activator
        :form-component="OrganisationUnitResearchInfrastructureContributionForm"
        :form-props="{ presetContribution: editedContribution }"
        entity-name="OrganisationUnitResearchInfrastructureContribution"
        is-update
        @update="updateContribution(editedContribution.id!, $event)"
    />

    <scrollable-dialog v-model="proofsDialog" :max-width="600">
        <template #header>
            <div class="flex items-start gap-3 px-5 pt-5 pb-4">
                <div class="min-w-0 flex-1">
                    <h2 class="text-xl font-bold leading-tight text-slate-800 sm:text-2xl">
                        {{ $t("proofsLabel") }}
                    </h2>
                    <p v-if="proofsContribution" class="mt-1 text-sm text-slate-500 break-words">
                        {{ organisationTitle(proofsContribution) }}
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

        <div v-if="proofsContribution" class="p-5">
            <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <attachment-list
                    is-proof
                    embedded
                    :attachments="proofsContribution.proofs"
                    :can-edit="canEdit"
                    @update="updateProof(proofsContribution, $event)"
                    @delete="deleteProof(proofsContribution, $event)" />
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
        @create="addProof(proofsContribution!, $event)" />

    <project-relation-glance
        v-if="glancedContribution"
        v-model="glanceOpen"
        :title="organisationTitle(glancedContribution)"
        :to="organisationLink(glancedContribution)"
        :fields="glanceFields(glancedContribution)"
        icon="mdi-domain" />

    <persistent-question-dialog
        v-model="deletionDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedContributions.map(item => organisationTitle(item))"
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
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import Toast from '@/components/core/Toast.vue';
import ScrollableDialog from '@/components/core/ScrollableDialog.vue';
import { UiButton } from '@/components/ui/button';
import AttachmentList from '@/components/core/AttachmentList.vue';
import DocumentFileSubmissionModal from '@/components/documentFile/DocumentFileSubmissionModal.vue';
import ProjectRelationGlance from '@/components/project/ProjectRelationGlance.vue';
import OrganisationUnitResearchInfrastructureContributionForm from './OrganisationUnitResearchInfrastructureContributionForm.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useLocalTable } from '@/composables/useLocalTable';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation';
import { useUploadStore } from '@/stores/uploadStore';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale } from '@/i18n/organisationUnitResearchInfrastructureContributionType';
import { localiseDate } from '@/utils/DateUtil';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import type { OrganisationUnitResearchInfrastructureContribution } from '@/models/ResearchInfrastructureModel';
import type { DocumentFile } from '@/models/DocumentFileModel';

const props = defineProps<{
    researchInfrastructureId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();
const { isDigitalRepositoryEnabled } = useCrisContextInformation();
const uploadStore = useUploadStore();

const contributions = ref<OrganisationUnitResearchInfrastructureContribution[]>([]);
const selectedContributions = ref<OrganisationUnitResearchInfrastructureContribution[]>([]);
const editedContribution = ref<OrganisationUnitResearchInfrastructureContribution>();
const updateModalRef = ref<{ dialog: boolean } | null>(null);
const deletionDialog = ref(false);

const proofsDialog = ref(false);
const proofsContribution = ref<OrganisationUnitResearchInfrastructureContribution>();
const proofCreationModalRef = ref<InstanceType<typeof DocumentFileSubmissionModal>>();

const glanceOpen = ref(false);
const glancedContribution = ref<OrganisationUnitResearchInfrastructureContribution>();

const snackbar = ref(false);
const snackbarMessage = ref("");

const organisationTitle = (item: OrganisationUnitResearchInfrastructureContribution) => displayTextOrPlaceholder(
    returnCurrentLocaleContent(item.organisationUnitId ? item.organisationUnitName : item.displayOrganisationUnit) ?? ""
);

const organisationLink = (item: OrganisationUnitResearchInfrastructureContribution) =>
    item.organisationUnitId ? "/organisation-units/" + item.organisationUnitId : undefined;

const contributionPeriod = (item: OrganisationUnitResearchInfrastructureContribution) => {
    if (!item.dateFrom && !item.dateTo) {
        return displayTextOrPlaceholder("");
    }

    return `${item.dateFrom ? localiseDate(item.dateFrom) : "…"} – ${item.dateTo ? localiseDate(item.dateTo) : "…"}`;
};

const contactPerson = (item: OrganisationUnitResearchInfrastructureContribution) => [
    item.contactPersonName?.firstname,
    item.contactPersonName?.lastname
].filter(namePart => namePart && namePart.length > 0).join(" ");

const { tableOptions, pagedItems, updateTableOptions } = useLocalTable(
    contributions, i18n.locale,
    (item, key) => {
        switch (key) {
            case "contributionType":
                return getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType);
            case "dateFrom":
                return item.dateFrom ?? "";
            default:
                return organisationTitle(item);
        }
    }
);

const headers = computed(() => [
    { title: i18n.t("organisationUnitLabel"), align: "start", sortable: true, key: "organisationUnit" },
    { title: i18n.t("contributionTypeLabel"), align: "start", sortable: true, key: "contributionType" },
    { title: i18n.t("contributionPeriodLabel"), align: "start", sortable: true, key: "dateFrom" },
    { title: i18n.t("contactPersonLabel"), align: "start", sortable: false, key: "contactPerson" },
    ...(isDigitalRepositoryEnabled.value ? [{ title: "", align: "end", sortable: false, key: "actions" }] : [])
]);

const nextOrderNumber = () =>
    contributions.value.reduce((highest, item) => Math.max(highest, item.orderNumber ?? 0), 0) + 1;

const openGlance = (item: OrganisationUnitResearchInfrastructureContribution) => {
    glancedContribution.value = item;
    glanceOpen.value = true;
};

const glanceFields = (item: OrganisationUnitResearchInfrastructureContribution) => [
    { label: i18n.t("organisationUnitLabel"), value: organisationTitle(item) },
    { label: i18n.t("contributionTypeLabel"), value: getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) },
    { label: i18n.t("contributionPeriodLabel"), value: contributionPeriod(item) },
    { label: i18n.t("contactPersonLabel"), value: contactPerson(item) },
    { label: i18n.t("descriptionLabel"), value: returnCurrentLocaleContent(item.contributionDescription) }
];

onMounted(() => {
    fetchContributions();
});

const fetchContributions = () => {
    ResearchInfrastructureService.readOrganisationUnitContributions(props.researchInfrastructureId).then(response => {
        contributions.value = response.data;
        selectedContributions.value = [];
    });
};

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addContribution = (contribution: OrganisationUnitResearchInfrastructureContribution) => {
    ResearchInfrastructureService.addOrganisationUnitContribution(props.researchInfrastructureId, contribution).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchContributions();
    }).catch(showError);
};

const startUpdate = async () => {
    editedContribution.value = undefined;
    await nextTick();
    editedContribution.value = selectedContributions.value[0];
    await nextTick();
    updateModalRef.value!.dialog = true;
};

const updateContribution = (contributionId: number, contribution: OrganisationUnitResearchInfrastructureContribution) => {
    ResearchInfrastructureService.updateOrganisationUnitContribution(
        props.researchInfrastructureId, contributionId, contribution
    ).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchContributions();
    }).catch(showError);
};

const removeSelected = () => {
    Promise.all(selectedContributions.value.map(item =>
        ResearchInfrastructureService.deleteOrganisationUnitContribution(props.researchInfrastructureId, item.id!)
    )).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
    }).catch(showError).finally(fetchContributions);
};

const proofsTitle = (item: OrganisationUnitResearchInfrastructureContribution) => `${i18n.t("proofsLabel")} (${item.proofs?.length ?? 0})`;

const openProofs = (item: OrganisationUnitResearchInfrastructureContribution) => {
    proofsContribution.value = item;
    proofsDialog.value = true;
};

const startProofCreation = (item: OrganisationUnitResearchInfrastructureContribution) => {
    proofsContribution.value = item;
    proofCreationModalRef.value?.openDialog();
};

const addProof = (contribution: OrganisationUnitResearchInfrastructureContribution, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(proof.file.name);

    ResearchInfrastructureService.addOrganisationUnitContributionProof(props.researchInfrastructureId, contribution.id!, proof).then(response => {
        contribution.proofs = [...(contribution.proofs ?? []), response.data];
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const updateProof = (contribution: OrganisationUnitResearchInfrastructureContribution, proof: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    const hasNewFile = (proof.file?.size ?? 0) > 0;
    if (hasNewFile) {
        uploadStore.uploadProgressRef?.startUpload(proof.file.name);
    }

    ResearchInfrastructureService.updateOrganisationUnitContributionProof(props.researchInfrastructureId, contribution.id!, proof).then(response => {
        contribution.proofs = (contribution.proofs ?? []).map(existing => existing.id === proof.id ? response.data : existing);
        if (hasNewFile) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteProof = (contribution: OrganisationUnitResearchInfrastructureContribution, proofId: number) => {
    ResearchInfrastructureService.deleteOrganisationUnitContributionProof(props.researchInfrastructureId, contribution.id!, proofId).then(() => {
        contribution.proofs = (contribution.proofs ?? []).filter(proof => proof.id !== proofId);
    }).catch(showError);
};
</script>
