<template>
    <landing-page-layout id="funding-application" v-model="currentTab" :loading="!fundingApplication" class="funding-landing">
        <template #header>
            <entity-landing-header
                :loading="!fundingApplication"
                :entity-label="$t('fundingApplicationLabel')"
                icon="mdi-cash-check"
                :can-edit="canEdit"
                :edit-label="$t('updateFundingApplicationLabel')"
                @edit="openModal(updateModalRef)"
            >
                <template #modals>
                    <generic-crud-modal
                        v-if="canEdit"
                        ref="updateModalRef"
                        hide-activator
                        :form-component="FundingApplicationUpdateForm"
                        :form-props="{ presetFundingApplication: fundingApplication }"
                        entity-name="FundingApplication"
                        is-update
                        is-section-update
                        :read-only="!canEdit"
                        @update="updateBasicInfo"
                    />
                </template>
                <template #title>
                    <rich-title-renderer :title="title" />
                </template>
            </entity-landing-header>
        </template>
        <template #before-tabs>
            <!-- Basic Info -->
            <v-row>
                <v-col cols="12">
                    <v-card class="funding-info-card mb-6" variant="outlined">
                        <v-card-text>
                            <div class="mb-5">
                                <b>{{ $t("basicInfoLabel") }}</b>
                            </div>

                            <basic-info-loader v-if="!fundingApplication" />
                            <div v-else class="info-columns">
                                <div v-if="fundingApplication.requestedAmount" class="info-item">
                                    <div>{{ $t("amountRequestedLabel") }}:</div>
                                    <div class="response">
                                        {{ formatAmount(fundingApplication.requestedAmount.amount, locale) }} {{ fundingApplication.requestedAmount.currencyCode }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.description && fundingApplication.description.length > 0" class="info-item">
                                    <div>{{ $t("descriptionLabel") }}:</div>
                                    <div class="response">
                                        {{ returnCurrentLocaleContent(fundingApplication.description) }}
                                    </div>
                                </div>

                                <div v-if="submitterName" class="info-item">
                                    <div>{{ $t("submitterLabel") }}:</div>
                                    <div class="response">
                                        <localized-link :to="'persons/' + fundingApplication.submitterId">
                                            {{ submitterName }}
                                        </localized-link>
                                    </div>
                                </div>

                                <div v-if="fundingApplication.submissionDate" class="info-item">
                                    <div>{{ $t("submissionDateLabel") }}:</div>
                                    <div class="response">
                                        {{ localiseFlexibleDate(fundingApplication.submissionDate) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.responseSummary && fundingApplication.responseSummary.length > 0" class="info-item">
                                    <div>{{ $t("responseSummaryLabel") }}:</div>
                                    <div class="response">
                                        {{ returnCurrentLocaleContent(fundingApplication.responseSummary) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.reviewDateFrom" class="info-item">
                                    <div>{{ $t("reviewStartedLabel") }}:</div>
                                    <div class="response">
                                        {{ localiseFlexibleDate(fundingApplication.reviewDateFrom) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.reviewDateTo" class="info-item">
                                    <div>{{ $t("reviewEndedLabel") }}:</div>
                                    <div class="response">
                                        {{ localiseFlexibleDate(fundingApplication.reviewDateTo) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.decisionDate" class="info-item">
                                    <div>{{ $t("dateOfDecisionLabel") }}:</div>
                                    <div class="response">
                                        {{ localiseFlexibleDate(fundingApplication.decisionDate) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.result" class="info-item">
                                    <div>{{ $t("resultLabel") }}:</div>
                                    <div class="response">
                                        {{ getFundingApplicationResultTitleFromValueAutoLocale(fundingApplication.result) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.revisedProposalOrNextRoundDeadlineDate" class="info-item">
                                    <div>{{ $t("deadlineForRequestedChangesLabel") }}:</div>
                                    <div class="response">
                                        {{ localiseFlexibleDate(fundingApplication.revisedProposalOrNextRoundDeadlineDate) }}
                                    </div>
                                </div>

                                <div v-if="fundingApplication.revisedFundingApplicationId" class="info-item">
                                    <div>{{ $t("revisedFundingApplicationLabel") }}:</div>
                                    <div class="response">
                                        <localized-link :to="'funding-application/' + fundingApplication.revisedFundingApplicationId">
                                            {{ revisedFundingApplicationTitle }}
                                        </localized-link>
                                    </div>
                                </div>
                            </div>
                        </v-card-text>
                    </v-card>
                </v-col>
            </v-row>

        <!-- Tabs -->
        </template>
        <template #tabs>
            <v-tab value="otherFundingSources">
                {{ $t("otherFundingSourcesLabel") }}
            </v-tab>
            <v-tab value="documents">
                {{ $t("documentsLabel") }}
            </v-tab>
        </template>

        <template #default>
            <v-tabs-window-item value="otherFundingSources">
                <v-row class="mt-1">
                    <v-col cols="12">
                        <funding-part-list
                            :funding-parts="fundingApplication?.otherFundingSources ? fundingApplication.otherFundingSources : []"
                            :can-edit="canEdit"
                            @create="addOtherFundingSource($event)"
                            @delete="deleteOtherFundingSource($event)"
                            @update="updateOtherFundingSource($event)"
                        />
                    </v-col>
                </v-row>
            </v-tabs-window-item>

            <v-tabs-window-item value="documents">
                <v-row class="mt-1">
                    <v-col cols="12">
                        <attachment-list
                            :attachments="fundingApplication?.documents ? fundingApplication.documents : []"
                            :can-edit="canEdit"
                            @create="addDocument($event)"
                            @delete="deleteDocument($event)"
                            @update="updateDocument($event)"
                        />
                    </v-col>
                </v-row>
            </v-tabs-window-item>
        </template>
        <template #footer>
            <toast v-model="snackbar" :message="snackbarMessage" />
        </template>
    </landing-page-layout>
</template>

<script setup lang="ts">
import LandingPageLayout from '@/components/landing/LandingPageLayout.vue';
import EntityLandingHeader from '@/components/landing/EntityLandingHeader.vue';
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import BasicInfoLoader from "@/components/core/BasicInfoLoader.vue";
import RichTitleRenderer from "@/components/core/RichTitleRenderer.vue";
import { returnCurrentLocaleContent } from "@/i18n/MultilingualContentUtil";
import FundingApplicationService from "@/services/project/FundingApplicationService";
import ProjectService from "@/services/project/ProjectService";
import FundingCallService from "@/services/project/FundingCallService";
import FundingPartService from "@/services/project/FundingPartService";
import PersonService from "@/services/PersonService";
import type { FundingApplication } from "@/models/FundingApplicationModel";
import type { FundingPart } from "@/models/FundingModel";
import type { Project } from "@/models/ProjectModel";
import type { FundingCall } from "@/models/FundingCallModel";
import { getFundingApplicationResultTitleFromValueAutoLocale } from "@/i18n/fundingApplicationResult";
import Toast from "@/components/core/Toast.vue";
import AttachmentList from "@/components/core/AttachmentList.vue";
import LocalizedLink from "@/components/localization/LocalizedLink.vue";
import { useLoginStore } from "@/stores/loginStore";
import { useUploadStore } from "@/stores/uploadStore";
import type { DocumentFile } from "@/models/DocumentFileModel";
import FundingPartList from "@/components/project/FundingPartList.vue";
import { formatAmount } from "@/utils/MonetaryUtil";
import { localiseFlexibleDate } from '@/utils/DateUtil';
import GenericCrudModal from "@/components/core/GenericCrudModal.vue";
import FundingApplicationUpdateForm from "@/components/project/FundingApplicationUpdateForm.vue";

const route = useRoute();
const router = useRouter();
const i18n = useI18n();
const { locale } = useI18n();

const fundingApplication = ref<FundingApplication>();
const project = ref<Project>();
const fundingCall = ref<FundingCall>();
const submitterName = ref("");

const revisedProject = ref<Project>();
const revisedFundingCall = ref<FundingCall>();

const currentTab = ref("otherFundingSources");

const snackbar = ref(false);
const snackbarMessage = ref("");

const canEdit = ref(false);

const updateModalRef = ref<{ dialog: boolean } | null>(null);

const openModal = (modal: { dialog: boolean } | null) => {
    if (modal) {
        modal.dialog = true;
    }
};
const loginStore = useLoginStore();

const uploadStore = useUploadStore();

const title = computed(() => {
    const projectName = returnCurrentLocaleContent(project.value?.name) ?? "";
    const callName = returnCurrentLocaleContent(fundingCall.value?.name) ?? "";
    return [projectName, callName].filter(part => part).join(" — ");
});

watch(title, (newTitle) => {
    if (newTitle) {
        document.title = newTitle;
    }
});

const revisedFundingApplicationTitle = computed(() => {
    const projectName = returnCurrentLocaleContent(revisedProject.value?.name) ?? "";
    const callName = returnCurrentLocaleContent(revisedFundingCall.value?.name) ?? "";
    const combined = [projectName, callName].filter(part => part).join(" — ");
    return combined || `#${fundingApplication.value?.revisedFundingApplicationId}`;
});

onMounted(() => {
    fetchFundingApplication();
});

const fetchFundingApplication = async () => {
    try {
        const response = await FundingApplicationService.readFundingApplication(
            parseInt(route.params.id as string)
        );
        fundingApplication.value = response.data;

        fetchLinkedEntities();

        if (loginStore.userLoggedIn) {
            checkIfUserCanEdit();
        }
    } catch (error) {
        console.error("Error fetching funding application:", error);
        await router.push({ name: "notFound" });
    }
};

const fetchLinkedEntities = () => {
    project.value = undefined;
    fundingCall.value = undefined;
    submitterName.value = "";
    revisedProject.value = undefined;
    revisedFundingCall.value = undefined;

    if (fundingApplication.value?.projectId) {
        ProjectService.readProject(fundingApplication.value.projectId).then((response) => {
            project.value = response.data;
        });
    }

    if (fundingApplication.value?.fundingCallId) {
        FundingCallService.readFundingCall(fundingApplication.value.fundingCallId).then((response) => {
            fundingCall.value = response.data;
        });
    }

    if (fundingApplication.value?.submitterId) {
        PersonService.readPerson(fundingApplication.value.submitterId).then((response) => {
            const personName = response.data.personName;
            submitterName.value = [personName?.firstname, personName?.otherName, personName?.lastname]
                .filter(namePart => namePart && namePart.length > 0)
                .join(" ");
        });
    }

    if (fundingApplication.value?.revisedFundingApplicationId) {
        const revisedId = fundingApplication.value.revisedFundingApplicationId;
        FundingApplicationService.readFundingApplication(revisedId).then((response) => {
            if (response.data.projectId) {
                ProjectService.readProject(response.data.projectId).then((projectResponse) => {
                    revisedProject.value = projectResponse.data;
                });
            }
            if (response.data.fundingCallId) {
                FundingCallService.readFundingCall(response.data.fundingCallId).then((callResponse) => {
                    revisedFundingCall.value = callResponse.data;
                });
            }
        });
    }
};

const checkIfUserCanEdit = () => {
    FundingApplicationService.canEdit(parseInt(route.params.id as string)).then((response) => {
        canEdit.value = response.data;
    }).catch(() => canEdit.value = false);
};

const updateBasicInfo = (basicInfo: FundingApplication) => {
    fundingApplication.value = { ...fundingApplication.value, ...basicInfo };
    performUpdate(true);
};

const performUpdate = (reload: boolean) => {
    FundingApplicationService.updateFundingApplication(fundingApplication.value?.id as number, fundingApplication.value as FundingApplication).then(() => {
        snackbarMessage.value = i18n.t("updatedSuccessMessage");
        snackbar.value = true;
        if (reload) {
            fetchFundingApplication();
        }
    }).catch(() => {
        snackbarMessage.value = i18n.t("genericErrorMessage");
        snackbar.value = true;
        fetchFundingApplication();
    });
};

const addDocument = (attachment: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }
    uploadStore.uploadProgressRef?.startUpload(attachment.file.name);

    FundingApplicationService.addFundingApplicationDocument(fundingApplication.value?.id as number, attachment).then((response) => {
        fundingApplication.value?.documents?.push(response.data);
        uploadStore.uploadProgressRef?.updateProgress(100);
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const deleteDocument = (documentId: number) => {
    FundingApplicationService.deleteFundingApplicationDocument(fundingApplication.value?.id as number, documentId).then(() => {
        fundingApplication.value!.documents = fundingApplication.value?.documents?.filter(d => d.id !== documentId) ?? [];
    });
};

const updateDocument = (attachment: DocumentFile) => {
    if (uploadStore.isUploading) {
        return;
    }

    if ((attachment.file?.size ?? 0) > 0) {
        uploadStore.uploadProgressRef?.startUpload(attachment.file.name);
    }

    FundingApplicationService.updateFundingApplicationDocument(attachment).then((response) => {
        fundingApplication.value!.documents = fundingApplication.value?.documents?.filter(d => d.id !== attachment.id) ?? [];
        fundingApplication.value?.documents?.push(response.data);

        if ((attachment.file?.size ?? 0) > 0) {
            uploadStore.uploadProgressRef?.updateProgress(100);
        }
    }).catch(() => {
        uploadStore.uploadProgressRef?.cancelUpload(true);
    });
};

const addOtherFundingSource = (fundingPart: FundingPart) => {
    if (fundingApplication.value === undefined || fundingApplication.value.id === undefined) {
        return;
    }

    fundingPart.fundingApplicationId = fundingApplication.value.id;

    FundingPartService.createFundingPart(fundingPart).then((response) => {
        fundingApplication.value?.otherFundingSources?.push(response.data);
    });
};

const updateOtherFundingSource = (fundingPart: FundingPart) => {
    fundingPart.fundingApplicationId = fundingApplication.value?.id;

    FundingPartService.updateFundingPart(fundingPart.id as number, fundingPart).then(() => {
        fundingApplication.value!.otherFundingSources = fundingApplication.value?.otherFundingSources?.filter(fp => fp.id !== fundingPart.id) ?? [];
        fundingApplication.value?.otherFundingSources?.push(fundingPart);
    });
};

const deleteOtherFundingSource = (fundingPartId: number) => {
    FundingPartService.deleteFundingPart(fundingPartId).then(() => {
        fundingApplication.value!.otherFundingSources = fundingApplication.value?.otherFundingSources?.filter(fp => fp.id !== fundingPartId) ?? [];
    });
};

</script>
