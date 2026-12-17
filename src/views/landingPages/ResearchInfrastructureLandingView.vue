<template>
    <landing-page-layout
        id="research-infrastructure"
        v-model="currentTab"
        :loading="!researchInfrastructure"
        :tab-number="7"
    >
        <template #header>
            <entity-landing-header
                :loading="!researchInfrastructure"
                :entity-label="$t('researchInfrastructureLabel')"
                :badge="researchInfrastructure ? getResearchInfrastructureKindTitleFromValueAutoLocale(researchInfrastructure.kind) : ''"
                :year="researchInfrastructure?.dateCommissioned?.year ? String(researchInfrastructure.dateCommissioned.year) : ''"
                :icon="icon"
                :can-edit="canEdit"
                :edit-label="$t('updateResearchInfrastructureLabel')"
                @edit="openModal(updateModalRef)"
            >
                <template #modals>
                    <generic-crud-modal
                        v-if="canEdit"
                        ref="updateModalRef"
                        hide-activator
                        :form-component="ResearchInfrastructureUpdateForm"
                        :form-props="{ presetResearchInfrastructure: researchInfrastructure }"
                        entity-name="ResearchInfrastructure"
                        is-update
                        is-section-update
                        :read-only="!canEdit"
                        @update="applyUpdate"
                    />
                </template>
                <template #title>
                    <rich-title-renderer :title="title" />
                </template>
                <template #meta>
                    <landing-meta-item
                        v-if="researchInfrastructure?.types?.length"
                        :label="$t('researchInfrastructureTypesLabel')"
                        icon="mdi-shape-outline"
                        tone="indigo"
                    >
                        {{ typeNames }}
                    </landing-meta-item>
                    <landing-meta-item
                        v-if="researchInfrastructure?.dateCommissioned?.year"
                        :label="$t('dateCommissionedLabel')"
                        icon="mdi-calendar-start"
                        tone="slate"
                    >
                        {{ localiseFlexibleDate(researchInfrastructure.dateCommissioned) }}
                    </landing-meta-item>
                    <landing-meta-item
                        v-if="researchInfrastructure?.dateDecommissioned?.year"
                        :label="$t('dateDecommissionedLabel')"
                        icon="mdi-calendar-end"
                        tone="amber"
                    >
                        {{ localiseFlexibleDate(researchInfrastructure.dateDecommissioned) }}
                    </landing-meta-item>
                    <landing-meta-item
                        v-if="location?.address"
                        :label="$t('locationLabel')"
                        icon="mdi-map-marker-outline"
                        tone="emerald"
                    >
                        {{ location.address }}
                    </landing-meta-item>
                </template>
            </entity-landing-header>
        </template>
        <template #tabs>
            <v-tab value="infrastructure">
                {{ $t("infrastructureTabLabel") }}
            </v-tab>
            <v-tab value="persons">
                {{ $t("personsLabel") }}
            </v-tab>
            <v-tab value="organisationUnits">
                {{ $t("organisationUnitsLabel") }}
            </v-tab>
            <v-tab value="projects">
                {{ $t("projectsLabel") }}
            </v-tab>
            <v-tab value="documents">
                {{ $t("documentsLabel") }}
            </v-tab>
            <v-tab value="operationalHistory">
                {{ operationalHistoryLabel }}
            </v-tab>
            <v-tab value="additionalInfo">
                {{ $t("additionalInfoLabel") }}
            </v-tab>
        </template>
        <template #default>
            <!-- Eager keeps the tab mounted, so the map is not rebuilt on every tab switch. -->
            <v-tabs-window-item value="infrastructure" eager>
                <div class="flex flex-col gap-4">
                    <landing-section-card
                        v-if="isEquipment"
                        :title="$t('instrumentDetailsLabel')"
                        icon="mdi-microscope"
                        icon-class="bg-indigo-50 text-indigo-600"
                        padded
                    >
                        <template v-if="canEdit" #action>
                            <generic-crud-modal
                                :form-component="ResearchInfrastructureEquipmentForm"
                                :form-props="{ presetResearchInfrastructure: researchInfrastructure }"
                                entity-name="ResearchInfrastructureEquipment"
                                is-update
                                @update="applyUpdate"
                            >
                                <template #activator="{ props: activatorProps }">
                                    <ui-button
                                        v-bind="activatorProps"
                                        variant="outline"
                                        size="sm"
                                    >
                                        <span class="mdi mdi-pencil-outline" aria-hidden="true" />
                                        {{ $t("editActionLabel") }}
                                    </ui-button>
                                </template>
                            </generic-crud-modal>
                        </template>
                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <landing-detail-field :label="$t('manufacturerNamesLabel')">
                                {{ researchInfrastructure?.manufacturerNames?.length ? researchInfrastructure.manufacturerNames.join(", ") : $t("notYetSetMessage") }}
                            </landing-detail-field>
                            <landing-detail-field :label="$t('modelNameLabel')">
                                {{ researchInfrastructure?.modelName || $t("notYetSetMessage") }}
                            </landing-detail-field>
                            <landing-detail-field :label="$t('modelDescriptionLabel')">
                                {{ returnCurrentLocaleContent(researchInfrastructure?.modelDescription) || $t("notYetSetMessage") }}
                            </landing-detail-field>
                            <landing-detail-field :label="$t('measuredVariablesLabel')">
                                {{ returnCurrentLocaleContent(researchInfrastructure?.measuredVariables) || $t("notYetSetMessage") }}
                            </landing-detail-field>
                        </div>
                    </landing-section-card>
                    <landing-section-card
                        v-if="hasLocation"
                        :title="$t('locationLabel')"
                        icon="mdi-map-marker-outline"
                        icon-class="bg-rose-50 text-rose-600"
                        padded
                    >
                        <p v-if="location?.address" class="mb-3 text-sm text-slate-700">
                            {{ location.address }}
                        </p>
                        <open-layers-map
                            height="250px"
                            :init-coordinates="hasCoordinates ? [location?.longitude as number, location?.latitude as number] : undefined"
                            :init-address="location?.address"
                            :read-only="true"
                            :show-input="false"
                        />
                    </landing-section-card>
                    <landing-section-card
                        :title="$t('accessInformationLabel')"
                        icon="mdi-key-outline"
                        icon-class="bg-amber-50 text-amber-600"
                        padded
                    >
                        <template v-if="canEdit" #action>
                            <generic-crud-modal
                                :form-component="ResearchInfrastructureAccessForm"
                                :form-props="{ presetResearchInfrastructure: researchInfrastructure }"
                                entity-name="ResearchInfrastructureAccess"
                                is-update
                                @update="applyUpdate"
                            >
                                <template #activator="{ props: activatorProps }">
                                    <ui-button
                                        v-bind="activatorProps"
                                        variant="outline"
                                        size="sm"
                                    >
                                        <span class="mdi mdi-pencil-outline" aria-hidden="true" />
                                        {{ $t("editActionLabel") }}
                                    </ui-button>
                                </template>
                            </generic-crud-modal>
                        </template>
                        <p class="whitespace-pre-line text-sm text-slate-700">
                            {{ returnCurrentLocaleContent(researchInfrastructure?.accessInformation) || $t("notYetSetMessage") }}
                        </p>
                    </landing-section-card>
                    <research-infrastructure-relation-list
                        v-if="researchInfrastructure"
                        :research-infrastructure-id="researchInfrastructure.id"
                        :name="researchInfrastructure.name"
                        :kind="researchInfrastructure.kind"
                        :can-edit="canEdit"
                    />
                    <landing-section-card
                        :title="$t('fileItemsLabel')"
                        :count="researchInfrastructure?.files?.length ?? 0"
                        icon="mdi-paperclip"
                        icon-class="bg-sky-50 text-sky-600"
                    >
                        <template v-if="canEdit" #action>
                            <document-file-submission-modal
                                :allowed-resource-types="allowedResourceTypes"
                                @create="addFile"
                            >
                                <template #activator="{ props: activatorProps }">
                                    <ui-button
                                        v-bind="activatorProps"
                                        variant="outline"
                                        size="sm"
                                    >
                                        <span class="mdi mdi-upload" aria-hidden="true" />
                                        {{ $t("addDocumentFileLabel") }}
                                    </ui-button>
                                </template>
                            </document-file-submission-modal>
                        </template>
                        <attachment-list
                            embedded
                            :attachments="researchInfrastructure?.files ?? []"
                            :can-edit="canEdit"
                            :allowed-resource-types="allowedResourceTypes"
                            @create="addFile"
                            @delete="deleteFile"
                            @update="updateFile"
                        />
                    </landing-section-card>
                </div>
            </v-tabs-window-item>

            <v-tabs-window-item
                v-for="tab in emptyTabs"
                :key="tab.value"
                :value="tab.value"
            >
                <landing-section-card
                    :title="tab.title"
                    :icon="tab.icon"
                    icon-class="bg-slate-100 text-slate-600"
                    padded
                >
                    <p class="text-sm text-slate-500">
                        {{ $t("noDataInTableMessage") }}
                    </p>
                </landing-section-card>
            </v-tabs-window-item>

            <v-tabs-window-item value="persons">
                <research-infrastructure-persons-table-component
                    v-if="researchInfrastructure"
                    :research-infrastructure-id="researchInfrastructure.id"
                    :can-edit="canEdit"
                />
            </v-tabs-window-item>

            <v-tabs-window-item value="organisationUnits">
                <research-infrastructure-organisation-units-table-component
                    v-if="researchInfrastructure"
                    :research-infrastructure-id="researchInfrastructure.id"
                    :can-edit="canEdit"
                />
            </v-tabs-window-item>

            <v-tabs-window-item value="documents">
                <research-infrastructure-documents-table-component
                    v-if="researchInfrastructure"
                    :research-infrastructure-id="researchInfrastructure.id"
                    :can-edit="canEdit"
                />
            </v-tabs-window-item>

            <v-tabs-window-item value="operationalHistory">
                <research-infrastructure-operational-period-list
                    v-if="researchInfrastructure"
                    :research-infrastructure-id="researchInfrastructure.id"
                    :kind="researchInfrastructure.kind"
                    :title="operationalHistoryLabel"
                    :can-edit="canEdit"
                />
            </v-tabs-window-item>

            <v-tabs-window-item value="additionalInfo">
                <landing-additional-info-tab
                    :keywords="researchInfrastructure?.keywords ?? []"
                    :description="researchInfrastructure?.description"
                    :can-edit="canEdit"
                    is-general-description
                    :show-remark="false"
                    @search-keyword="searchKeyword"
                    @update-keywords="updateKeywords"
                    @update-description="updateDescription"
                >
                    <template #details>
                        <landing-detail-field v-if="researchInfrastructure" :label="$t('researchInfrastructureKindLabel')">
                            {{ getResearchInfrastructureKindTitleFromValueAutoLocale(researchInfrastructure.kind) }}
                        </landing-detail-field>
                        <landing-detail-field v-if="researchInfrastructure?.types?.length" :label="$t('researchInfrastructureTypesLabel')">
                            {{ typeNames }}
                        </landing-detail-field>
                        <landing-detail-field v-if="researchInfrastructure?.uris?.length" :label="$t('urisLabel')">
                            <a
                                v-for="uri in researchInfrastructure.uris"
                                :key="uri"
                                :href="uri"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="block break-all underline"
                            >
                                {{ uri }}
                            </a>
                        </landing-detail-field>
                        <landing-detail-field v-if="researchInfrastructure?.internalIdentifiers?.length" :label="$t('internalIdentifiersLabel')">
                            {{ researchInfrastructure.internalIdentifiers.join(", ") }}
                        </landing-detail-field>
                    </template>

                    <landing-research-areas-section
                        :research-areas="researchAreas"
                        :can-edit="canEdit"
                        @update="updateResearchAreas"
                    />
                </landing-additional-info-tab>
            </v-tabs-window-item>
        </template>

        <template #footer>
            <toast v-model="snackbar" :message="snackbarMessage" />
        </template>
    </landing-page-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import RichTitleRenderer from "@/components/core/RichTitleRenderer.vue";
import OpenLayersMap from "@/components/core/OpenLayersMap.vue";
import Toast from "@/components/core/Toast.vue";
import GenericCrudModal from "@/components/core/GenericCrudModal.vue";
import ResearchInfrastructureUpdateForm from "@/components/researchInfrastructure/ResearchInfrastructureUpdateForm.vue";
import ResearchInfrastructureEquipmentForm from "@/components/researchInfrastructure/ResearchInfrastructureEquipmentForm.vue";
import ResearchInfrastructureAccessForm from "@/components/researchInfrastructure/ResearchInfrastructureAccessForm.vue";
import ResearchInfrastructureOperationalPeriodList from "@/components/researchInfrastructure/ResearchInfrastructureOperationalPeriodList.vue";
import ResearchInfrastructureDocumentsTableComponent from "@/components/researchInfrastructure/ResearchInfrastructureDocumentsTableComponent.vue";
import ResearchInfrastructurePersonsTableComponent from "@/components/researchInfrastructure/ResearchInfrastructurePersonsTableComponent.vue";
import ResearchInfrastructureOrganisationUnitsTableComponent from "@/components/researchInfrastructure/ResearchInfrastructureOrganisationUnitsTableComponent.vue";
import ResearchInfrastructureRelationList from "@/components/researchInfrastructure/ResearchInfrastructureRelationList.vue";
import AttachmentList from "@/components/core/AttachmentList.vue";
import DocumentFileSubmissionModal from "@/components/documentFile/DocumentFileSubmissionModal.vue";
import { useUploadStore } from "@/stores/uploadStore";
import { ResourceType, type DocumentFile } from "@/models/DocumentFileModel";
import LandingPageLayout from "@/components/landing/LandingPageLayout.vue";
import EntityLandingHeader from "@/components/landing/EntityLandingHeader.vue";
import LandingMetaItem from "@/components/landing/LandingMetaItem.vue";
import LandingDetailField from "@/components/landing/LandingDetailField.vue";
import LandingSectionCard from "@/components/landing/LandingSectionCard.vue";
import LandingAdditionalInfoTab from "@/components/landing/LandingAdditionalInfoTab.vue";
import LandingResearchAreasSection from "@/components/landing/LandingResearchAreasSection.vue";
import { UiButton } from "@/components/ui/button";
import ResearchInfrastructureService from "@/services/ResearchInfrastructureService";
import ResearchAreaService from "@/services/ResearchAreaService";
import { getErrorMessageForErrorKey } from "@/i18n";
import { returnCurrentLocaleContent } from "@/i18n/MultilingualContentUtil";
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from "@/i18n/researchInfrastructureKind";
import { localiseFlexibleDate } from "@/utils/DateUtil";
import { useLoginStore } from "@/stores/loginStore";
import { ResearchInfrastructureKind, type ResearchInfrastructureResponse } from "@/models/ResearchInfrastructureModel";
import type { ResearchArea } from "@/models/OrganisationUnitModel";
import type { MultilingualContent } from "@/models/Common";

const route = useRoute();
const router = useRouter();
const i18n = useI18n();
const loginStore = useLoginStore();
const uploadStore = useUploadStore();

// Manuals, datasheets and access policies fit these; publication types do not.
const allowedResourceTypes = [ResourceType.SUPPLEMENT, ResourceType.CONTRACT, ResourceType.OTHER];

const researchInfrastructure = ref<ResearchInfrastructureResponse>();
const researchAreas = ref<ResearchArea[]>([]);
const currentTab = ref("infrastructure");
const canEdit = ref(false);

const snackbar = ref(false);
const snackbarMessage = ref("");

const updateModalRef = ref<{ dialog: boolean } | null>(null);

const openModal = (modal: { dialog: boolean } | null) => {
    if (modal) {
        modal.dialog = true;
    }
};

const kindIcons: Record<ResearchInfrastructureKind, string> = {
    [ResearchInfrastructureKind.EQUIPMENT]: "mdi-microscope",
    [ResearchInfrastructureKind.FACILITY]: "mdi-office-building-cog-outline",
    [ResearchInfrastructureKind.SERVICE]: "mdi-room-service-outline"
};

const icon = computed(() =>
    researchInfrastructure.value ? kindIcons[researchInfrastructure.value.kind] : "mdi-microscope"
);

const title = computed(() => {
    const name = returnCurrentLocaleContent(researchInfrastructure.value?.name) ?? "";
    const abbreviation = returnCurrentLocaleContent(researchInfrastructure.value?.nameAbbreviation);
    return abbreviation ? `${name} (${abbreviation})` : name;
});

const isEquipment = computed(() => researchInfrastructure.value?.kind === ResearchInfrastructureKind.EQUIPMENT);

const typeNames = computed(() =>
    (researchInfrastructure.value?.types ?? []).map(type => returnCurrentLocaleContent(type.name)).join(", ")
);

// The form saves a single location for now.
const location = computed(() => researchInfrastructure.value?.locations?.[0]);
const hasCoordinates = computed(() => !!(location.value?.latitude && location.value?.longitude));
const hasLocation = computed(() => hasCoordinates.value || !!location.value?.address);

const operationalHistoryLabel = computed(() =>
    researchInfrastructure.value?.kind === ResearchInfrastructureKind.SERVICE ?
        i18n.t("availabilityLabel") : i18n.t("operationalHistoryLabel")
);

const emptyTabs = computed(() => [
    { value: "projects", title: i18n.t("projectsLabel"), icon: "mdi-folder-outline" }
]);

onMounted(() => {
    fetchResearchInfrastructure();
});

const fetchResearchInfrastructure = async () => {
    try {
        const response = await ResearchInfrastructureService.readResearchInfrastructure(
            parseInt(route.params.id as string)
        );
        researchInfrastructure.value = response.data;
        fetchResearchAreas();

        document.title = returnCurrentLocaleContent(researchInfrastructure.value?.name) as string;

        if (loginStore.userLoggedIn) {
            checkIfUserCanEdit();
        }
    } catch (error) {
        console.error("Error fetching research infrastructure:", error);
        await router.push({ name: "notFound" });
    }
};

const fetchResearchAreas = () => {
    Promise.all((researchInfrastructure.value?.researchAreasId ?? []).map(
        researchAreaId => ResearchAreaService.readResearchAreaHierarchy(researchAreaId)
    )).then(responses => {
        researchAreas.value = responses.map(response => response.data);
    }).catch(() => researchAreas.value = []);
};

const checkIfUserCanEdit = () => {
    ResearchInfrastructureService.canEdit(parseInt(route.params.id as string)).then((response) => {
        canEdit.value = response.data;
    }).catch(() => canEdit.value = false);
};

const searchKeyword = (keyword: string) => {
    router.push({ name: "advancedSearch", query: { searchQuery: keyword.trim(), tab: "publications", search: "simple" } });
};

const updateKeywords = (keywords: MultilingualContent[]) => {
    researchInfrastructure.value!.keywords = keywords;
    performUpdate();
};

const updateDescription = (description: MultilingualContent[]) => {
    researchInfrastructure.value!.description = description;
    performUpdate();
};

const updateResearchAreas = (researchAreaIds: number[]) => {
    researchInfrastructure.value!.researchAreasId = researchAreaIds;
    performUpdate();
};

const applyUpdate = (basicInfo: Partial<ResearchInfrastructureResponse>) => {
    researchInfrastructure.value = { ...researchInfrastructure.value!, ...basicInfo };
    performUpdate();
};

const performUpdate = () => {
    ResearchInfrastructureService.updateResearchInfrastructure(
        researchInfrastructure.value?.id as number, researchInfrastructure.value as ResearchInfrastructureResponse
    ).then(() => {
        snackbarMessage.value = i18n.t("updatedSuccessMessage");
        snackbar.value = true;
        fetchResearchInfrastructure();
    }).catch(error => {
        snackbarMessage.value = getErrorMessageForErrorKey(error.response?.data?.message);
        snackbar.value = true;
        fetchResearchInfrastructure();
    });
};

const addFile = (attachment: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(attachment.file.name);

    ResearchInfrastructureService.addFile(researchInfrastructure.value?.id as number, attachment).then((response) => {
        researchInfrastructure.value?.files.push(response.data);
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteFile = (fileId: number) => {
    ResearchInfrastructureService.deleteFile(researchInfrastructure.value?.id as number, fileId).then(() => {
        researchInfrastructure.value!.files = researchInfrastructure.value!.files.filter(file => file.id !== fileId);
    });
};

const updateFile = (attachment: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    const hasNewFile = (attachment.file?.size ?? 0) > 0;
    if (hasNewFile) {
        uploadStore.uploadProgressRef?.startUpload(attachment.file.name);
    }

    ResearchInfrastructureService.updateFile(researchInfrastructure.value?.id as number, attachment).then((response) => {
        researchInfrastructure.value!.files = researchInfrastructure.value!.files.filter(file => file.id !== attachment.id);
        researchInfrastructure.value!.files.push(response.data);

        if (hasNewFile) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};
</script>
