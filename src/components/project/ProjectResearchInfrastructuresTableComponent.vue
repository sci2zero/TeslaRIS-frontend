<template>
    <landing-section-card
        :title="$t('researchInfrastructureLabel')"
        :count="links.length"
        icon="mdi-microscope"
        icon-class="bg-amber-50 text-amber-600"
        padded>
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureProjectForm"
                :form-props="{ fixedProjectId: projectId }"
                entity-name="ProjectResearchInfrastructureLink"
                @create="addLink"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-link-plus" aria-hidden="true" />
                        {{ $t("linkResearchInfrastructureLabel") }}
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
                <entity-list-card :to="researchInfrastructureLink(item)" @preview="openGlance(item)">
                    <div class="flex items-start gap-3">
                        <v-checkbox
                            v-if="canEdit"
                            v-model="selectedLinks"
                            :value="item"
                            :aria-label="researchInfrastructureTitle(item)"
                            density="compact"
                            hide-details />
                        <entity-row-identity
                            :title="researchInfrastructureTitle(item)"
                            :to="researchInfrastructureLink(item)"
                            icon="mdi-microscope">
                            <p v-if="item.researchInfrastructureKind" class="mt-1 text-xs text-slate-500">
                                {{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.researchInfrastructureKind) }}
                            </p>
                            <v-chip class="mt-1" size="small" color="primary" variant="flat">
                                {{ getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) }}
                            </v-chip>
                            <p class="mt-1 text-sm text-slate-600">
                                {{ linkPeriod(item) }}
                            </p>
                            <p v-if="description(item)" class="mt-1 text-sm text-slate-600">
                                {{ description(item) }}
                            </p>
                            <p v-if="item.providedById" class="mt-1 text-sm text-slate-600">
                                {{ $t("providedByLabel") }}:
                                <localized-link class="text-primary" :to="'organisation-units/' + item.providedById">
                                    {{ providedByTitle(item) }}
                                </localized-link>
                            </p>
                            <div v-if="item.fundingParts?.length" class="mt-1 flex flex-col gap-1 text-sm">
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
                            :title="researchInfrastructureTitle(item)"
                            :to="researchInfrastructureLink(item)"
                            icon="mdi-microscope"
                            class="py-2">
                            <p v-if="item.researchInfrastructureKind" class="mt-1 text-xs text-slate-500">
                                {{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.researchInfrastructureKind) }}
                            </p>
                        </entity-row-identity>
                    </td>
                    <td>
                        <v-chip size="small" color="primary" variant="flat">
                            {{ getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) }}
                        </v-chip>
                    </td>
                    <td class="text-sm text-slate-600">
                        {{ linkPeriod(item) }}
                    </td>
                    <td class="py-2 text-sm text-slate-600">
                        {{ displayTextOrPlaceholder(description(item) ?? "") }}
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
        :form-props="{ presetLink: editedLink, fixedProjectId: projectId }"
        entity-name="ProjectResearchInfrastructureLink"
        is-update
        @update="updateLink(editedLink.id!, $event)"
    />

    <project-relation-glance
        v-if="glancedLink"
        v-model="glanceOpen"
        :title="researchInfrastructureTitle(glancedLink)"
        :to="researchInfrastructureLink(glancedLink)"
        :fields="glanceFields(glancedLink)"
        icon="mdi-microscope" />

    <persistent-question-dialog
        v-model="deletionDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedLinks.map(item => researchInfrastructureTitle(item))"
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
import { UiButton } from '@/components/ui/button';
import ProjectRelationGlance from '@/components/project/ProjectRelationGlance.vue';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import ResearchInfrastructureProjectForm from '@/components/researchInfrastructure/ResearchInfrastructureProjectForm.vue';
import ProjectService from '@/services/project/ProjectService';
import { useLocalTable } from '@/composables/useLocalTable';
import { useFlexibleInterval } from '@/composables/useFlexibleInterval';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getProjectResearchInfrastructureTypeTitleFromValueAutoLocale } from '@/i18n/projectResearchInfrastructureType';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import { formatAmount } from '@/utils/MonetaryUtil';
import type { ProjectResearchInfrastructure } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate } from '@/models/Common';
import type { FundingPart } from '@/models/FundingModel';

const props = defineProps<{
    projectId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();
const { formatInterval } = useFlexibleInterval();

const links = ref<ProjectResearchInfrastructure[]>([]);
const selectedLinks = ref<ProjectResearchInfrastructure[]>([]);
const editedLink = ref<ProjectResearchInfrastructure>();
const updateModalRef = ref<{ dialog: boolean } | null>(null);
const deletionDialog = ref(false);

const glanceOpen = ref(false);
const glancedLink = ref<ProjectResearchInfrastructure>();

const snackbar = ref(false);
const snackbarMessage = ref("");

const researchInfrastructureTitle = (item: ProjectResearchInfrastructure) =>
    displayTextOrPlaceholder(returnCurrentLocaleContent(item.researchInfrastructureName) ?? "");

const researchInfrastructureLink = (item: ProjectResearchInfrastructure) =>
    "research-infrastructure/" + item.researchInfrastructureId;

const description = (item: ProjectResearchInfrastructure) =>
    returnCurrentLocaleContent(item.relationDescription);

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
                return researchInfrastructureTitle(item);
        }
    }
);

const headers = computed(() => [
    { title: i18n.t("researchInfrastructureLabel"), align: "start", sortable: true, key: "researchInfrastructure" },
    { title: i18n.t("relationTypeLabel"), align: "start", sortable: true, key: "relationType" },
    { title: i18n.t("contributionPeriodLabel"), align: "start", sortable: true, key: "dateFrom" },
    { title: i18n.t("descriptionLabel"), align: "start", sortable: false, key: "description" },
    { title: i18n.t("providedByLabel"), align: "start", sortable: false, key: "providedBy" },
    { title: i18n.t("fundingPartsLabel"), align: "start", sortable: false, key: "fundingParts" }
]);

const openGlance = (item: ProjectResearchInfrastructure) => {
    glancedLink.value = item;
    glanceOpen.value = true;
};

const glanceFields = (item: ProjectResearchInfrastructure) => [
    { label: i18n.t("researchInfrastructureLabel"), value: researchInfrastructureTitle(item) },
    { label: i18n.t("researchInfrastructureKindLabel"), value: item.researchInfrastructureKind ? getResearchInfrastructureKindTitleFromValueAutoLocale(item.researchInfrastructureKind) : undefined },
    { label: i18n.t("relationTypeLabel"), value: getProjectResearchInfrastructureTypeTitleFromValueAutoLocale(item.relationType) },
    { label: i18n.t("contributionPeriodLabel"), value: linkPeriod(item) },
    { label: i18n.t("descriptionLabel"), value: description(item) }
];

onMounted(() => {
    fetchLinks();
});

const fetchLinks = () => {
    ProjectService.readResearchInfrastructureLinks(props.projectId).then(response => {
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
    ProjectService.addResearchInfrastructureLink(props.projectId, link).then(() => {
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
    ProjectService.updateResearchInfrastructureLink(props.projectId, linkId, link).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchLinks();
    }).catch(showError);
};

const removeSelected = () => {
    Promise.all(selectedLinks.value.map(item =>
        ProjectService.deleteResearchInfrastructureLink(props.projectId, item.id!)
    )).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
    }).catch(showError).finally(fetchLinks);
};
</script>
