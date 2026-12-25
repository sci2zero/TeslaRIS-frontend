<template>
    <landing-section-card
        :title="$t('personResearchInfrastructureContributionsLabel')"
        :count="contributions.length"
        icon="mdi-microscope"
        icon-class="bg-amber-50 text-amber-600"
        padded>
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="PersonResearchInfrastructureContributionForm"
                :form-props="{ fixedPersonId: personId }"
                entity-name="PersonResearchInfrastructureLink"
                @create="addContribution"
            >
                <template #activator="{ props: activatorProps }">
                    <ui-button
                        v-bind="activatorProps"
                        variant="outline"
                        size="sm"
                    >
                        <span class="mdi mdi-plus" aria-hidden="true" />
                        {{ $t("addResearchInfrastructureContributionLabel") }}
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
                <entity-list-card :to="researchInfrastructureLink(item)" @preview="openGlance(item)">
                    <div class="flex items-start gap-3">
                        <v-checkbox
                            v-if="canEdit"
                            v-model="selectedContributions"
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
                                {{ getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) }}
                            </v-chip>
                            <p class="mt-1 text-sm text-slate-600">
                                {{ contributionPeriod(item) }}
                            </p>
                            <p v-if="affiliation(item)" class="mt-1 text-sm text-slate-600">
                                {{ affiliation(item) }}
                            </p>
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
                            {{ getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) }}
                        </v-chip>
                    </td>
                    <td class="text-sm text-slate-600">
                        {{ contributionPeriod(item) }}
                    </td>
                    <td class="py-2 text-sm text-slate-600">
                        {{ displayTextOrPlaceholder(affiliation(item) ?? "") }}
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
        :form-component="PersonResearchInfrastructureContributionForm"
        :form-props="{ presetContribution: editedContribution, fixedPersonId: personId }"
        entity-name="PersonResearchInfrastructureLink"
        is-update
        @update="updateContribution(editedContribution, $event)"
    />

    <project-relation-glance
        v-if="glancedContribution"
        v-model="glanceOpen"
        :title="researchInfrastructureTitle(glancedContribution)"
        :to="researchInfrastructureLink(glancedContribution)"
        :fields="glanceFields(glancedContribution)"
        icon="mdi-microscope" />

    <persistent-question-dialog
        v-model="deletionDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('deletePersonResearchInfrastructureLinkMessage')"
        :entity-names="selectedContributions.map(item => researchInfrastructureTitle(item))"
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
import PersonResearchInfrastructureContributionForm from '@/components/researchInfrastructure/PersonResearchInfrastructureContributionForm.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useLocalTable } from '@/composables/useLocalTable';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale } from '@/i18n/personResearchInfrastructureContributionType';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import { localiseDate } from '@/utils/DateUtil';
import type { PersonResearchInfrastructureContribution } from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    personId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();

const contributions = ref<PersonResearchInfrastructureContribution[]>([]);
const selectedContributions = ref<PersonResearchInfrastructureContribution[]>([]);
const editedContribution = ref<PersonResearchInfrastructureContribution>();
const updateModalRef = ref<{ dialog: boolean } | null>(null);
const deletionDialog = ref(false);

const glanceOpen = ref(false);
const glancedContribution = ref<PersonResearchInfrastructureContribution>();

const snackbar = ref(false);
const snackbarMessage = ref("");

const researchInfrastructureTitle = (item: PersonResearchInfrastructureContribution) =>
    displayTextOrPlaceholder(returnCurrentLocaleContent(item.researchInfrastructureName) ?? "");

const researchInfrastructureLink = (item: PersonResearchInfrastructureContribution) =>
    "research-infrastructure/" + item.researchInfrastructureId;

const contributionPeriod = (item: PersonResearchInfrastructureContribution) => {
    if (!item.dateFrom && !item.dateTo) {
        return displayTextOrPlaceholder("");
    }

    return `${item.dateFrom ? localiseDate(item.dateFrom) : "…"} – ${item.dateTo ? localiseDate(item.dateTo) : "…"}`;
};

const affiliation = (item: PersonResearchInfrastructureContribution) => {
    const institutionNames = (item.displayInstitutionNames ?? [])
        .map(institutionName => returnCurrentLocaleContent(institutionName))
        .filter(institutionName => institutionName);

    return institutionNames.length > 0 ?
        institutionNames.join("; ") : returnCurrentLocaleContent(item.displayAffiliationStatement);
};

const { tableOptions, pagedItems, updateTableOptions } = useLocalTable(
    contributions, i18n.locale,
    (item, key) => {
        switch (key) {
            case "contributionType":
                return getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType);
            case "dateFrom":
                return item.dateFrom ?? "";
            default:
                return researchInfrastructureTitle(item);
        }
    }
);

const headers = computed(() => [
    { title: i18n.t("researchInfrastructureLabel"), align: "start", sortable: true, key: "researchInfrastructure" },
    { title: i18n.t("contributionTypeLabel"), align: "start", sortable: true, key: "contributionType" },
    { title: i18n.t("contributionPeriodLabel"), align: "start", sortable: true, key: "dateFrom" },
    { title: i18n.t("personAffiliationsLabel"), align: "start", sortable: false, key: "affiliation" }
]);

const openGlance = (item: PersonResearchInfrastructureContribution) => {
    glancedContribution.value = item;
    glanceOpen.value = true;
};

const glanceFields = (item: PersonResearchInfrastructureContribution) => [
    { label: i18n.t("researchInfrastructureLabel"), value: researchInfrastructureTitle(item) },
    { label: i18n.t("researchInfrastructureKindLabel"), value: item.researchInfrastructureKind ? getResearchInfrastructureKindTitleFromValueAutoLocale(item.researchInfrastructureKind) : undefined },
    { label: i18n.t("contributionTypeLabel"), value: getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(item.contributionType) },
    { label: i18n.t("contributionPeriodLabel"), value: contributionPeriod(item) },
    { label: i18n.t("personAffiliationsLabel"), value: affiliation(item) }
];

onMounted(() => {
    fetchContributions();
});

const fetchContributions = () => {
    ResearchInfrastructureService.readContributionsForPerson(props.personId).then(response => {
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

const addContribution = (contribution: PersonResearchInfrastructureContribution) => {
    const { researchInfrastructureId, ...body } = contribution;
    ResearchInfrastructureService.addPersonContribution(researchInfrastructureId as number, body as PersonResearchInfrastructureContribution).then(() => {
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

const updateContribution = (existing: PersonResearchInfrastructureContribution, contribution: PersonResearchInfrastructureContribution) => {
    ResearchInfrastructureService.updatePersonContribution(existing.researchInfrastructureId!, existing.id!, contribution).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchContributions();
    }).catch(showError);
};

const removeSelected = () => {
    Promise.all(selectedContributions.value.map(item =>
        ResearchInfrastructureService.deletePersonContribution(item.researchInfrastructureId!, item.id!)
    )).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
    }).catch(showError).finally(fetchContributions);
};
</script>
